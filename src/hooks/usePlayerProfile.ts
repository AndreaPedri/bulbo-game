import { useCallback, useEffect, useState } from 'react';
import {
  ALL_SHOP_ITEMS,
  DEFAULT_COSMETICS,
  getShopItemKey,
  sanitizeBio,
  sanitizeCosmetics,
  type AvatarId,
  type FrameId,
  type NameColorId,
  type PlayerCosmetics,
  type ShopCategory,
  type TableItemId,
} from '../data/shop';

const PROFILE_STORAGE_KEY = 'bulbi_profile_v1';
const INITIAL_COINS = 350;

interface StoredProfileState {
  coins: number;
  bio: string;
  gamesPlayed: number;
  wins: number;
  unlockedKeys: string[];
  equipped: PlayerCosmetics;
}

const DEFAULT_UNLOCKED_KEYS = [
  getShopItemKey('frame', 'none'),
  getShopItemKey('nameColor', 'avorio'),
  getShopItemKey('avatar', 'germoglio'),
  getShopItemKey('tableItem', 'none'),
];

function loadInitialProfile(): StoredProfileState {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return {
        coins: INITIAL_COINS,
        bio: '',
        gamesPlayed: 0,
        wins: 0,
        unlockedKeys: [...DEFAULT_UNLOCKED_KEYS],
        equipped: { ...DEFAULT_COSMETICS },
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredProfileState>;
    const coins =
      typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) && parsed.coins >= 0
        ? Math.floor(parsed.coins)
        : INITIAL_COINS;
    const bio = sanitizeBio(parsed.bio);
    const gamesPlayed =
      typeof parsed.gamesPlayed === 'number' && Number.isFinite(parsed.gamesPlayed) && parsed.gamesPlayed >= 0
        ? Math.floor(parsed.gamesPlayed)
        : 0;
    const wins =
      typeof parsed.wins === 'number' && Number.isFinite(parsed.wins) && parsed.wins >= 0
        ? Math.floor(parsed.wins)
        : 0;

    const validKeys = new Set(
      ALL_SHOP_ITEMS.map((item) => getShopItemKey(item.category, item.id))
    );
    const unlockedSet = new Set<string>(DEFAULT_UNLOCKED_KEYS);
    if (Array.isArray(parsed.unlockedKeys)) {
      for (const k of parsed.unlockedKeys) {
        if (typeof k === 'string' && validKeys.has(k)) {
          unlockedSet.add(k);
        }
      }
    }

    const sanitized = sanitizeCosmetics(parsed.equipped);
    const safeEquipped: PlayerCosmetics = {
      frameId: unlockedSet.has(getShopItemKey('frame', sanitized.frameId))
        ? sanitized.frameId
        : 'none',
      nameColorId: unlockedSet.has(getShopItemKey('nameColor', sanitized.nameColorId))
        ? sanitized.nameColorId
        : 'avorio',
      avatarId: unlockedSet.has(getShopItemKey('avatar', sanitized.avatarId))
        ? sanitized.avatarId
        : 'germoglio',
      tableItemId: unlockedSet.has(getShopItemKey('tableItem', sanitized.tableItemId))
        ? sanitized.tableItemId
        : 'none',
    };

    return {
      coins,
      bio,
      gamesPlayed,
      wins,
      unlockedKeys: Array.from(unlockedSet),
      equipped: safeEquipped,
    };
  } catch {
    return {
      coins: INITIAL_COINS,
      bio: '',
      gamesPlayed: 0,
      wins: 0,
      unlockedKeys: [...DEFAULT_UNLOCKED_KEYS],
      equipped: { ...DEFAULT_COSMETICS },
    };
  }
}

export function usePlayerProfile() {
  const [profile, setProfile] = useState<StoredProfileState>(() => loadInitialProfile());

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage quota errors
    }
  }, [profile]);

  const setBio = useCallback((nextBio: string) => {
    const clean = sanitizeBio(nextBio);
    setProfile((prev) => ({
      ...prev,
      bio: clean,
    }));
  }, []);

  const recordMatchOutcome = useCallback((won: boolean, coinsEarned: number) => {
    const safeCoins = Number.isFinite(coinsEarned) && coinsEarned > 0 ? Math.floor(coinsEarned) : 0;
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + safeCoins,
      gamesPlayed: prev.gamesPlayed + 1,
      wins: prev.wins + (won ? 1 : 0),
    }));
  }, []);

  const addCoins = useCallback((amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + Math.floor(amount),
    }));
  }, []);

  const isUnlocked = useCallback(
    (category: ShopCategory, id: string) =>
      profile.unlockedKeys.includes(getShopItemKey(category, id)),
    [profile.unlockedKeys]
  );

  const isEquipped = useCallback(
    (category: ShopCategory, id: string) => {
      switch (category) {
        case 'frame':
          return profile.equipped.frameId === id;
        case 'nameColor':
          return profile.equipped.nameColorId === id;
        case 'avatar':
          return profile.equipped.avatarId === id;
        case 'tableItem':
          return profile.equipped.tableItemId === id;
      }
    },
    [profile.equipped]
  );

  const equipItem = useCallback((category: ShopCategory, id: string) => {
    setProfile((prev) => {
      const key = getShopItemKey(category, id);
      if (!prev.unlockedKeys.includes(key)) return prev;
      const nextEquipped = { ...prev.equipped };
      if (category === 'frame') nextEquipped.frameId = id as FrameId;
      else if (category === 'nameColor') nextEquipped.nameColorId = id as NameColorId;
      else if (category === 'avatar') nextEquipped.avatarId = id as AvatarId;
      else if (category === 'tableItem') nextEquipped.tableItemId = id as TableItemId;
      return { ...prev, equipped: nextEquipped };
    });
  }, []);

  const buyAndEquip = useCallback((category: ShopCategory, id: string): boolean => {
    const item = ALL_SHOP_ITEMS.find((i) => i.category === category && i.id === id);
    if (!item) return false;
    let success = false;
    setProfile((prev) => {
      const key = getShopItemKey(category, id);
      if (prev.unlockedKeys.includes(key)) {
        success = true;
        return prev;
      }
      if (prev.coins < item.price) {
        success = false;
        return prev;
      }
      success = true;
      const nextEquipped = { ...prev.equipped };
      if (category === 'frame') nextEquipped.frameId = id as FrameId;
      else if (category === 'nameColor') nextEquipped.nameColorId = id as NameColorId;
      else if (category === 'avatar') nextEquipped.avatarId = id as AvatarId;
      else if (category === 'tableItem') nextEquipped.tableItemId = id as TableItemId;

      return {
        ...prev,
        coins: prev.coins - item.price,
        unlockedKeys: [...prev.unlockedKeys, key],
        equipped: nextEquipped,
      };
    });
    return success;
  }, []);

  return {
    coins: profile.coins,
    bio: profile.bio,
    gamesPlayed: profile.gamesPlayed,
    wins: profile.wins,
    equipped: profile.equipped,
    unlockedKeys: profile.unlockedKeys,
    setBio,
    recordMatchOutcome,
    addCoins,
    isUnlocked,
    isEquipped,
    equipItem,
    buyAndEquip,
  };
}
