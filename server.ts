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
import type { TurnOwner } from './src/types/game.ts';
import type {
  ClientWsMessage,
  OnlinePlayer,
  ServerWsMessage,
} from './src/types/multiplayer.ts';
import { createInitialGameState } from './src/utils/gameEngine.ts';
import {
  applyAuthoritativeMatchAction,
  CHALLENGE_TTL_MS,
  MAX_WS_PAYLOAD_BYTES,
  projectStateForSeat,
  sanitizeName,
  type ChallengeRecord,
  type MatchRecord,
} from './src/utils/multiplayerEngine.ts';

interface ConnectedClient {
  id: string;
  name: string;
  bio: string;
  profile: PlayerCosmetics;
  isAdmin: boolean;
  ws: WebSocket;
  matchId: string | null;
  alive: boolean;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_WS_PAYLOAD_BYTES });

  const clients = new Map<string, ConnectedClient>();
  const challenges = new Map<string, ChallengeRecord>();
  const matches = new Map<string, MatchRecord>();

  let guestCounter = 1;

  function sendToClient(client: ConnectedClient, msg: ServerWsMessage) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(msg));
    }
  }

  function pruneExpiredChallenges() {
    const now = Date.now();
    for (const [cid, ch] of challenges.entries()) {
      if (now - ch.createdAt > CHALLENGE_TTL_MS) {
        challenges.delete(cid);
        const fromClient = clients.get(ch.fromId);
        const toClient = clients.get(ch.toId);
        if (fromClient) {
          sendToClient(fromClient, {
            type: 'challenge:cancelled',
            challengeId: cid,
            reason: 'Sfida scaduta.',
          });
        }
        if (toClient) {
          sendToClient(toClient, { type: 'challenge:cancelled', challengeId: cid });
        }
      }
    }
  }

  function broadcastPresence() {
    const players: OnlinePlayer[] = Array.from(clients.values()).map((c) => ({
      id: c.id,
      name: c.name,
      bio: c.bio,
      status: c.matchId ? 'busy' : 'available',
      profile: c.profile,
      isAdmin: c.isAdmin,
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
        opponentIsAdmin: p2.isAdmin,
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
        opponentIsAdmin: p1.isAdmin,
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
      isAdmin: false,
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

      pruneExpiredChallenges();

      switch (msg.type) {
        case 'presence:ping': {
          client.alive = true;
          sendToClient(client, { type: 'presence:pong' });
          break;
        }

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
          if (typeof msg.isAdmin === 'boolean') {
            client.isAdmin = msg.isAdmin;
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
          if (typeof msg.isAdmin === 'boolean') {
            client.isAdmin = msg.isAdmin;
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
              fromIsAdmin: client.isAdmin,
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
            sendToClient(client, { type: 'error', message: 'Lo sfidante si è disconnesso.' });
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

        case 'social:friend_request': {
          const targetById = msg.toId ? clients.get(msg.toId) : undefined;
          const wantedName = typeof msg.toName === 'string' ? msg.toName.trim().toLowerCase() : '';
          const targetByName = wantedName
            ? Array.from(clients.values()).find((c) => c.name.toLowerCase() === wantedName)
            : undefined;
          const target = targetById || targetByName;
          if (!target || target.id === client.id) return;

          sendToClient(target, {
            type: 'social:friend_request',
            fromId: client.id,
            fromName: client.name,
            fromProfile: client.profile,
          });
          break;
        }

        case 'social:friend_respond': {
          const wantedName = typeof msg.toName === 'string' ? msg.toName.trim().toLowerCase() : '';
          if (!wantedName) return;
          const target = Array.from(clients.values()).find(
            (c) => c.id !== client.id && c.name.toLowerCase() === wantedName
          );
          if (!target) return;

          sendToClient(target, {
            type: 'social:friend_responded',
            fromName: client.name,
            accept: Boolean(msg.accept),
          });
          break;
        }

        case 'social:chat': {
          const wantedName = typeof msg.toName === 'string' ? msg.toName.trim().toLowerCase() : '';
          const text =
            typeof msg.text === 'string'
              ? msg.text.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 260)
              : '';
          if (!wantedName || !text) return;
          const target = Array.from(clients.values()).find(
            (c) => c.id !== client.id && c.name.toLowerCase() === wantedName
          );
          if (!target) return;

          sendToClient(target, {
            type: 'social:chat',
            fromName: client.name,
            text,
            sentAt: Date.now(),
          });
          break;
        }

        case 'social:gift': {
          const wantedName = typeof msg.toName === 'string' ? msg.toName.trim().toLowerCase() : '';
          if (!wantedName) return;
          const target = Array.from(clients.values()).find(
            (c) => c.id !== client.id && c.name.toLowerCase() === wantedName
          );
          if (!target) return;

          sendToClient(target, {
            type: 'social:gift',
            fromName: client.name,
            giftType: msg.giftType,
            itemCategory: msg.itemCategory,
            itemId: msg.itemId,
            coinsAmount: msg.coinsAmount,
            message:
              typeof msg.message === 'string'
                ? msg.message.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 140)
                : '',
            createdAt: Date.now(),
          });
          break;
        }

        case 'match:leave': {
          endMatchForUser(client.id, `${client.name} ha lasciato la partita.`);
          broadcastPresence();
          break;
        }

        default: {
          if (!client.matchId) return;
          const match = matches.get(client.matchId);
          if (!match) return;

          const seat: 'p1' | 'p2' = match.p1Id === client.id ? 'p1' : 'p2';
          const actor: TurnOwner = seat === 'p1' ? 'player' : 'ai';

          const { nextState, handled } = applyAuthoritativeMatchAction(match.state, actor, msg, {
            actorIsAdmin: client.isAdmin,
          });
          if (!handled) return;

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
    pruneExpiredChallenges();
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
    res.json({ ok: true, playersOnline: clients.size, runtime: 'node' });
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
