import type { PlayerCosmetics, ShopCategory } from '../data/shop';

export interface FriendRequestRecord {
  id: string;
  fromUsername: string;
  fromAvatarId: PlayerCosmetics['avatarId'];
  fromFrameId: PlayerCosmetics['frameId'];
  createdAt: number;
}

export interface ChatMessageRecord {
  id: string;
  fromUsername: string;
  toUsername: string;
  text: string;
  sentAt: number;
  read: boolean;
}

export interface GiftRecord {
  id: string;
  fromUsername: string;
  toUsername: string;
  giftType: 'item' | 'coins';
  itemCategory?: ShopCategory;
  itemId?: string;
  coinsAmount?: number;
  message: string;
  createdAt: number;
  opened: boolean;
}

export interface BulboPassProgress {
  xp: number;
  unlocked: boolean;
  claimedLevels: number[];
}

export interface PlayerAccount {
  id: string;
  username: string;
  pinHash: string;
  bio: string;
  coins: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  unlockedKeys: string[];
  equipped: PlayerCosmetics;
  bulboPass: BulboPassProgress;
  friends: string[];
  incomingRequests: FriendRequestRecord[];
  outgoingRequests: string[];
  chatsByPeer: Record<string, ChatMessageRecord[]>;
  pendingGifts: GiftRecord[];
  giftHistory: GiftRecord[];
  lastSeenAt: number;
  isAdmin?: boolean;
  redeemedCodes?: string[];
  isNpc?: boolean;
  npcStatus?: 'online' | 'in_match' | 'offline';
}

export interface AccountSummary {
  id: string;
  username: string;
  bio: string;
  equipped: PlayerCosmetics;
  coins: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  lastSeenAt: number;
  isAdmin?: boolean;
  isNpc?: boolean;
  npcStatus?: 'online' | 'in_match' | 'offline';
}
