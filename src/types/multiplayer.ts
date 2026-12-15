import type { PlayerCosmetics, ShopCategory } from '../data/shop.ts';
import type { GameState, StructureTargetKind } from './game.ts';

export interface OnlinePlayer {
  id: string;
  name: string;
  bio?: string;
  status: 'available' | 'busy';
  profile?: PlayerCosmetics;
  isAdmin?: boolean;
}

export interface IncomingChallenge {
  challengeId: string;
  fromId: string;
  fromName: string;
  fromBio?: string;
  fromProfile?: PlayerCosmetics;
  fromIsAdmin?: boolean;
}

export interface SentChallenge {
  challengeId: string;
  toId: string;
  toName: string;
}

export interface MultiplayerMatchPayload {
  matchId: string;
  opponentId: string;
  opponentName: string;
  opponentBio?: string;
  opponentProfile?: PlayerCosmetics;
  opponentIsAdmin?: boolean;
  state: GameState;
}

export type ClientWsMessage =
  | { type: 'presence:ping' }
  | { type: 'presence:join'; name?: string; bio?: string; profile?: PlayerCosmetics; isAdmin?: boolean }
  | { type: 'presence:rename'; name: string }
  | { type: 'presence:profile'; profile: PlayerCosmetics; bio?: string; isAdmin?: boolean }
  | { type: 'challenge:send'; toId: string }
  | { type: 'challenge:cancel'; challengeId: string }
  | { type: 'challenge:respond'; challengeId: string; accept: boolean }
  | { type: 'social:friend_request'; toId?: string; toName?: string }
  | { type: 'social:friend_respond'; toName: string; accept: boolean }
  | { type: 'social:chat'; toName: string; text: string }
  | {
      type: 'social:gift';
      toName: string;
      giftType: 'item' | 'coins';
      itemCategory?: ShopCategory;
      itemId?: string;
      coinsAmount?: number;
      message: string;
    }
  | { type: 'match:leave' }
  | { type: 'mp:draw' }
  | { type: 'mp:end_turn' }
  | { type: 'mp:discard'; cardUid: string }
  | { type: 'mp:play_card'; cardUid: string }
  | { type: 'mp:target_plant'; plantId: string }
  | { type: 'mp:target_structure'; structureKind: StructureTargetKind }
  | { type: 'mp:cancel_pending' }
  | { type: 'mp:schiuma_draw'; handCardUid: string }
  | { type: 'mp:schiuma_target_mode'; handCardUid: string }
  | { type: 'mp:mario_pick_discard'; handCardUid: string; discardCardUid: string }
  | {
      type: 'mp:mario_pick_bulb';
      handCardUid: string;
      discardCardUid: string;
      plantId: string;
    }
  | { type: 'mp:bilancia_equalize'; handCardUid: string }
  | { type: 'mp:bilancia_swap_mode'; handCardUid: string }
  | { type: 'mp:cadei_dasti_plant'; handCardUid: string; plantId: string }
  | { type: 'mp:admin_troll' };

export type ServerWsMessage =
  | { type: 'presence:pong' }
  | { type: 'presence:welcome'; selfId: string; name: string }
  | { type: 'presence:list'; players: OnlinePlayer[] }
  | { type: 'challenge:sent'; challenge: SentChallenge }
  | { type: 'challenge:incoming'; challenge: IncomingChallenge }
  | { type: 'challenge:cancelled'; challengeId: string; reason?: string }
  | { type: 'challenge:declined'; challengeId: string; byName: string }
  | {
      type: 'social:friend_request';
      fromId: string;
      fromName: string;
      fromProfile?: PlayerCosmetics;
    }
  | { type: 'social:friend_responded'; fromName: string; accept: boolean }
  | { type: 'social:chat'; fromName: string; text: string; sentAt: number }
  | {
      type: 'social:gift';
      fromName: string;
      giftType: 'item' | 'coins';
      itemCategory?: ShopCategory;
      itemId?: string;
      coinsAmount?: number;
      message: string;
      createdAt: number;
    }
  | { type: 'match:started'; match: MultiplayerMatchPayload }
  | { type: 'match:state'; match: MultiplayerMatchPayload }
  | { type: 'match:opponent_left'; reason: string }
  | { type: 'error'; message: string };
