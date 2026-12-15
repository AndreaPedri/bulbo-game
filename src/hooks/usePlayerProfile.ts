import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ADMIN_EXCLUSIVE_ITEMS,
  ALL_SHOP_ITEMS,
  BULBO_PASS_MAX_LEVEL,
  BULBO_PASS_PRICE,
  BULBO_PASS_TIERS,
  BULBO_PASS_XP_PER_LEVEL,
  calculateMatchEndDelta,
  DEFAULT_COSMETICS,
  getBulboPassLevel,
  getMatchPassXpGain,
  getShopItemByKey,
  getShopItemKey,
  MYSTERY_CRATES,
  pickWeightedSliceIndex,
  sanitizeBio,
  sanitizeCosmetics,
  type AvatarId,
  type BulboPassTier,
  type CardBackId,
  type CrateId,
  type FrameId,
  type NameColorId,
  type PlayerCosmetics,
  type ProfileTitleId,
  type ShopCategory,
  type TableItemId,
  type TableThemeId,
  type WheelSlice,
} from '../data/shop';
import type { OnlinePlayer } from '../types/multiplayer';
import type {
  AccountSummary,
  BulboPassProgress,
  ChatMessageRecord,
  FriendRequestRecord,
  GiftRecord,
  PlayerAccount,
} from '../types/social';

const ACCOUNTS_STORAGE_KEY = 'bulbi_accounts_v2';
const LEGACY_PROFILE_KEY = 'bulbi_profile_v1';
const LEGACY_NAME_KEY = 'bulbi_player_name';
const INITIAL_COINS = 600;
const ADMIN_COINS_RESERVE = 9999999;
const LEGACY_NPC_USERNAMES = new Set(['dastimaestro', 'mariocustode', 'francycadei']);

interface AccountsStore {
  activeAccountId: string | null;
  accounts: Record<string, PlayerAccount>;
}

const DEFAULT_UNLOCKED_KEYS = [
  getShopItemKey('frame', 'none'),
  getShopItemKey('nameColor', 'avorio'),
  getShopItemKey('avatar', 'germoglio'),
  getShopItemKey('tableItem', 'none'),
  getShopItemKey('cardBack', 'classico'),
  getShopItemKey('tableTheme', 'muschio_classico'),
  getShopItemKey('title', 'apprendista'),
];

const VALID_ITEM_KEYS = new Set(
  ALL_SHOP_ITEMS.map((item) => getShopItemKey(item.category, item.id))
);

function simplePinHash(raw: string): string {
  const clean = raw.trim();
  if (!clean) return 'no_pin';
  let h = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `pin_${(h >>> 0).toString(16)}`;
}

function sanitizeUsername(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20);
}

function makeUid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeUnlocked(keys: unknown): string[] {
  const set = new Set<string>(DEFAULT_UNLOCKED_KEYS);
  if (Array.isArray(keys)) {
    for (const k of keys) {
      if (typeof k === 'string' && VALID_ITEM_KEYS.has(k)) {
        set.add(k);
      }
    }
  }
  return Array.from(set);
}

function ensureEquippedUnlocked(
  rawEquipped: unknown,
  unlockedKeys: string[]
): PlayerCosmetics {
  const set = new Set(unlockedKeys);
  const s = sanitizeCosmetics(rawEquipped);
  return {
    frameId: set.has(getShopItemKey('frame', s.frameId)) ? s.frameId : 'none',
    nameColorId: set.has(getShopItemKey('nameColor', s.nameColorId)) ? s.nameColorId : 'avorio',
    avatarId: set.has(getShopItemKey('avatar', s.avatarId)) ? s.avatarId : 'germoglio',
    tableItemId: set.has(getShopItemKey('tableItem', s.tableItemId)) ? s.tableItemId : 'none',
    cardBackId: set.has(getShopItemKey('cardBack', s.cardBackId)) ? s.cardBackId : 'classico',
    tableThemeId: set.has(getShopItemKey('tableTheme', s.tableThemeId))
      ? s.tableThemeId
      : 'muschio_classico',
    titleId: set.has(getShopItemKey('title', s.titleId)) ? s.titleId : 'apprendista',
  };
}

function createFreshAccount(params: {
  id?: string;
  username: string;
  pin?: string;
  avatarId?: AvatarId;
  bio?: string;
  coins?: number;
  wins?: number;
  gamesPlayed?: number;
  unlockedKeys?: string[];
  equipped?: Partial<PlayerCosmetics>;
}): PlayerAccount {
  const unlocked = normalizeUnlocked(params.unlockedKeys);
  const equipped = ensureEquippedUnlocked(
    {
      ...DEFAULT_COSMETICS,
      ...params.equipped,
      avatarId: params.avatarId ?? params.equipped?.avatarId ?? 'germoglio',
    },
    unlocked
  );

  const gamesPlayed = Math.max(0, Math.floor(params.gamesPlayed ?? 0));
  const wins = Math.max(0, Math.floor(params.wins ?? 0));

  return {
    id: params.id ?? makeUid('acc'),
    username: sanitizeUsername(params.username) || 'Giardiniere',
    pinHash: simplePinHash(params.pin ?? ''),
    bio: sanitizeBio(params.bio ?? ''),
    coins: Math.max(0, Math.floor(params.coins ?? INITIAL_COINS)),
    gamesPlayed,
    wins,
    losses: Math.max(0, gamesPlayed - wins),
    unlockedKeys: unlocked,
    equipped,
    bulboPass: {
      xp: 0,
      unlocked: false,
      claimedLevels: [],
    },
    friends: [],
    incomingRequests: [],
    outgoingRequests: [],
    chatsByPeer: {},
    pendingGifts: [],
    giftHistory: [],
    lastSeenAt: Date.now(),
    isAdmin: false,
    redeemedCodes: [],
  };
}

function sanitizeBulboPass(raw: unknown): BulboPassProgress {
  if (!raw || typeof raw !== 'object') {
    return { xp: 0, unlocked: false, claimedLevels: [] };
  }
  const obj = raw as Partial<BulboPassProgress>;
  const xp =
    typeof obj.xp === 'number' && Number.isFinite(obj.xp) && obj.xp >= 0
      ? Math.min(BULBO_PASS_MAX_LEVEL * BULBO_PASS_XP_PER_LEVEL, Math.floor(obj.xp))
      : 0;
  const unlocked = Boolean(obj.unlocked);
  const claimedLevels = Array.isArray(obj.claimedLevels)
    ? Array.from(
        new Set(
          obj.claimedLevels.filter(
            (lvl): lvl is number =>
              typeof lvl === 'number' && Number.isInteger(lvl) && lvl >= 1 && lvl <= BULBO_PASS_MAX_LEVEL
          )
        )
      )
    : [];
  return { xp, unlocked, claimedLevels };
}

function loadInitialStore(): AccountsStore {
  const now = Date.now();

  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AccountsStore>;
      const accounts: Record<string, PlayerAccount> = {};
      if (parsed.accounts && typeof parsed.accounts === 'object') {
        for (const [id, acc] of Object.entries(parsed.accounts)) {
          if (!acc || typeof acc !== 'object' || acc.isNpc) continue;
          const unlocked = normalizeUnlocked(acc.unlockedKeys);
          accounts[id] = {
            id,
            username: sanitizeUsername(acc.username || 'Giardiniere') || 'Giardiniere',
            pinHash: typeof acc.pinHash === 'string' ? acc.pinHash : 'no_pin',
            bio: sanitizeBio(acc.bio),
            coins:
              typeof acc.coins === 'number' && Number.isFinite(acc.coins) && acc.coins >= 0
                ? Math.floor(acc.coins)
                : INITIAL_COINS,
            gamesPlayed: Math.max(0, Math.floor(acc.gamesPlayed ?? 0)),
            wins: Math.max(0, Math.floor(acc.wins ?? 0)),
            losses: Math.max(0, Math.floor(acc.losses ?? 0)),
            unlockedKeys: unlocked,
            equipped: ensureEquippedUnlocked(acc.equipped, unlocked),
            bulboPass: sanitizeBulboPass((acc as Partial<PlayerAccount>).bulboPass),
            friends: Array.isArray(acc.friends) ? acc.friends : [],
            incomingRequests: Array.isArray(acc.incomingRequests) ? acc.incomingRequests : [],
            outgoingRequests: Array.isArray(acc.outgoingRequests) ? acc.outgoingRequests : [],
            chatsByPeer:
              acc.chatsByPeer && typeof acc.chatsByPeer === 'object' ? acc.chatsByPeer : {},
            pendingGifts: Array.isArray(acc.pendingGifts) ? acc.pendingGifts : [],
            giftHistory: Array.isArray(acc.giftHistory) ? acc.giftHistory : [],
            lastSeenAt: typeof acc.lastSeenAt === 'number' ? acc.lastSeenAt : now,
            isAdmin: Boolean(acc.isAdmin),
            redeemedCodes: Array.isArray(acc.redeemedCodes)
              ? acc.redeemedCodes.filter((c): c is string => typeof c === 'string')
              : [],
          };
        }
      }

      // Rimuove eventuali vecchi amici fittizi (NPC) se non corrispondono ad account reali
      const realNames = new Set(
        Object.values(accounts).map((a) => a.username.toLowerCase())
      );
      for (const acc of Object.values(accounts)) {
        acc.friends = acc.friends.filter(
          (f) => !LEGACY_NPC_USERNAMES.has(f.toLowerCase()) || realNames.has(f.toLowerCase())
        );
        acc.outgoingRequests = acc.outgoingRequests.filter(
          (f) => !LEGACY_NPC_USERNAMES.has(f.toLowerCase()) || realNames.has(f.toLowerCase())
        );
        for (const peerName of Object.keys(acc.chatsByPeer)) {
          if (
            LEGACY_NPC_USERNAMES.has(peerName.toLowerCase()) &&
            !realNames.has(peerName.toLowerCase())
          ) {
            delete acc.chatsByPeer[peerName];
          }
        }
      }

      const preferredId =
        parsed.activeAccountId && accounts[parsed.activeAccountId]
          ? parsed.activeAccountId
          : Object.values(accounts)[0]?.id ?? null;

      const singleAccounts: Record<string, PlayerAccount> =
        preferredId && accounts[preferredId] ? { [preferredId]: accounts[preferredId] } : {};

      const activeId =
        parsed.activeAccountId === null
          ? null
          : preferredId && singleAccounts[preferredId]
          ? preferredId
          : null;

      return { activeAccountId: activeId, accounts: singleAccounts };
    }
  } catch {
    // fallback below
  }

  // Migra eventuale profilo precedente v1
  let legacyName = 'Giardiniere';
  try {
    const savedName = localStorage.getItem(LEGACY_NAME_KEY);
    if (savedName && sanitizeUsername(savedName).length >= 2) {
      legacyName = sanitizeUsername(savedName);
    }
  } catch {
    // ignore
  }

  let legacyData: Partial<{
    coins: number;
    bio: string;
    gamesPlayed: number;
    wins: number;
    unlockedKeys: string[];
    equipped: Partial<PlayerCosmetics>;
  }> = {};
  try {
    const legacyRaw = localStorage.getItem(LEGACY_PROFILE_KEY);
    if (legacyRaw) {
      legacyData = JSON.parse(legacyRaw);
    }
  } catch {
    // ignore
  }

  const starter = createFreshAccount({
    id: 'acc_main',
    username: legacyName,
    bio: legacyData.bio,
    coins: typeof legacyData.coins === 'number' ? legacyData.coins : INITIAL_COINS,
    gamesPlayed: legacyData.gamesPlayed,
    wins: legacyData.wins,
    unlockedKeys: legacyData.unlockedKeys,
    equipped: legacyData.equipped,
  });

  return {
    activeAccountId: starter.id,
    accounts: {
      [starter.id]: starter,
    },
  };
}

export function formatLastSeenLabel(acc: AccountSummary, now = Date.now()): string {
  const diffMs = Math.max(0, now - acc.lastSeenAt);
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 2) return 'Online ora';
  if (diffMin < 60) return `Ultimo accesso: ${diffMin} min fa`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Ultimo accesso: ${diffHours} ${diffHours === 1 ? 'ora' : 'ore'} fa`;
  const diffDays = Math.floor(diffHours / 24);
  return `Ultimo accesso: ${diffDays} ${diffDays === 1 ? 'giorno' : 'giorni'} fa`;
}

export interface CrateSpinResult {
  crateId: CrateId;
  sliceIndex: number;
  slice: WheelSlice;
  unlockedNew: boolean;
  coinsAwarded: number;
}

export interface BulboPassUnlockSummary {
  ok: boolean;
  error?: string;
  reachedLevel: number;
  unlockedTiers: BulboPassTier[];
  coinsAwarded: number;
}

export function usePlayerProfile() {
  const [store, setStore] = useState<AccountsStore>(() => loadInitialStore());

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore quota errors
    }
  }, [store]);

  const activeAccount = useMemo<PlayerAccount | null>(() => {
    if (!store.activeAccountId) return null;
    return store.accounts[store.activeAccountId] ?? null;
  }, [store]);

  const localAccountSummary = useMemo<AccountSummary | null>(() => {
    const first = Object.values(store.accounts).find((a) => !a.isNpc);
    if (!first) return null;
    return {
      id: first.id,
      username: first.username,
      bio: first.bio,
      equipped: first.equipped,
      coins: first.coins,
      gamesPlayed: first.gamesPlayed,
      wins: first.wins,
      losses: first.losses,
      lastSeenAt: first.lastSeenAt,
      isAdmin: Boolean(first.isAdmin),
    };
  }, [store.accounts]);

  const mutateActive = useCallback((updater: (acc: PlayerAccount) => PlayerAccount) => {
    setStore((prev) => {
      if (!prev.activeAccountId) return prev;
      const curr = prev.accounts[prev.activeAccountId];
      if (!curr) return prev;
      const updated = updater({ ...curr, lastSeenAt: Date.now() });
      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [curr.id]: updated,
        },
      };
    });
  }, []);

  const setBio = useCallback(
    (nextBio: string) => {
      const clean = sanitizeBio(nextBio);
      mutateActive((acc) => ({ ...acc, bio: clean }));
    },
    [mutateActive]
  );

  const renameActiveUsername = useCallback(
    (rawName: string): { ok: boolean; error?: string } => {
      const clean = sanitizeUsername(rawName);
      if (clean.length < 2) {
        return { ok: false, error: 'Inserisci almeno 2 caratteri.' };
      }
      let result: { ok: boolean; error?: string } = { ok: true };
      setStore((prev) => {
        if (!prev.activeAccountId) return prev;
        const curr = prev.accounts[prev.activeAccountId];
        if (!curr) return prev;
        const collision = Object.values(prev.accounts).find(
          (a) => a.id !== curr.id && a.username.toLowerCase() === clean.toLowerCase()
        );
        if (collision) {
          result = { ok: false, error: 'Questo username è già in uso.' };
          return prev;
        }
        try {
          localStorage.setItem(LEGACY_NAME_KEY, clean);
        } catch {
          // ignore
        }
        return {
          ...prev,
          accounts: {
            ...prev.accounts,
            [curr.id]: { ...curr, username: clean, lastSeenAt: Date.now() },
          },
        };
      });
      return result;
    },
    []
  );

  const addCoins = useCallback(
    (amount: number) => {
      if (!Number.isFinite(amount) || amount <= 0) return;
      mutateActive((acc) => ({
        ...acc,
        coins: acc.coins + Math.floor(amount),
      }));
    },
    [mutateActive]
  );

  const recordMatchOutcome = useCallback(
    (winner: 'player' | 'ai' | 'draw') => {
      const outcomeDelta = calculateMatchEndDelta(winner);
      const passXpGained = getMatchPassXpGain(winner);
      let balanceBeforeEnd = 0;
      let finalBalance = 0;
      let prevPassLevel = 0;
      let newPassLevel = 0;

      setStore((prev) => {
        if (!prev.activeAccountId) return prev;
        const curr = prev.accounts[prev.activeAccountId];
        if (!curr) return prev;
        balanceBeforeEnd = curr.coins;
        finalBalance = curr.isAdmin
          ? Math.max(curr.coins, ADMIN_COINS_RESERVE)
          : Math.max(0, curr.coins + outcomeDelta);

        const maxXp = BULBO_PASS_MAX_LEVEL * BULBO_PASS_XP_PER_LEVEL;
        const prevPass = curr.bulboPass ?? { xp: 0, unlocked: false, claimedLevels: [] };
        prevPassLevel = getBulboPassLevel(prevPass.xp);
        const nextXp = Math.min(maxXp, prevPass.xp + passXpGained);
        newPassLevel = getBulboPassLevel(nextXp);

        return {
          ...prev,
          accounts: {
            ...prev.accounts,
            [curr.id]: {
              ...curr,
              coins: finalBalance,
              gamesPlayed: curr.gamesPlayed + 1,
              wins: curr.wins + (winner === 'player' ? 1 : 0),
              losses: curr.losses + (winner === 'ai' ? 1 : 0),
              bulboPass: {
                ...prevPass,
                xp: nextXp,
              },
              lastSeenAt: Date.now(),
            },
          },
        };
      });

      return {
        outcomeDelta,
        balanceBeforeEnd,
        finalBalance,
        passXpGained,
        prevPassLevel,
        newPassLevel,
      };
    },
    []
  );

  const isUnlocked = useCallback(
    (category: ShopCategory, id: string) => {
      if (!activeAccount) return false;
      return activeAccount.unlockedKeys.includes(getShopItemKey(category, id));
    },
    [activeAccount]
  );

  const isEquipped = useCallback(
    (category: ShopCategory, id: string) => {
      if (!activeAccount) return false;
      switch (category) {
        case 'frame':
          return activeAccount.equipped.frameId === id;
        case 'nameColor':
          return activeAccount.equipped.nameColorId === id;
        case 'avatar':
          return activeAccount.equipped.avatarId === id;
        case 'tableItem':
          return activeAccount.equipped.tableItemId === id;
        case 'cardBack':
          return activeAccount.equipped.cardBackId === id;
        case 'tableTheme':
          return activeAccount.equipped.tableThemeId === id;
        case 'title':
          return activeAccount.equipped.titleId === id;
      }
    },
    [activeAccount]
  );

  const equipItem = useCallback(
    (category: ShopCategory, id: string) => {
      mutateActive((acc) => {
        const key = getShopItemKey(category, id);
        if (!acc.unlockedKeys.includes(key)) return acc;
        const nextEquipped = { ...acc.equipped };
        if (category === 'frame') nextEquipped.frameId = id as FrameId;
        else if (category === 'nameColor') nextEquipped.nameColorId = id as NameColorId;
        else if (category === 'avatar') nextEquipped.avatarId = id as AvatarId;
        else if (category === 'tableItem') nextEquipped.tableItemId = id as TableItemId;
        else if (category === 'cardBack') nextEquipped.cardBackId = id as CardBackId;
        else if (category === 'tableTheme') nextEquipped.tableThemeId = id as TableThemeId;
        else if (category === 'title') nextEquipped.titleId = id as ProfileTitleId;
        return { ...acc, equipped: nextEquipped };
      });
    },
    [mutateActive]
  );

  const buyAndEquip = useCallback(
    (category: ShopCategory, id: string, customPrice?: number): boolean => {
      const item = ALL_SHOP_ITEMS.find((i) => i.category === category && i.id === id);
      if (!item) return false;
      const effectivePrice =
        typeof customPrice === 'number' && customPrice >= 0 ? Math.floor(customPrice) : item.price;

      let success = false;
      setStore((prev) => {
        if (!prev.activeAccountId) return prev;
        const curr = prev.accounts[prev.activeAccountId];
        if (!curr) return prev;

        const key = getShopItemKey(category, id);
        if (item.adminOnly && !curr.isAdmin) {
          success = false;
          return prev;
        }
        if (curr.unlockedKeys.includes(key)) {
          success = true;
          return prev;
        }
        if (!curr.isAdmin && curr.coins < effectivePrice) {
          success = false;
          return prev;
        }

        success = true;
        const nextEquipped = { ...curr.equipped };
        if (category === 'frame') nextEquipped.frameId = id as FrameId;
        else if (category === 'nameColor') nextEquipped.nameColorId = id as NameColorId;
        else if (category === 'avatar') nextEquipped.avatarId = id as AvatarId;
        else if (category === 'tableItem') nextEquipped.tableItemId = id as TableItemId;
        else if (category === 'cardBack') nextEquipped.cardBackId = id as CardBackId;
        else if (category === 'tableTheme') nextEquipped.tableThemeId = id as TableThemeId;
        else if (category === 'title') nextEquipped.titleId = id as ProfileTitleId;

        return {
          ...prev,
          accounts: {
            ...prev.accounts,
            [curr.id]: {
              ...curr,
              coins: curr.isAdmin
                ? Math.max(curr.coins, ADMIN_COINS_RESERVE)
                : curr.coins - effectivePrice,
              unlockedKeys: [...curr.unlockedKeys, key],
              equipped: nextEquipped,
              lastSeenAt: Date.now(),
            },
          },
        };
      });
      return success;
    },
    []
  );

  const purchaseMysteryCrateSpin = useCallback((crateId: CrateId): CrateSpinResult | null => {
    const crate = MYSTERY_CRATES.find((c) => c.id === crateId);
    if (!crate) return null;

    let result: CrateSpinResult | null = null;
    setStore((prev) => {
      if (!prev.activeAccountId) return prev;
      const curr = prev.accounts[prev.activeAccountId];
      if (!curr || (!curr.isAdmin && curr.coins < crate.price)) return prev;

      const sliceIndex = pickWeightedSliceIndex(crate.slices);
      const slice = crate.slices[sliceIndex];
      let nextCoins = curr.isAdmin
        ? Math.max(curr.coins, ADMIN_COINS_RESERVE)
        : curr.coins - crate.price;
      let nextUnlocked = [...curr.unlockedKeys];
      let unlockedNew = false;
      let coinsAwarded = 0;

      if (slice.rewardType === 'coins') {
        coinsAwarded = slice.coinsAmount ?? 300;
        nextCoins += coinsAwarded;
      } else if (slice.itemCategory && slice.itemId) {
        const key = getShopItemKey(slice.itemCategory, slice.itemId);
        if (!nextUnlocked.includes(key)) {
          nextUnlocked = [...nextUnlocked, key];
          unlockedNew = true;
        } else {
          // Rimborso parziale se oggetto già posseduto
          const def = getShopItemByKey(key);
          coinsAwarded = Math.max(250, Math.round(((def?.price ?? 600) * 0.5) / 10) * 10);
          nextCoins += coinsAwarded;
        }
      }

      result = {
        crateId,
        sliceIndex,
        slice,
        unlockedNew,
        coinsAwarded,
      };

      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [curr.id]: {
            ...curr,
            coins: nextCoins,
            unlockedKeys: nextUnlocked,
            lastSeenAt: Date.now(),
          },
        },
      };
    });

    return result;
  }, []);

  const purchaseBulboPass = useCallback((): BulboPassUnlockSummary => {
    let summary: BulboPassUnlockSummary = {
      ok: false,
      error: 'Effettua l’accesso prima.',
      reachedLevel: 0,
      unlockedTiers: [],
      coinsAwarded: 0,
    };

    setStore((prev) => {
      if (!prev.activeAccountId) return prev;
      const curr = prev.accounts[prev.activeAccountId];
      if (!curr) return prev;

      const passState = curr.bulboPass ?? { xp: 0, unlocked: false, claimedLevels: [] };
      if (passState.unlocked) {
        summary = {
          ok: false,
          error: 'Possiedi già il Bulbo Pass!',
          reachedLevel: getBulboPassLevel(passState.xp),
          unlockedTiers: [],
          coinsAwarded: 0,
        };
        return prev;
      }

      if (!curr.isAdmin && curr.coins < BULBO_PASS_PRICE) {
        summary = {
          ok: false,
          error: `Servono ${BULBO_PASS_PRICE} Semi d’Oro per sbloccare il Pass.`,
          reachedLevel: getBulboPassLevel(passState.xp),
          unlockedTiers: [],
          coinsAwarded: 0,
        };
        return prev;
      }

      const reachedLevel = getBulboPassLevel(passState.xp);
      let nextCoins = curr.isAdmin
        ? Math.max(curr.coins, ADMIN_COINS_RESERVE)
        : curr.coins - BULBO_PASS_PRICE;
      const nextUnlocked = new Set(curr.unlockedKeys);
      const nextClaimed = new Set(passState.claimedLevels);
      const newlyUnlockedTiers: BulboPassTier[] = [];
      let totalBonusCoins = 0;

      for (const tier of BULBO_PASS_TIERS) {
        if (tier.level <= reachedLevel && !nextClaimed.has(tier.level)) {
          nextClaimed.add(tier.level);
          newlyUnlockedTiers.push(tier);
          if (tier.coinsAmount && tier.coinsAmount > 0) {
            totalBonusCoins += tier.coinsAmount;
            nextCoins += tier.coinsAmount;
          }
          if (tier.itemCategory && tier.itemId) {
            nextUnlocked.add(getShopItemKey(tier.itemCategory, tier.itemId));
          }
        }
      }

      summary = {
        ok: true,
        reachedLevel,
        unlockedTiers: newlyUnlockedTiers,
        coinsAwarded: totalBonusCoins,
      };

      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [curr.id]: {
            ...curr,
            coins: nextCoins,
            unlockedKeys: Array.from(nextUnlocked),
            bulboPass: {
              ...passState,
              unlocked: true,
              claimedLevels: Array.from(nextClaimed).sort((a, b) => a - b),
            },
            lastSeenAt: Date.now(),
          },
        },
      };
    });

    return summary;
  }, []);

  const claimBulboPassLevel = useCallback((level: number): boolean => {
    let ok = false;
    setStore((prev) => {
      if (!prev.activeAccountId) return prev;
      const curr = prev.accounts[prev.activeAccountId];
      if (!curr) return prev;
      const passState = curr.bulboPass ?? { xp: 0, unlocked: false, claimedLevels: [] };
      const reachedLevel = getBulboPassLevel(passState.xp);
      if (!passState.unlocked || level > reachedLevel || passState.claimedLevels.includes(level)) {
        return prev;
      }
      const tier = BULBO_PASS_TIERS.find((t) => t.level === level);
      if (!tier) return prev;

      ok = true;
      let nextCoins = curr.coins;
      const nextUnlocked = new Set(curr.unlockedKeys);
      if (tier.coinsAmount && tier.coinsAmount > 0) {
        nextCoins += tier.coinsAmount;
      }
      if (tier.itemCategory && tier.itemId) {
        nextUnlocked.add(getShopItemKey(tier.itemCategory, tier.itemId));
      }

      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [curr.id]: {
            ...curr,
            coins: nextCoins,
            unlockedKeys: Array.from(nextUnlocked),
            bulboPass: {
              ...passState,
              claimedLevels: [...passState.claimedLevels, level].sort((a, b) => a - b),
            },
            lastSeenAt: Date.now(),
          },
        },
      };
    });
    return ok;
  }, []);

  const claimAllBulboPassLevels = useCallback((): number => {
    let claimedCount = 0;
    setStore((prev) => {
      if (!prev.activeAccountId) return prev;
      const curr = prev.accounts[prev.activeAccountId];
      if (!curr) return prev;
      const passState = curr.bulboPass ?? { xp: 0, unlocked: false, claimedLevels: [] };
      if (!passState.unlocked) return prev;
      const reachedLevel = getBulboPassLevel(passState.xp);

      let nextCoins = curr.coins;
      const nextUnlocked = new Set(curr.unlockedKeys);
      const nextClaimed = new Set(passState.claimedLevels);

      for (const tier of BULBO_PASS_TIERS) {
        if (tier.level <= reachedLevel && !nextClaimed.has(tier.level)) {
          nextClaimed.add(tier.level);
          claimedCount++;
          if (tier.coinsAmount && tier.coinsAmount > 0) {
            nextCoins += tier.coinsAmount;
          }
          if (tier.itemCategory && tier.itemId) {
            nextUnlocked.add(getShopItemKey(tier.itemCategory, tier.itemId));
          }
        }
      }

      if (claimedCount === 0) return prev;

      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [curr.id]: {
            ...curr,
            coins: nextCoins,
            unlockedKeys: Array.from(nextUnlocked),
            bulboPass: {
              ...passState,
              claimedLevels: Array.from(nextClaimed).sort((a, b) => a - b),
            },
            lastSeenAt: Date.now(),
          },
        },
      };
    });
    return claimedCount;
  }, []);

  // ============================================================
  // GESTIONE ACCOUNT SINGOLO (LOGIN, REGISTRAZIONE, LOGOUT)
  // ============================================================

  const registerAccount = useCallback(
    (params: {
      username: string;
      pin: string;
      avatarId: AvatarId;
      bio?: string;
    }): { ok: boolean; error?: string } => {
      const clean = sanitizeUsername(params.username);
      if (clean.length < 2) {
        return { ok: false, error: 'L’username deve avere almeno 2 caratteri.' };
      }
      if (params.pin.trim().length < 3) {
        return { ok: false, error: 'Inserisci una password/codice di almeno 3 caratteri.' };
      }

      const created = createFreshAccount({
        username: clean,
        pin: params.pin,
        avatarId: params.avatarId,
        bio: params.bio,
      });
      try {
        localStorage.setItem(LEGACY_NAME_KEY, created.username);
      } catch {
        // ignore
      }
      setStore({
        activeAccountId: created.id,
        accounts: {
          [created.id]: created,
        },
      });
      return { ok: true };
    },
    []
  );

  const loginAccount = useCallback(
    (username: string, pin: string): { ok: boolean; error?: string } => {
      const clean = sanitizeUsername(username);
      if (!clean) return { ok: false, error: 'Inserisci lo username.' };
      let status: { ok: boolean; error?: string } = { ok: true };

      setStore((prev) => {
        const found = Object.values(prev.accounts).find(
          (a) => !a.isNpc && a.username.toLowerCase() === clean.toLowerCase()
        );
        if (!found) {
          status = { ok: false, error: 'Account non trovato su questo dispositivo.' };
          return prev;
        }
        if (found.pinHash !== 'no_pin' && found.pinHash !== simplePinHash(pin)) {
          status = { ok: false, error: 'Password o codice errato.' };
          return prev;
        }
        try {
          localStorage.setItem(LEGACY_NAME_KEY, found.username);
        } catch {
          // ignore
        }
        return {
          activeAccountId: found.id,
          accounts: {
            [found.id]: { ...found, lastSeenAt: Date.now() },
          },
        };
      });
      return status;
    },
    []
  );

  const logoutAccount = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      activeAccountId: null,
    }));
  }, []);

  // ============================================================
  // SISTEMA AMICI, RICHIESTE, CHAT PRIVATA E REGALI ANIMATI
  // ============================================================

  const sendFriendRequest = useCallback(
    (
      targetUsername: string,
      onlinePlayers: OnlinePlayer[] = []
    ): {
      ok: boolean;
      error?: string;
      remoteTarget?: OnlinePlayer;
      resolvedUsername?: string;
    } => {
      if (!activeAccount) return { ok: false, error: 'Effettua l’accesso prima.' };
      const cleanTarget = sanitizeUsername(targetUsername);
      if (!cleanTarget) {
        return { ok: false, error: 'Inserisci uno username esatto.' };
      }
      if (cleanTarget.toLowerCase() === activeAccount.username.toLowerCase()) {
        return { ok: false, error: 'Non puoi aggiungerti da solo.' };
      }

      const onlineExact = onlinePlayers.find(
        (p) => p.name.trim().toLowerCase() === cleanTarget.toLowerCase()
      );

      let outcome: {
        ok: boolean;
        error?: string;
        remoteTarget?: OnlinePlayer;
        resolvedUsername?: string;
      } = { ok: true };

      setStore((prev) => {
        if (!prev.activeAccountId) return prev;
        const me = prev.accounts[prev.activeAccountId];
        if (!me) {
          outcome = { ok: false, error: 'Effettua l’accesso prima.' };
          return prev;
        }

        const localExact = Object.values(prev.accounts).find(
          (a) =>
            !a.isNpc &&
            a.id !== me.id &&
            a.username.toLowerCase() === cleanTarget.toLowerCase()
        );

        const resolvedName = onlineExact?.name || localExact?.username;
        if (!resolvedName) {
          outcome = {
            ok: false,
            error: 'Giocatore non trovato online o con questo username esatto.',
          };
          return prev;
        }

        if (me.friends.some((f) => f.toLowerCase() === resolvedName.toLowerCase())) {
          outcome = { ok: false, error: 'Siete già amici!' };
          return prev;
        }
        if (me.outgoingRequests.some((r) => r.toLowerCase() === resolvedName.toLowerCase())) {
          outcome = { ok: false, error: 'Richiesta già inviata.' };
          return prev;
        }

        const nextAccounts = { ...prev.accounts };
        nextAccounts[me.id] = {
          ...me,
          outgoingRequests: [...me.outgoingRequests, resolvedName],
          lastSeenAt: Date.now(),
        };

        if (localExact) {
          const req: FriendRequestRecord = {
            id: makeUid('freq'),
            fromUsername: me.username,
            fromAvatarId: me.equipped.avatarId,
            fromFrameId: me.equipped.frameId,
            createdAt: Date.now(),
          };
          const alreadyPending = localExact.incomingRequests.some(
            (r) => r.fromUsername.toLowerCase() === me.username.toLowerCase()
          );
          if (!alreadyPending) {
            nextAccounts[localExact.id] = {
              ...localExact,
              incomingRequests: [...localExact.incomingRequests, req],
            };
          }
        }

        outcome = {
          ok: true,
          remoteTarget: onlineExact,
          resolvedUsername: resolvedName,
        };

        return { ...prev, accounts: nextAccounts };
      });

      return outcome;
    },
    [activeAccount]
  );

  const respondFriendRequest = useCallback(
    (requestId: string, accept: boolean): { peerUsername: string; accept: boolean } | null => {
      let info: { peerUsername: string; accept: boolean } | null = null;
      setStore((prev) => {
        if (!prev.activeAccountId) return prev;
        const me = prev.accounts[prev.activeAccountId];
        if (!me) return prev;

        const req = me.incomingRequests.find((r) => r.id === requestId);
        if (!req) return prev;
        info = { peerUsername: req.fromUsername, accept };

        const nextIncoming = me.incomingRequests.filter((r) => r.id !== requestId);
        const nextAccounts = { ...prev.accounts };
        const sender = Object.values(nextAccounts).find(
          (a) => a.username.toLowerCase() === req.fromUsername.toLowerCase()
        );

        if (accept) {
          nextAccounts[me.id] = {
            ...me,
            incomingRequests: nextIncoming,
            friends: me.friends.some((f) => f.toLowerCase() === req.fromUsername.toLowerCase())
              ? me.friends
              : [...me.friends, req.fromUsername],
            lastSeenAt: Date.now(),
          };
          if (sender) {
            nextAccounts[sender.id] = {
              ...sender,
              outgoingRequests: sender.outgoingRequests.filter(
                (u) => u.toLowerCase() !== me.username.toLowerCase()
              ),
              friends: sender.friends.some((f) => f.toLowerCase() === me.username.toLowerCase())
                ? sender.friends
                : [...sender.friends, me.username],
            };
          }
        } else {
          nextAccounts[me.id] = {
            ...me,
            incomingRequests: nextIncoming,
            lastSeenAt: Date.now(),
          };
          if (sender) {
            nextAccounts[sender.id] = {
              ...sender,
              outgoingRequests: sender.outgoingRequests.filter(
                (u) => u.toLowerCase() !== me.username.toLowerCase()
              ),
            };
          }
        }

        return { ...prev, accounts: nextAccounts };
      });
      return info;
    },
    []
  );

  const removeFriend = useCallback((friendUsername: string) => {
    setStore((prev) => {
      if (!prev.activeAccountId) return prev;
      const me = prev.accounts[prev.activeAccountId];
      if (!me) return prev;
      const nextAccounts = { ...prev.accounts };
      nextAccounts[me.id] = {
        ...me,
        friends: me.friends.filter((f) => f.toLowerCase() !== friendUsername.toLowerCase()),
        lastSeenAt: Date.now(),
      };
      const peer = Object.values(nextAccounts).find(
        (a) => !a.isNpc && a.username.toLowerCase() === friendUsername.toLowerCase()
      );
      if (peer) {
        nextAccounts[peer.id] = {
          ...peer,
          friends: peer.friends.filter((f) => f.toLowerCase() !== me.username.toLowerCase()),
        };
      }
      return { ...prev, accounts: nextAccounts };
    });
  }, []);

  const markChatRead = useCallback(
    (peerUsername: string) => {
      mutateActive((acc) => {
        const list = acc.chatsByPeer[peerUsername];
        if (!list || !list.some((m) => !m.read && m.fromUsername === peerUsername)) return acc;
        return {
          ...acc,
          chatsByPeer: {
            ...acc.chatsByPeer,
            [peerUsername]: list.map((m) =>
              m.fromUsername === peerUsername ? { ...m, read: true } : m
            ),
          },
        };
      });
    },
    [mutateActive]
  );

  const sendChatMessage = useCallback(
    (peerUsername: string, rawText: string): { ok: boolean; text?: string; peerUsername?: string } => {
      if (!activeAccount) return { ok: false };
      const text = rawText.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 260);
      if (!text) return { ok: false };

      const myId = activeAccount.id;
      const myName = activeAccount.username;
      let resolvedPeerName = peerUsername;

      setStore((prev) => {
        const me = prev.accounts[myId];
        if (!me) return prev;
        const localPeer = Object.values(prev.accounts).find(
          (a) => !a.isNpc && a.username.toLowerCase() === peerUsername.toLowerCase()
        );
        const friendMatch = me.friends.find(
          (f) => f.toLowerCase() === peerUsername.toLowerCase()
        );
        if (!localPeer && !friendMatch) return prev;
        resolvedPeerName = localPeer?.username || friendMatch || peerUsername;

        const msgForMe: ChatMessageRecord = {
          id: makeUid('msg'),
          fromUsername: myName,
          toUsername: resolvedPeerName,
          text,
          sentAt: Date.now(),
          read: true,
        };

        const nextAccounts = { ...prev.accounts };
        nextAccounts[me.id] = {
          ...me,
          chatsByPeer: {
            ...me.chatsByPeer,
            [resolvedPeerName]: [...(me.chatsByPeer[resolvedPeerName] ?? []), msgForMe],
          },
          lastSeenAt: Date.now(),
        };

        if (localPeer) {
          const msgForPeer: ChatMessageRecord = {
            ...msgForMe,
            id: makeUid('msg'),
            read: false,
          };
          nextAccounts[localPeer.id] = {
            ...localPeer,
            chatsByPeer: {
              ...localPeer.chatsByPeer,
              [me.username]: [...(localPeer.chatsByPeer[me.username] ?? []), msgForPeer],
            },
          };
        }

        return { ...prev, accounts: nextAccounts };
      });

      return { ok: true, text, peerUsername: resolvedPeerName };
    },
    [activeAccount]
  );

  const sendGiftToFriend = useCallback(
    (params: {
      toUsername: string;
      giftType: 'item' | 'coins';
      itemCategory?: ShopCategory;
      itemId?: string;
      coinsAmount?: number;
      message: string;
    }): { ok: boolean; error?: string; toUsername?: string; cleanMessage?: string } => {
      if (!activeAccount) return { ok: false, error: 'Accedi prima di inviare regali.' };
      let outcome: { ok: boolean; error?: string; toUsername?: string; cleanMessage?: string } = {
        ok: true,
      };
      const myId = activeAccount.id;
      const cleanMessage =
        params.message.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 140) ||
        'Un piccolo dono botanico per il tuo giardino!';

      setStore((prev) => {
        const me = prev.accounts[myId];
        if (!me) {
          outcome = { ok: false, error: 'Amico non trovato.' };
          return prev;
        }
        const localTarget = Object.values(prev.accounts).find(
          (a) => !a.isNpc && a.username.toLowerCase() === params.toUsername.toLowerCase()
        );
        const friendMatch = me.friends.find(
          (f) => f.toLowerCase() === params.toUsername.toLowerCase()
        );
        const targetUsername = localTarget?.username || friendMatch;
        if (!targetUsername) {
          outcome = { ok: false, error: 'Amico non trovato.' };
          return prev;
        }

        let nextCoins = me.coins;
        let nextUnlocked = [...me.unlockedKeys];
        let nextEquipped = { ...me.equipped };

        if (params.giftType === 'coins') {
          const amt = Math.floor(params.coinsAmount ?? 0);
          if (amt <= 0 || (!me.isAdmin && me.coins < amt)) {
            outcome = { ok: false, error: 'Semi d’Oro insufficienti per questo regalo.' };
            return prev;
          }
          if (!me.isAdmin) {
            nextCoins -= amt;
          }
        } else {
          if (!params.itemCategory || !params.itemId) {
            outcome = { ok: false, error: 'Seleziona un oggetto valido.' };
            return prev;
          }
          const key = getShopItemKey(params.itemCategory, params.itemId);
          const def = getShopItemByKey(key);
          if (!def || def.price === 0 || !me.unlockedKeys.includes(key)) {
            outcome = { ok: false, error: 'Oggetto non disponibile o non sbloccato.' };
            return prev;
          }
          nextUnlocked = nextUnlocked.filter((k) => k !== key);
          nextEquipped = ensureEquippedUnlocked(nextEquipped, nextUnlocked);
        }

        const gift: GiftRecord = {
          id: makeUid('gift'),
          fromUsername: me.username,
          toUsername: targetUsername,
          giftType: params.giftType,
          itemCategory: params.itemCategory,
          itemId: params.itemId,
          coinsAmount: params.coinsAmount,
          message: cleanMessage,
          createdAt: Date.now(),
          opened: false,
        };

        const nextAccounts = { ...prev.accounts };
        nextAccounts[me.id] = {
          ...me,
          coins: nextCoins,
          unlockedKeys: nextUnlocked,
          equipped: nextEquipped,
          giftHistory: [gift, ...me.giftHistory].slice(0, 30),
          lastSeenAt: Date.now(),
        };

        if (localTarget) {
          nextAccounts[localTarget.id] = {
            ...localTarget,
            pendingGifts: [...localTarget.pendingGifts, gift],
          };
        }

        outcome = { ok: true, toUsername: targetUsername, cleanMessage };
        return { ...prev, accounts: nextAccounts };
      });

      return outcome;
    },
    [activeAccount]
  );

  const receiveRemoteFriendRequest = useCallback(
    (params: {
      fromUsername: string;
      fromAvatarId?: AvatarId;
      fromFrameId?: FrameId;
    }) => {
      mutateActive((acc) => {
        if (acc.friends.some((f) => f.toLowerCase() === params.fromUsername.toLowerCase())) {
          return acc;
        }
        // Se avevamo gia inviato una richiesta a questo giocatore, diventa subito amicizia
        if (
          acc.outgoingRequests.some(
            (u) => u.toLowerCase() === params.fromUsername.toLowerCase()
          )
        ) {
          return {
            ...acc,
            outgoingRequests: acc.outgoingRequests.filter(
              (u) => u.toLowerCase() !== params.fromUsername.toLowerCase()
            ),
            friends: [...acc.friends, params.fromUsername],
          };
        }
        if (
          acc.incomingRequests.some(
            (r) => r.fromUsername.toLowerCase() === params.fromUsername.toLowerCase()
          )
        ) {
          return acc;
        }
        const req: FriendRequestRecord = {
          id: makeUid('freq'),
          fromUsername: params.fromUsername,
          fromAvatarId: params.fromAvatarId ?? 'germoglio',
          fromFrameId: params.fromFrameId ?? 'none',
          createdAt: Date.now(),
        };
        return {
          ...acc,
          incomingRequests: [...acc.incomingRequests, req],
        };
      });
    },
    [mutateActive]
  );

  const receiveRemoteFriendResponse = useCallback(
    (fromUsername: string, accept: boolean) => {
      mutateActive((acc) => {
        const nextOutgoing = acc.outgoingRequests.filter(
          (u) => u.toLowerCase() !== fromUsername.toLowerCase()
        );
        const nextFriends =
          accept && !acc.friends.some((f) => f.toLowerCase() === fromUsername.toLowerCase())
            ? [...acc.friends, fromUsername]
            : acc.friends;
        return {
          ...acc,
          outgoingRequests: nextOutgoing,
          friends: nextFriends,
        };
      });
    },
    [mutateActive]
  );

  const receiveRemoteChatMessage = useCallback(
    (fromUsername: string, text: string, sentAt: number) => {
      mutateActive((acc) => {
        const peerKey =
          acc.friends.find((f) => f.toLowerCase() === fromUsername.toLowerCase()) ||
          fromUsername;
        const msg: ChatMessageRecord = {
          id: makeUid('msg'),
          fromUsername: peerKey,
          toUsername: acc.username,
          text,
          sentAt,
          read: false,
        };
        return {
          ...acc,
          chatsByPeer: {
            ...acc.chatsByPeer,
            [peerKey]: [...(acc.chatsByPeer[peerKey] ?? []), msg],
          },
        };
      });
    },
    [mutateActive]
  );

  const receiveRemoteGift = useCallback(
    (params: {
      fromUsername: string;
      giftType: 'item' | 'coins';
      itemCategory?: ShopCategory;
      itemId?: string;
      coinsAmount?: number;
      message: string;
      createdAt: number;
    }) => {
      mutateActive((acc) => {
        const gift: GiftRecord = {
          id: makeUid('gift'),
          fromUsername: params.fromUsername,
          toUsername: acc.username,
          giftType: params.giftType,
          itemCategory: params.itemCategory,
          itemId: params.itemId,
          coinsAmount: params.coinsAmount,
          message: params.message || 'Un dono botanico per te!',
          createdAt: params.createdAt,
          opened: false,
        };
        return {
          ...acc,
          pendingGifts: [...acc.pendingGifts, gift],
        };
      });
    },
    [mutateActive]
  );

  const claimPendingGift = useCallback((giftId: string) => {
    setStore((prev) => {
      if (!prev.activeAccountId) return prev;
      const me = prev.accounts[prev.activeAccountId];
      if (!me) return prev;
      const gift = me.pendingGifts.find((g) => g.id === giftId);
      if (!gift) return prev;

      let nextCoins = me.coins;
      let nextUnlocked = [...me.unlockedKeys];
      const nextEquipped = { ...me.equipped };

      if (gift.giftType === 'coins') {
        nextCoins += Math.max(0, Math.floor(gift.coinsAmount ?? 0));
      } else if (gift.itemCategory && gift.itemId) {
        const key = getShopItemKey(gift.itemCategory, gift.itemId);
        if (!nextUnlocked.includes(key)) {
          nextUnlocked.push(key);
        } else {
          // Già posseduto -> bonus Semi d'Oro equivalenti
          const def = getShopItemByKey(key);
          nextCoins += Math.max(150, Math.round(((def?.price ?? 400) * 0.6) / 10) * 10);
        }
      }

      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [me.id]: {
            ...me,
            coins: nextCoins,
            unlockedKeys: nextUnlocked,
            equipped: nextEquipped,
            pendingGifts: me.pendingGifts.filter((g) => g.id !== giftId),
            giftHistory: [{ ...gift, opened: true }, ...me.giftHistory].slice(0, 30),
            lastSeenAt: Date.now(),
          },
        },
      };
    });
  }, []);

  const socialUnreadCount = useMemo(() => {
    if (!activeAccount) return 0;
    const reqCount = activeAccount.incomingRequests.length;
    const giftCount = activeAccount.pendingGifts.length;
    const msgCount = Object.values(activeAccount.chatsByPeer).reduce(
      (sum, list) =>
        sum + list.filter((m) => !m.read && m.fromUsername !== activeAccount.username).length,
      0
    );
    return reqCount + giftCount + msgCount;
  }, [activeAccount]);

  const bulboPass: BulboPassProgress = activeAccount?.bulboPass ?? {
    xp: 0,
    unlocked: false,
    claimedLevels: [],
  };

  const passUnclaimedCount = useMemo(() => {
    if (!bulboPass.unlocked) return 0;
    const lvl = getBulboPassLevel(bulboPass.xp);
    let count = 0;
    for (let i = 1; i <= lvl; i++) {
      if (!bulboPass.claimedLevels.includes(i)) count++;
    }
    return count;
  }, [bulboPass]);

  const redeemSecretCode = useCallback(
    (
      rawCode: string
    ): { ok: boolean; code?: 'bulbo' | 'admin67'; error?: string } => {
      const normalized = rawCode.trim().toLowerCase();
      if (!normalized) {
        return { ok: false, error: 'Inserisci un codice segreto.' };
      }

      if (normalized !== 'bulbo' && normalized !== 'admin67') {
        return { ok: false, error: 'Codice non riconosciuto.' };
      }

      let outcome: { ok: boolean; code?: 'bulbo' | 'admin67'; error?: string } = {
        ok: false,
        error: 'Effettua l’accesso prima di riscattare un codice.',
      };

      setStore((prev) => {
        if (!prev.activeAccountId) return prev;
        const curr = prev.accounts[prev.activeAccountId];
        if (!curr) return prev;

        const used = curr.redeemedCodes ?? [];

        if (normalized === 'bulbo') {
          if (used.includes('bulbo')) {
            outcome = {
              ok: false,
              error: 'Hai già utilizzato il codice "bulbo" su questo account.',
            };
            return prev;
          }
          outcome = { ok: true, code: 'bulbo' };
          return {
            ...prev,
            accounts: {
              ...prev.accounts,
              [curr.id]: {
                ...curr,
                coins: curr.isAdmin
                  ? Math.max(curr.coins, ADMIN_COINS_RESERVE)
                  : curr.coins + 3000,
                redeemedCodes: [...used, 'bulbo'],
                lastSeenAt: Date.now(),
              },
            },
          };
        }

        // admin67
        if (curr.isAdmin) {
          outcome = {
            ok: false,
            error: 'Il tuo account è già in modalità Admin.',
          };
          return prev;
        }

        const adminKeys = ADMIN_EXCLUSIVE_ITEMS.map((item) =>
          getShopItemKey(item.category, item.id)
        );
        const nextUnlocked = Array.from(new Set([...curr.unlockedKeys, ...adminKeys]));
        const nextEquipped: PlayerCosmetics = {
          ...curr.equipped,
          frameId: 'corona_admin',
          nameColorId: 'archive_viola',
          avatarId: 'mario_archive',
          tableItemId: 'sigillo_archive',
          cardBackId: 'galassia_admin',
          tableThemeId: 'archive_cosmo',
          titleId: 'admin_archive',
        };

        outcome = { ok: true, code: 'admin67' };
        return {
          ...prev,
          accounts: {
            ...prev.accounts,
            [curr.id]: {
              ...curr,
              isAdmin: true,
              coins: Math.max(curr.coins, ADMIN_COINS_RESERVE),
              unlockedKeys: nextUnlocked,
              equipped: nextEquipped,
              redeemedCodes: Array.from(new Set([...used, 'admin67'])),
              lastSeenAt: Date.now(),
            },
          },
        };
      });

      return outcome;
    },
    []
  );

  return {
    activeAccount,
    isLoggedIn: Boolean(activeAccount),
    isAdmin: Boolean(activeAccount?.isAdmin),
    redeemedCodes: activeAccount?.redeemedCodes ?? [],
    coins: activeAccount?.coins ?? 0,
    bio: activeAccount?.bio ?? '',
    gamesPlayed: activeAccount?.gamesPlayed ?? 0,
    wins: activeAccount?.wins ?? 0,
    losses: activeAccount?.losses ?? 0,
    equipped: activeAccount?.equipped ?? DEFAULT_COSMETICS,
    unlockedKeys: activeAccount?.unlockedKeys ?? DEFAULT_UNLOCKED_KEYS,
    bulboPass,
    passUnclaimedCount,
    friends: activeAccount?.friends ?? [],
    incomingRequests: activeAccount?.incomingRequests ?? [],
    outgoingRequests: activeAccount?.outgoingRequests ?? [],
    chatsByPeer: activeAccount?.chatsByPeer ?? {},
    pendingGifts: activeAccount?.pendingGifts ?? [],
    giftHistory: activeAccount?.giftHistory ?? [],
    socialUnreadCount,
    localAccountSummary,
    setBio,
    renameActiveUsername,
    recordMatchOutcome,
    addCoins,
    isUnlocked,
    isEquipped,
    equipItem,
    buyAndEquip,
    purchaseMysteryCrateSpin,
    purchaseBulboPass,
    claimBulboPassLevel,
    claimAllBulboPassLevels,
    registerAccount,
    loginAccount,
    logoutAccount,
    redeemSecretCode,
    sendFriendRequest,
    respondFriendRequest,
    removeFriend,
    markChatRead,
    sendChatMessage,
    sendGiftToFriend,
    receiveRemoteFriendRequest,
    receiveRemoteFriendResponse,
    receiveRemoteChatMessage,
    receiveRemoteGift,
    claimPendingGift,
  };
}
