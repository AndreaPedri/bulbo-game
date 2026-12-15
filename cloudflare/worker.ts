import { DurableObject } from 'cloudflare:workers';
import {
  DEFAULT_COSMETICS,
  sanitizeBio,
  sanitizeCosmetics,
} from '../src/data/shop.ts';
import type { TurnOwner } from '../src/types/game.ts';
import type {
  ClientWsMessage,
  OnlinePlayer,
  ServerWsMessage,
} from '../src/types/multiplayer.ts';
import { createInitialGameState } from '../src/utils/gameEngine.ts';
import {
  applyAuthoritativeMatchAction,
  CHALLENGE_TTL_MS,
  MAX_WS_PAYLOAD_BYTES,
  projectStateForSeat,
  sanitizeName,
  type ChallengeRecord,
  type ClientProfileMeta,
  type MatchRecord,
} from '../src/utils/multiplayerEngine.ts';

export interface Env {
  ASSETS: Fetcher;
  BULBI_LOBBY: DurableObjectNamespace<BulbiLobbyDurableObject>;
}

const SQL_INIT = `
  CREATE TABLE IF NOT EXISTS kv_state (
    k TEXT PRIMARY KEY,
    v TEXT NOT NULL
  );
`;

export class BulbiLobbyDurableObject extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(SQL_INIT);
    });
  }

  private readJson<T>(key: string, fallback: T): T {
    const rows = this.ctx.storage.sql
      .exec<{ v: string }>('SELECT v FROM kv_state WHERE k = ? LIMIT 1', key)
      .toArray();
    if (rows.length === 0) return fallback;
    try {
      return JSON.parse(rows[0].v) as T;
    } catch {
      return fallback;
    }
  }

  private writeJson(key: string, value: unknown): void {
    this.ctx.storage.sql.exec(
      'INSERT OR REPLACE INTO kv_state (k, v) VALUES (?, ?)',
      key,
      JSON.stringify(value)
    );
  }

  private nextGuestNumber(): number {
    const next = this.readJson<number>('guest_counter', 1);
    this.writeJson('guest_counter', next + 1);
    return next;
  }

  private getMeta(ws: WebSocket): ClientProfileMeta | null {
    try {
      const raw = ws.deserializeAttachment() as ClientProfileMeta | null;
      return raw && typeof raw.id === 'string' ? raw : null;
    } catch {
      return null;
    }
  }

  private setMeta(ws: WebSocket, meta: ClientProfileMeta): void {
    ws.serializeAttachment(meta);
  }

  private getClientsMap(): Map<string, { ws: WebSocket; meta: ClientProfileMeta }> {
    const map = new Map<string, { ws: WebSocket; meta: ClientProfileMeta }>();
    for (const ws of this.ctx.getWebSockets()) {
      const meta = this.getMeta(ws);
      if (meta) {
        map.set(meta.id, { ws, meta });
      }
    }
    return map;
  }

  private send(ws: WebSocket, msg: ServerWsMessage): void {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // Ignore closed socket send errors
    }
  }

  private broadcastPresence(): void {
    const entries = Array.from(this.getClientsMap().values());
    const players: OnlinePlayer[] = entries.map(({ meta }) => ({
      id: meta.id,
      name: meta.name,
      bio: meta.bio,
      status: meta.matchId ? 'busy' : 'available',
      profile: meta.profile,
      isAdmin: Boolean(meta.isAdmin),
    }));
    const encoded = JSON.stringify({ type: 'presence:list', players } satisfies ServerWsMessage);
    for (const { ws } of entries) {
      try {
        ws.send(encoded);
      } catch {
        // Ignore closed socket send errors
      }
    }
  }

  private pruneExpiredChallenges(
    challenges: Record<string, ChallengeRecord>,
    clients: Map<string, { ws: WebSocket; meta: ClientProfileMeta }>
  ): boolean {
    const now = Date.now();
    let mutated = false;
    for (const [cid, ch] of Object.entries(challenges)) {
      if (now - ch.createdAt > CHALLENGE_TTL_MS || !clients.has(ch.fromId) || !clients.has(ch.toId)) {
        delete challenges[cid];
        mutated = true;
        const fromEntry = clients.get(ch.fromId);
        const toEntry = clients.get(ch.toId);
        if (fromEntry) {
          this.send(fromEntry.ws, {
            type: 'challenge:cancelled',
            challengeId: cid,
            reason: 'Sfida scaduta.',
          });
        }
        if (toEntry) {
          this.send(toEntry.ws, { type: 'challenge:cancelled', challengeId: cid });
        }
      }
    }
    return mutated;
  }

  private cancelChallengesForUser(
    userId: string,
    challenges: Record<string, ChallengeRecord>,
    clients: Map<string, { ws: WebSocket; meta: ClientProfileMeta }>,
    reason?: string
  ): boolean {
    let mutated = false;
    for (const [cid, ch] of Object.entries(challenges)) {
      if (ch.fromId === userId || ch.toId === userId) {
        delete challenges[cid];
        mutated = true;
        const fromEntry = clients.get(ch.fromId);
        const toEntry = clients.get(ch.toId);
        if (fromEntry && ch.fromId !== userId) {
          this.send(fromEntry.ws, { type: 'challenge:cancelled', challengeId: cid, reason });
        }
        if (toEntry && ch.toId !== userId) {
          this.send(toEntry.ws, { type: 'challenge:cancelled', challengeId: cid, reason });
        }
      }
    }
    return mutated;
  }

  private syncMatchToPlayers(
    match: MatchRecord,
    clients: Map<string, { ws: WebSocket; meta: ClientProfileMeta }>,
    isInitial = false
  ): void {
    const p1 = clients.get(match.p1Id);
    const p2 = clients.get(match.p2Id);
    if (!p1 || !p2) return;

    const eventType = isInitial ? 'match:started' : 'match:state';
    this.send(p1.ws, {
      type: eventType,
      match: {
        matchId: match.id,
        opponentId: p2.meta.id,
        opponentName: p2.meta.name,
        opponentBio: p2.meta.bio,
        opponentProfile: p2.meta.profile,
        opponentIsAdmin: Boolean(p2.meta.isAdmin),
        state: projectStateForSeat(match.state, 'p1', p1.meta.name, p2.meta.name),
      },
    });
    this.send(p2.ws, {
      type: eventType,
      match: {
        matchId: match.id,
        opponentId: p1.meta.id,
        opponentName: p1.meta.name,
        opponentBio: p1.meta.bio,
        opponentProfile: p1.meta.profile,
        opponentIsAdmin: Boolean(p1.meta.isAdmin),
        state: projectStateForSeat(match.state, 'p2', p2.meta.name, p1.meta.name),
      },
    });
  }

  private endMatchForUser(
    userId: string,
    clients: Map<string, { ws: WebSocket; meta: ClientProfileMeta }>,
    matches: Record<string, MatchRecord>,
    reason: string
  ): boolean {
    const entry = clients.get(userId);
    const matchId = entry?.meta.matchId;
    if (entry && matchId) {
      entry.meta.matchId = null;
      this.setMeta(entry.ws, entry.meta);
    }

    const match =
      (matchId ? matches[matchId] : undefined) ||
      Object.values(matches).find((m) => m.p1Id === userId || m.p2Id === userId);
    if (!match) return Boolean(matchId);

    delete matches[match.id];
    const otherId = match.p1Id === userId ? match.p2Id : match.p1Id;
    const other = clients.get(otherId);
    if (other) {
      other.meta.matchId = null;
      this.setMeta(other.ws, other.meta);
      this.send(other.ws, { type: 'match:opponent_left', reason });
    }
    return true;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return Response.json({
        ok: true,
        playersOnline: this.ctx.getWebSockets().length,
        runtime: 'cloudflare',
      });
    }

    if (url.pathname === '/ws' || url.pathname.startsWith('/ws/')) {
      const upgradeHeader = request.headers.get('Upgrade');
      if (!upgradeHeader || upgradeHeader.toLowerCase() !== 'websocket') {
        return new Response('Expected Upgrade: websocket', { status: 426 });
      }

      const pair = new WebSocketPair();
      const [clientWs, serverWs] = Object.values(pair);

      const id = crypto.randomUUID();
      const defaultName = `Giardiniere ${this.nextGuestNumber()}`;
      const meta: ClientProfileMeta = {
        id,
        name: defaultName,
        bio: '',
        profile: { ...DEFAULT_COSMETICS },
        isAdmin: false,
        matchId: null,
      };

      this.ctx.acceptWebSocket(serverWs);
      this.setMeta(serverWs, meta);

      return new Response(null, {
        status: 101,
        webSocket: clientWs,
      });
    }

    return new Response('Not Found', { status: 404 });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const text =
      typeof raw === 'string' ? raw : new TextDecoder().decode(new Uint8Array(raw));
    if (text.length > MAX_WS_PAYLOAD_BYTES) {
      this.send(ws, { type: 'error', message: 'Messaggio troppo grande.' });
      return;
    }

    let msg: ClientWsMessage;
    try {
      msg = JSON.parse(text) as ClientWsMessage;
    } catch {
      this.send(ws, { type: 'error', message: 'Messaggio non valido.' });
      return;
    }

    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

    if (msg.type === 'presence:ping') {
      this.send(ws, { type: 'presence:pong' });
      return;
    }

    const meta = this.getMeta(ws);
    if (!meta) return;

    const clients = this.getClientsMap();
    const challenges = this.readJson<Record<string, ChallengeRecord>>('challenges', {});
    if (this.pruneExpiredChallenges(challenges, clients)) {
      this.writeJson('challenges', challenges);
    }

    switch (msg.type) {
      case 'presence:join': {
        if (msg.name) {
          meta.name = sanitizeName(msg.name, meta.name);
        }
        if (typeof msg.bio === 'string') {
          meta.bio = sanitizeBio(msg.bio);
        }
        if (msg.profile) {
          meta.profile = sanitizeCosmetics(msg.profile);
        }
        if (typeof msg.isAdmin === 'boolean') {
          meta.isAdmin = msg.isAdmin;
        }
        this.setMeta(ws, meta);
        this.send(ws, { type: 'presence:welcome', selfId: meta.id, name: meta.name });
        this.broadcastPresence();
        break;
      }

      case 'presence:rename': {
        meta.name = sanitizeName(msg.name, meta.name);
        this.setMeta(ws, meta);
        this.send(ws, { type: 'presence:welcome', selfId: meta.id, name: meta.name });
        this.broadcastPresence();
        break;
      }

      case 'presence:profile': {
        meta.profile = sanitizeCosmetics(msg.profile);
        if (typeof msg.bio === 'string') {
          meta.bio = sanitizeBio(msg.bio);
        }
        if (typeof msg.isAdmin === 'boolean') {
          meta.isAdmin = msg.isAdmin;
        }
        this.setMeta(ws, meta);
        this.broadcastPresence();
        break;
      }

      case 'challenge:send': {
        if (meta.matchId) {
          this.send(ws, { type: 'error', message: 'Sei già in una partita.' });
          return;
        }
        const target = clients.get(msg.toId);
        if (!target || target.meta.id === meta.id) {
          this.send(ws, { type: 'error', message: 'Giocatore non disponibile.' });
          return;
        }
        if (target.meta.matchId) {
          this.send(ws, {
            type: 'error',
            message: `${target.meta.name} è già in partita.`,
          });
          return;
        }
        for (const existing of Object.values(challenges)) {
          if (existing.fromId === meta.id && existing.toId === target.meta.id) {
            return;
          }
        }

        const chId = crypto.randomUUID();
        challenges[chId] = {
          id: chId,
          fromId: meta.id,
          toId: target.meta.id,
          createdAt: Date.now(),
        };
        this.writeJson('challenges', challenges);

        this.send(ws, {
          type: 'challenge:sent',
          challenge: { challengeId: chId, toId: target.meta.id, toName: target.meta.name },
        });
        this.send(target.ws, {
          type: 'challenge:incoming',
          challenge: {
            challengeId: chId,
            fromId: meta.id,
            fromName: meta.name,
            fromBio: meta.bio,
            fromProfile: meta.profile,
            fromIsAdmin: Boolean(meta.isAdmin),
          },
        });
        break;
      }

      case 'challenge:cancel': {
        const ch = challenges[msg.challengeId];
        if (!ch || ch.fromId !== meta.id) return;
        delete challenges[ch.id];
        this.writeJson('challenges', challenges);
        const target = clients.get(ch.toId);
        if (target) {
          this.send(target.ws, { type: 'challenge:cancelled', challengeId: ch.id });
        }
        break;
      }

      case 'challenge:respond': {
        const ch = challenges[msg.challengeId];
        if (!ch || ch.toId !== meta.id) return;
        delete challenges[ch.id];

        const challenger = clients.get(ch.fromId);
        if (!challenger) {
          this.writeJson('challenges', challenges);
          this.send(ws, { type: 'error', message: 'Lo sfidante si è disconnesso.' });
          return;
        }

        if (!msg.accept) {
          this.writeJson('challenges', challenges);
          this.send(challenger.ws, {
            type: 'challenge:declined',
            challengeId: ch.id,
            byName: meta.name,
          });
          return;
        }

        if (challenger.meta.matchId || meta.matchId) {
          this.writeJson('challenges', challenges);
          this.send(ws, { type: 'error', message: 'Uno dei giocatori è già impegnato.' });
          return;
        }

        this.cancelChallengesForUser(challenger.meta.id, challenges, clients);
        this.cancelChallengesForUser(meta.id, challenges, clients);
        this.writeJson('challenges', challenges);

        const matchId = crypto.randomUUID();
        const match: MatchRecord = {
          id: matchId,
          p1Id: challenger.meta.id,
          p2Id: meta.id,
          state: createInitialGameState(),
        };

        const matches = this.readJson<Record<string, MatchRecord>>('matches', {});
        matches[matchId] = match;
        this.writeJson('matches', matches);

        challenger.meta.matchId = matchId;
        this.setMeta(challenger.ws, challenger.meta);
        meta.matchId = matchId;
        this.setMeta(ws, meta);

        this.broadcastPresence();
        this.syncMatchToPlayers(match, clients, true);
        break;
      }

      case 'social:friend_request': {
        const targetById = msg.toId ? clients.get(msg.toId) : undefined;
        const wantedName = typeof msg.toName === 'string' ? msg.toName.trim().toLowerCase() : '';
        const targetByName = wantedName
          ? Array.from(clients.values()).find((c) => c.meta.name.toLowerCase() === wantedName)
          : undefined;
        const target = targetById || targetByName;
        if (!target || target.meta.id === meta.id) return;

        this.send(target.ws, {
          type: 'social:friend_request',
          fromId: meta.id,
          fromName: meta.name,
          fromProfile: meta.profile,
        });
        break;
      }

      case 'social:friend_respond': {
        const wantedName = typeof msg.toName === 'string' ? msg.toName.trim().toLowerCase() : '';
        if (!wantedName) return;
        const target = Array.from(clients.values()).find(
          (c) => c.meta.id !== meta.id && c.meta.name.toLowerCase() === wantedName
        );
        if (!target) return;

        this.send(target.ws, {
          type: 'social:friend_responded',
          fromName: meta.name,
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
          (c) => c.meta.id !== meta.id && c.meta.name.toLowerCase() === wantedName
        );
        if (!target) return;

        this.send(target.ws, {
          type: 'social:chat',
          fromName: meta.name,
          text,
          sentAt: Date.now(),
        });
        break;
      }

      case 'social:gift': {
        const wantedName = typeof msg.toName === 'string' ? msg.toName.trim().toLowerCase() : '';
        if (!wantedName) return;
        const target = Array.from(clients.values()).find(
          (c) => c.meta.id !== meta.id && c.meta.name.toLowerCase() === wantedName
        );
        if (!target) return;

        this.send(target.ws, {
          type: 'social:gift',
          fromName: meta.name,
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
        const matches = this.readJson<Record<string, MatchRecord>>('matches', {});
        if (this.endMatchForUser(meta.id, clients, matches, `${meta.name} ha lasciato la partita.`)) {
          this.writeJson('matches', matches);
        }
        this.broadcastPresence();
        break;
      }

      default: {
        if (!meta.matchId) return;
        const matches = this.readJson<Record<string, MatchRecord>>('matches', {});
        const match = matches[meta.matchId];
        if (!match) return;

        const seat: 'p1' | 'p2' = match.p1Id === meta.id ? 'p1' : 'p2';
        const actor: TurnOwner = seat === 'p1' ? 'player' : 'ai';

        const { nextState, handled } = applyAuthoritativeMatchAction(match.state, actor, msg, {
          actorIsAdmin: Boolean(meta.isAdmin),
        });
        if (!handled) return;

        match.state = nextState;
        this.writeJson('matches', matches);
        this.syncMatchToPlayers(match, clients, false);
        break;
      }
    }
  }

  private handleDisconnect(ws: WebSocket): void {
    const meta = this.getMeta(ws);
    if (!meta) {
      this.broadcastPresence();
      return;
    }

    const clients = this.getClientsMap();
    clients.delete(meta.id);

    const challenges = this.readJson<Record<string, ChallengeRecord>>('challenges', {});
    if (
      this.cancelChallengesForUser(
        meta.id,
        challenges,
        clients,
        `${meta.name} si è disconnesso.`
      )
    ) {
      this.writeJson('challenges', challenges);
    }

    const matches = this.readJson<Record<string, MatchRecord>>('matches', {});
    if (
      this.endMatchForUser(
        meta.id,
        clients,
        matches,
        `${meta.name} si è disconnesso dalla partita.`
      )
    ) {
      this.writeJson('matches', matches);
    }

    this.broadcastPresence();
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    this.handleDisconnect(ws);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    this.handleDisconnect(ws);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (
      url.pathname === '/api/health' ||
      url.pathname === '/ws' ||
      url.pathname.startsWith('/ws/')
    ) {
      const lobbyId = env.BULBI_LOBBY.idFromName('global-lobby');
      const stub = env.BULBI_LOBBY.get(lobbyId);
      return stub.fetch(request);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
