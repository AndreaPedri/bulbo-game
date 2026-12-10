import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import {
  DEFAULT_COSMETICS,
  sanitizeBio,
  sanitizeCosmetics,
  type PlayerCosmetics,
} from './src/data/shop.ts';
import type { GameState, TurnOwner } from './src/types/game.ts';
import type {
  ClientWsMessage,
  OnlinePlayer,
  ServerWsMessage,
} from './src/types/multiplayer.ts';
import {
  applyTargetPlantForActor,
  createInitialGameState,
  discardCardFromHand,
  endTurn,
  getBilanciaSwapTargets,
  getSchiumaTargets,
  initiateCardPlayForActor,
  performDrawPhase,
  resolveBilanciaEqualize,
  resolvePlayCadeiEDasti,
  resolvePlayMarioSimple,
  resolvePlayMarioWithDiscard,
  resolveSchiumaDraw,
} from './src/utils/gameEngine.ts';

interface ConnectedClient {
  id: string;
  name: string;
  bio: string;
  profile: PlayerCosmetics;
  ws: WebSocket;
  matchId: string | null;
  alive: boolean;
}

interface ChallengeRecord {
  id: string;
  fromId: string;
  toId: string;
  createdAt: number;
}

interface MatchRecord {
  id: string;
  p1Id: string; // maps to 'player' in GameState
  p2Id: string; // maps to 'ai' in GameState
  state: GameState;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function sanitizeName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20);
  return cleaned.length >= 2 ? cleaned : fallback;
}

function redactCards(count: number, prefix: string) {
  return Array.from({ length: count }, (_, idx) => ({
    uid: `${prefix}_${idx}`,
    cardId: 'bulbo' as const,
  }));
}

function projectStateForSeat(
  state: GameState,
  seat: 'p1' | 'p2',
  selfName: string,
  opponentName: string
): GameState {
  const isP1 = seat === 'p1';
  const myTurn =
    (isP1 && state.currentTurn === 'player') || (!isP1 && state.currentTurn === 'ai');

  const selfState = isP1 ? state.player : state.ai;
  const oppState = isP1 ? state.ai : state.player;

  let projectedWinner: GameState['winner'] = state.winner;
  if (!isP1 && state.winner && state.winner !== 'draw') {
    projectedWinner = state.winner === 'player' ? 'ai' : 'player';
  }

  return {
    ...state,
    currentTurn: myTurn ? 'player' : 'ai',
    deck: redactCards(state.deck.length, 'deck_hidden'),
    player: {
      ...selfState,
      id: 'player',
      name: selfName,
    },
    ai: {
      ...oppState,
      id: 'ai',
      name: opponentName,
      hand: redactCards(oppState.hand.length, 'opp_hidden'),
    },
    pendingTargeting: myTurn ? state.pendingTargeting : null,
    pendingChoice: myTurn ? state.pendingChoice : null,
    winner: projectedWinner,
    lastEventBanner: null,
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });

  const clients = new Map<string, ConnectedClient>();
  const challenges = new Map<string, ChallengeRecord>();
  const matches = new Map<string, MatchRecord>();

  let guestCounter = 1;

  function sendToClient(client: ConnectedClient, msg: ServerWsMessage) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(msg));
    }
  }

  function broadcastPresence() {
    const players: OnlinePlayer[] = Array.from(clients.values()).map((c) => ({
      id: c.id,
      name: c.name,
      bio: c.bio,
      status: c.matchId ? 'busy' : 'available',
      profile: c.profile,
    }));
    const payload: ServerWsMessage = { type: 'presence:list', players };
    const encoded = JSON.stringify(payload);
    for (const c of clients.values()) {
      if (c.ws.readyState === WebSocket.OPEN) {
        c.ws.send(encoded);
      }
    }
  }

  function cancelChallengesForUser(userId: string, reason?: string) {
    for (const [cid, ch] of challenges.entries()) {
      if (ch.fromId === userId || ch.toId === userId) {
        challenges.delete(cid);
        const fromClient = clients.get(ch.fromId);
        const toClient = clients.get(ch.toId);
        if (fromClient && ch.fromId !== userId) {
          sendToClient(fromClient, { type: 'challenge:cancelled', challengeId: cid, reason });
        }
        if (toClient && ch.toId !== userId) {
          sendToClient(toClient, { type: 'challenge:cancelled', challengeId: cid, reason });
        }
      }
    }
  }

  function syncMatchToPlayers(match: MatchRecord, isInitial = false) {
    const p1 = clients.get(match.p1Id);
    const p2 = clients.get(match.p2Id);
    if (!p1 || !p2) return;

    const eventType = isInitial ? 'match:started' : 'match:state';
    sendToClient(p1, {
      type: eventType,
      match: {
        matchId: match.id,
        opponentId: p2.id,
        opponentName: p2.name,
        opponentBio: p2.bio,
        opponentProfile: p2.profile,
        state: projectStateForSeat(match.state, 'p1', p1.name, p2.name),
      },
    });
    sendToClient(p2, {
      type: eventType,
      match: {
        matchId: match.id,
        opponentId: p1.id,
        opponentName: p1.name,
        opponentBio: p1.bio,
        opponentProfile: p1.profile,
        state: projectStateForSeat(match.state, 'p2', p2.name, p1.name),
      },
    });
  }

  function endMatchForUser(userId: string, reason: string) {
    const client = clients.get(userId);
    if (!client || !client.matchId) return;
    const match = matches.get(client.matchId);
    client.matchId = null;
    if (!match) return;

    matches.delete(match.id);
    const otherId = match.p1Id === userId ? match.p2Id : match.p1Id;
    const other = clients.get(otherId);
    if (other) {
      other.matchId = null;
      sendToClient(other, { type: 'match:opponent_left', reason });
    }
  }

  httpServer.on('upgrade', (request, socket, head) => {
    const reqUrl = request.url || '';
    if (reqUrl.startsWith('/ws')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else if (IS_PROD) {
      socket.destroy();
    }
  });

  wss.on('connection', (ws) => {
    const id = crypto.randomUUID();
    const defaultName = `Giardiniere ${guestCounter++}`;
    const client: ConnectedClient = {
      id,
      name: defaultName,
      bio: '',
      profile: { ...DEFAULT_COSMETICS },
      ws,
      matchId: null,
      alive: true,
    };
    clients.set(id, client);

    sendToClient(client, { type: 'presence:welcome', selfId: id, name: client.name });
    broadcastPresence();

    ws.on('pong', () => {
      client.alive = true;
    });

    ws.on('message', (raw) => {
      let msg: ClientWsMessage;
      try {
        msg = JSON.parse(raw.toString()) as ClientWsMessage;
      } catch {
        sendToClient(client, { type: 'error', message: 'Messaggio non valido.' });
        return;
      }

      if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

      switch (msg.type) {
        case 'presence:join': {
          if (msg.name) {
            client.name = sanitizeName(msg.name, client.name);
            sendToClient(client, { type: 'presence:welcome', selfId: client.id, name: client.name });
          }
          if (typeof msg.bio === 'string') {
            client.bio = sanitizeBio(msg.bio);
          }
          if (msg.profile) {
            client.profile = sanitizeCosmetics(msg.profile);
          }
          broadcastPresence();
          break;
        }

        case 'presence:rename': {
          client.name = sanitizeName(msg.name, client.name);
          sendToClient(client, { type: 'presence:welcome', selfId: client.id, name: client.name });
          broadcastPresence();
          break;
        }

        case 'presence:profile': {
          client.profile = sanitizeCosmetics(msg.profile);
          if (typeof msg.bio === 'string') {
            client.bio = sanitizeBio(msg.bio);
          }
          broadcastPresence();
          break;
        }

        case 'challenge:send': {
          if (client.matchId) {
            sendToClient(client, { type: 'error', message: 'Sei già in una partita.' });
            return;
          }
          const target = clients.get(msg.toId);
          if (!target || target.id === client.id) {
            sendToClient(client, { type: 'error', message: 'Giocatore non disponibile.' });
            return;
          }
          if (target.matchId) {
            sendToClient(client, { type: 'error', message: `${target.name} è già in partita.` });
            return;
          }
          // Evita duplicati verso lo stesso giocatore
          for (const existing of challenges.values()) {
            if (existing.fromId === client.id && existing.toId === target.id) {
              return;
            }
          }

          const chId = crypto.randomUUID();
          challenges.set(chId, {
            id: chId,
            fromId: client.id,
            toId: target.id,
            createdAt: Date.now(),
          });

          sendToClient(client, {
            type: 'challenge:sent',
            challenge: { challengeId: chId, toId: target.id, toName: target.name },
          });
          sendToClient(target, {
            type: 'challenge:incoming',
            challenge: {
              challengeId: chId,
              fromId: client.id,
              fromName: client.name,
              fromBio: client.bio,
              fromProfile: client.profile,
            },
          });
          break;
        }

        case 'challenge:cancel': {
          const ch = challenges.get(msg.challengeId);
          if (!ch || ch.fromId !== client.id) return;
          challenges.delete(ch.id);
          const target = clients.get(ch.toId);
          if (target) {
            sendToClient(target, { type: 'challenge:cancelled', challengeId: ch.id });
          }
          break;
        }

        case 'challenge:respond': {
          const ch = challenges.get(msg.challengeId);
          if (!ch || ch.toId !== client.id) return;
          challenges.delete(ch.id);

          const challenger = clients.get(ch.fromId);
          if (!challenger) {
            sendToClient(client, { type: 'error', message: 'Il giocatore si è disconnesso.' });
            return;
          }

          if (!msg.accept) {
            sendToClient(challenger, {
              type: 'challenge:declined',
              challengeId: ch.id,
              byName: client.name,
            });
            return;
          }

          if (challenger.matchId || client.matchId) {
            sendToClient(client, { type: 'error', message: 'Uno dei giocatori è già impegnato.' });
            return;
          }

          cancelChallengesForUser(challenger.id);
          cancelChallengesForUser(client.id);

          const matchId = crypto.randomUUID();
          const initialState = createInitialGameState();
          const match: MatchRecord = {
            id: matchId,
            p1Id: challenger.id,
            p2Id: client.id,
            state: initialState,
          };
          matches.set(matchId, match);
          challenger.matchId = matchId;
          client.matchId = matchId;

          broadcastPresence();
          syncMatchToPlayers(match, true);
          break;
        }

        case 'match:leave': {
          endMatchForUser(client.id, `${client.name} ha lasciato la partita.`);
          broadcastPresence();
          break;
        }

        default: {
          // Azioni di gioco autoritative sul server
          if (!client.matchId) return;
          const match = matches.get(client.matchId);
          if (!match) return;

          const seat: 'p1' | 'p2' = match.p1Id === client.id ? 'p1' : 'p2';
          const actor: TurnOwner = seat === 'p1' ? 'player' : 'ai';

          if (match.state.status !== 'PLAYING' || match.state.currentTurn !== actor) {
            return;
          }

          let nextState = match.state;

          switch (msg.type) {
            case 'mp:draw':
              nextState = performDrawPhase(match.state);
              break;
            case 'mp:end_turn':
              nextState = endTurn(match.state);
              break;
            case 'mp:discard':
              nextState = discardCardFromHand(match.state, actor, msg.cardUid);
              break;
            case 'mp:play_card':
              nextState = initiateCardPlayForActor(match.state, actor, msg.cardUid);
              break;
            case 'mp:target_plant':
              nextState = applyTargetPlantForActor(match.state, actor, msg.plantId);
              break;
            case 'mp:cancel_pending':
              nextState = {
                ...match.state,
                pendingTargeting: null,
                pendingChoice: null,
              };
              break;
            case 'mp:schiuma_draw':
              if (match.state.pendingChoice?.type === 'SCHIUMA_CHOICE') {
                nextState = resolveSchiumaDraw(match.state, actor, msg.handCardUid);
              }
              break;
            case 'mp:schiuma_target_mode':
              if (match.state.pendingChoice?.type === 'SCHIUMA_CHOICE') {
                const { validSproutPlantIds, validMembranePlantIds } = getSchiumaTargets(
                  match.state,
                  actor
                );
                nextState = {
                  ...match.state,
                  pendingChoice: null,
                  pendingTargeting: {
                    type: 'SCHIUMA_TARGET',
                    handCardUid: msg.handCardUid,
                    validSproutPlantIds,
                    validMembranePlantIds,
                  },
                };
              }
              break;
            case 'mp:mario_pick_discard': {
              if (match.state.pendingChoice?.type !== 'MARIO_DISCARD_PICK') break;
              const discardCard = match.state.discardPile.find(
                (c) => c.uid === msg.discardCardUid
              );
              if (!discardCard) break;
              if (discardCard.cardId === 'bulbo') {
                nextState = resolvePlayMarioWithDiscard(
                  match.state,
                  actor,
                  msg.handCardUid,
                  discardCard.uid
                );
              } else {
                const selfState = actor === 'player' ? match.state.player : match.state.ai;
                const validOwnPlantIds = selfState.plants
                  .filter((p) => !p.sproutCard && !p.membraneCard)
                  .map((p) => p.id);
                if (validOwnPlantIds.length === 1) {
                  nextState = resolvePlayMarioWithDiscard(
                    match.state,
                    actor,
                    msg.handCardUid,
                    discardCard.uid,
                    validOwnPlantIds[0]
                  );
                } else if (validOwnPlantIds.length > 1) {
                  nextState = {
                    ...match.state,
                    pendingChoice: {
                      type: 'MARIO_SPROUT_TARGET',
                      handCardUid: msg.handCardUid,
                      chosenDiscardCardUid: discardCard.uid,
                      validOwnPlantIds,
                    },
                  };
                } else {
                  nextState = resolvePlayMarioSimple(match.state, actor, msg.handCardUid);
                }
              }
              break;
            }
            case 'mp:mario_pick_bulb':
              if (match.state.pendingChoice?.type === 'MARIO_SPROUT_TARGET') {
                nextState = resolvePlayMarioWithDiscard(
                  match.state,
                  actor,
                  msg.handCardUid,
                  msg.discardCardUid,
                  msg.plantId
                );
              }
              break;
            case 'mp:bilancia_equalize':
              if (match.state.pendingChoice?.type === 'BILANCIA_CHOICE') {
                nextState = resolveBilanciaEqualize(match.state, actor, msg.handCardUid);
              }
              break;
            case 'mp:bilancia_swap_mode':
              if (match.state.pendingChoice?.type === 'BILANCIA_CHOICE') {
                const { validOwnPlantIds, validEnemyPlantIds } = getBilanciaSwapTargets(
                  match.state,
                  actor
                );
                nextState = {
                  ...match.state,
                  pendingChoice: null,
                  pendingTargeting: {
                    type: 'BILANCIA_SWAP_OWN',
                    handCardUid: msg.handCardUid,
                    validOwnPlantIds,
                    validEnemyPlantIds,
                  },
                };
              }
              break;
            case 'mp:cadei_dasti_plant':
              if (match.state.pendingChoice?.type === 'CADEI_DASTI_GIVE_PLANT') {
                nextState = resolvePlayCadeiEDasti(
                  match.state,
                  actor,
                  msg.handCardUid,
                  msg.plantId
                );
              }
              break;
          }

          match.state = nextState;
          syncMatchToPlayers(match, false);
          break;
        }
      }
    });

    ws.on('close', () => {
      cancelChallengesForUser(client.id, `${client.name} si è disconnesso.`);
      endMatchForUser(client.id, `${client.name} si è disconnesso dalla partita.`);
      clients.delete(client.id);
      broadcastPresence();
    });
  });

  // Heartbeat per ripulire connessioni cadute
  const heartbeatInterval = setInterval(() => {
    for (const client of clients.values()) {
      if (!client.alive) {
        client.ws.terminate();
        continue;
      }
      client.alive = false;
      client.ws.ping();
    }
  }, 25000);

  httpServer.on('close', () => clearInterval(heartbeatInterval));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, playersOnline: clients.size });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server attivo su http://0.0.0.0:${PORT}`);
  });
}

startServer();
