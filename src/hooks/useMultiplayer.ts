import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlayerCosmetics } from '../data/shop';
import type {
  ClientWsMessage,
  IncomingChallenge,
  MultiplayerMatchPayload,
  OnlinePlayer,
  SentChallenge,
  ServerWsMessage,
} from '../types/multiplayer';
import { soundFX } from '../utils/sound';

const STORAGE_NAME_KEY = 'bulbi_player_name';

export function useMultiplayer(
  equippedProfile: PlayerCosmetics,
  bio: string,
  onMatchStart?: (match: MultiplayerMatchPayload) => void
) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const onMatchStartRef = useRef(onMatchStart);
  onMatchStartRef.current = onMatchStart;
  const profileRef = useRef(equippedProfile);
  profileRef.current = equippedProfile;
  const bioRef = useRef(bio);
  bioRef.current = bio;

  const [connected, setConnected] = useState(false);
  const [selfId, setSelfId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [onlinePlayers, setOnlinePlayers] = useState<OnlinePlayer[]>([]);
  const [sentChallenge, setSentChallenge] = useState<SentChallenge | null>(null);
  const [incomingChallenges, setIncomingChallenges] = useState<IncomingChallenge[]>([]);
  const [activeMatch, setActiveMatch] = useState<MultiplayerMatchPayload | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const sendRaw = useCallback((msg: ClientWsMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }, []);

  useEffect(() => {
    let unmounted = false;
    let retryDelay = 900;
    let pingTimer: number | null = null;

    const resolveWsUrl = () => {
      const configured = (import.meta.env.VITE_WS_URL as string | undefined)?.trim();
      if (configured) {
        try {
          const parsed = new URL(configured);
          if (parsed.protocol === 'ws:' || parsed.protocol === 'wss:') {
            return parsed.toString();
          }
        } catch {
          // Fallback to same-origin /ws if invalid
        }
      }
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${protocol}//${window.location.host}/ws`;
    };

    const connect = () => {
      if (unmounted) return;
      const ws = new WebSocket(resolveWsUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmounted) return;
        retryDelay = 900;
        setConnected(true);
        let savedName = '';
        try {
          savedName = localStorage.getItem(STORAGE_NAME_KEY) || '';
        } catch {
          savedName = '';
        }
        ws.send(
          JSON.stringify({
            type: 'presence:join',
            name: savedName || undefined,
            bio: bioRef.current,
            profile: profileRef.current,
          })
        );

        if (pingTimer) window.clearInterval(pingTimer);
        pingTimer = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'presence:ping' }));
          }
        }, 25000);
      };

      ws.onmessage = (event) => {
        if (unmounted) return;
        let msg: ServerWsMessage;
        try {
          msg = JSON.parse(event.data as string) as ServerWsMessage;
        } catch {
          return;
        }

        switch (msg.type) {
          case 'presence:pong':
            break;

          case 'presence:welcome':
            setSelfId(msg.selfId);
            setPlayerName(msg.name);
            try {
              localStorage.setItem(STORAGE_NAME_KEY, msg.name);
            } catch {
              // ignore storage errors
            }
            break;

          case 'presence:list':
            setOnlinePlayers(msg.players);
            break;

          case 'challenge:sent':
            setSentChallenge(msg.challenge);
            break;

          case 'challenge:incoming':
            soundFX.play('challenge');
            setIncomingChallenges((prev) =>
              prev.some((c) => c.challengeId === msg.challenge.challengeId)
                ? prev
                : [...prev, msg.challenge]
            );
            break;

          case 'challenge:cancelled':
            setIncomingChallenges((prev) =>
              prev.filter((c) => c.challengeId !== msg.challengeId)
            );
            setSentChallenge((prev) =>
              prev && prev.challengeId === msg.challengeId ? null : prev
            );
            if (msg.reason) setNotice(msg.reason);
            break;

          case 'challenge:declined':
            setSentChallenge((prev) =>
              prev && prev.challengeId === msg.challengeId ? null : prev
            );
            setNotice(`${msg.byName} ha rifiutato la sfida.`);
            break;

          case 'match:started':
            setSentChallenge(null);
            setIncomingChallenges([]);
            setNotice(null);
            setActiveMatch(msg.match);
            onMatchStartRef.current?.(msg.match);
            break;

          case 'match:state':
            setActiveMatch(msg.match);
            break;

          case 'match:opponent_left':
            setNotice(msg.reason);
            setActiveMatch(null);
            break;

          case 'error':
            setNotice(msg.message);
            break;
        }
      };

      ws.onclose = () => {
        if (pingTimer) {
          window.clearInterval(pingTimer);
          pingTimer = null;
        }
        if (unmounted) return;
        setConnected(false);
        setSentChallenge(null);
        setIncomingChallenges([]);
        setActiveMatch((prev) => {
          if (prev) {
            setNotice('Connessione interrotta, riconnessione in corso...');
          }
          return null;
        });
        reconnectTimerRef.current = window.setTimeout(() => {
          retryDelay = Math.min(retryDelay * 1.5, 6000);
          connect();
        }, retryDelay);
      };
    };

    connect();

    return () => {
      unmounted = true;
      if (pingTimer) {
        window.clearInterval(pingTimer);
      }
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      wsRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (connected) {
      sendRaw({ type: 'presence:profile', profile: equippedProfile, bio });
    }
  }, [connected, equippedProfile, bio, sendRaw]);

  const renamePlayer = useCallback(
    (name: string) => {
      sendRaw({ type: 'presence:rename', name });
    },
    [sendRaw]
  );

  const sendChallenge = useCallback(
    (toId: string) => {
      setNotice(null);
      sendRaw({ type: 'challenge:send', toId });
    },
    [sendRaw]
  );

  const cancelChallenge = useCallback(
    (challengeId: string) => {
      setSentChallenge(null);
      sendRaw({ type: 'challenge:cancel', challengeId });
    },
    [sendRaw]
  );

  const respondChallenge = useCallback(
    (challengeId: string, accept: boolean) => {
      setIncomingChallenges((prev) => prev.filter((c) => c.challengeId !== challengeId));
      sendRaw({ type: 'challenge:respond', challengeId, accept });
    },
    [sendRaw]
  );

  const leaveMatch = useCallback(() => {
    setActiveMatch(null);
    sendRaw({ type: 'match:leave' });
  }, [sendRaw]);

  const otherPlayers = onlinePlayers.filter((p) => p.id !== selfId);

  return {
    connected,
    selfId,
    playerName,
    otherPlayers,
    sentChallenge,
    incomingChallenges,
    activeMatch,
    notice,
    clearNotice: () => setNotice(null),
    renamePlayer,
    sendChallenge,
    cancelChallenge,
    respondChallenge,
    leaveMatch,
    sendMatchAction: sendRaw,
  };
}
