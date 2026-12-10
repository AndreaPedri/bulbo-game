export type ShopCategory = 'frame' | 'nameColor' | 'avatar' | 'tableItem';

export type FrameId = 'none' | 'muschio' | 'oro_botanico' | 'serra_antica' | 'giglio_reale';
export type NameColorId = 'avorio' | 'salvia' | 'miele' | 'acqua' | 'tramonto' | 'corolla';
export type AvatarId = 'germoglio' | 'bulbo_oro' | 'mario' | 'dasti' | 'cadei' | 'giglio_puro';
export type TableItemId =
  | 'none'
  | 'coccinella'
  | 'annaffiatoio'
  | 'ranocchio'
  | 'lanterna'
  | 'uccellino'
  | 'farfalla';

export interface PlayerCosmetics {
  frameId: FrameId;
  nameColorId: NameColorId;
  avatarId: AvatarId;
  tableItemId: TableItemId;
}

export const DEFAULT_COSMETICS: PlayerCosmetics = {
  frameId: 'none',
  nameColorId: 'avorio',
  avatarId: 'germoglio',
  tableItemId: 'none',
};

export interface ShopItem {
  id: string;
  category: ShopCategory;
  name: string;
  description: string;
  price: number;
  hex?: string;
}

export const SHOP_FRAMES: Array<ShopItem & { id: FrameId }> = [
  {
    id: 'none',
    category: 'frame',
    name: 'Legno Semplice',
    description: 'Bordo essenziale in legno di noce naturale.',
    price: 0,
  },
  {
    id: 'muschio',
    category: 'frame',
    name: 'Cornice Muschio',
    description: 'Legno vivo con tenere foglioline di serra.',
    price: 250,
  },
  {
    id: 'oro_botanico',
    category: 'frame',
    name: 'Oro Botanico',
    description: 'Filo dorato satinato con riflesso caldo.',
    price: 550,
  },
  {
    id: 'serra_antica',
    category: 'frame',
    name: 'Serra Antica',
    description: 'Bronzo inciso con piccoli boccioli agli angoli.',
    price: 900,
  },
  {
    id: 'giglio_reale',
    category: 'frame',
    name: 'Corona del Giglio',
    description: 'Cornice luminosa con petali bianchi e oro.',
    price: 1400,
  },
];

export const SHOP_NAME_COLORS: Array<ShopItem & { id: NameColorId; hex: string }> = [
  {
    id: 'avorio',
    category: 'nameColor',
    name: 'Avorio Pergamena',
    description: 'Tono caldo classico del Gioco dei Bulbi.',
    price: 0,
    hex: '#f7dca1',
  },
  {
    id: 'salvia',
    category: 'nameColor',
    name: 'Verde Salvia',
    description: 'Fresco verde foglia ad alta leggibilità.',
    price: 200,
    hex: '#9ee09f',
  },
  {
    id: 'miele',
    category: 'nameColor',
    name: 'Miele Dorato',
    description: 'Ambra solare intensa per il tuo nome.',
    price: 380,
    hex: '#ffd257',
  },
  {
    id: 'acqua',
    category: 'nameColor',
    name: 'Acqua Chiara',
    description: 'Azzurro cristallino ispirato alla rugiada.',
    price: 550,
    hex: '#8ce8df',
  },
  {
    id: 'tramonto',
    category: 'nameColor',
    name: 'Terracotta Calda',
    description: 'Tonalità calda di vasi in argilla al tramonto.',
    price: 850,
    hex: '#f5a57d',
  },
  {
    id: 'corolla',
    category: 'nameColor',
    name: 'Bianco Giglio',
    description: 'Bianco perla luminoso con lieve aura dorata.',
    price: 1200,
    hex: '#fff9de',
  },
];

export const SHOP_AVATARS: Array<ShopItem & { id: AvatarId }> = [
  {
    id: 'germoglio',
    category: 'avatar',
    name: 'Germoglio Vivo',
    description: 'Emblema semplice dei nuovi giardinieri.',
    price: 0,
  },
  {
    id: 'bulbo_oro',
    category: 'avatar',
    name: 'Bulbo Luminoso',
    description: 'Il seme dorato da cui nasce ogni fioritura.',
    price: 300,
  },
  {
    id: 'mario',
    category: 'avatar',
    name: 'Mario',
    description: 'Ritratto del giovane custode dei bulbi.',
    price: 650,
  },
  {
    id: 'dasti',
    category: 'avatar',
    name: 'Dasti',
    description: 'Ritratto del maestro della sintonia botanica.',
    price: 800,
  },
  {
    id: 'cadei',
    category: 'avatar',
    name: 'Cadei',
    description: 'Ritratto imprevedibile di Francy tra le serre.',
    price: 950,
  },
  {
    id: 'giglio_puro',
    category: 'avatar',
    name: 'Giglio in Fiore',
    description: 'Il fiore perfetto simbolo di piena sintonia.',
    price: 1350,
  },
];

export const SHOP_TABLE_ITEMS: Array<ShopItem & { id: TableItemId }> = [
  {
    id: 'none',
    category: 'tableItem',
    name: 'Nessun Oggetto',
    description: 'Tavolo essenziale senza compagni o decorazioni.',
    price: 0,
  },
  {
    id: 'coccinella',
    category: 'tableItem',
    name: 'Coccinella Portafortuna',
    description: 'Si posa vicino al tuo giardino e saluta al tocco.',
    price: 450,
  },
  {
    id: 'annaffiatoio',
    category: 'tableItem',
    name: 'Annaffiatoio in Rame',
    description: 'Piccolo annaffiatoio lucido con goccia d’acqua.',
    price: 650,
  },
  {
    id: 'ranocchio',
    category: 'tableItem',
    name: 'Ranocchietto della Serra',
    description: 'Siede su una foglia accanto ai tuoi bulbi.',
    price: 850,
  },
  {
    id: 'lanterna',
    category: 'tableItem',
    name: 'Lanterna Botanica',
    description: 'Diffonde una fiammella calda sul bordo del tavolo.',
    price: 1050,
  },
  {
    id: 'uccellino',
    category: 'tableItem',
    name: 'Pettirosso Curioso',
    description: 'Osserva le tue piante e cinguetta se lo accarezzi.',
    price: 1250,
  },
  {
    id: 'farfalla',
    category: 'tableItem',
    name: 'Farfalla Dorata',
    description: 'Sbatte dolcemente le ali sopra il tuo tappetino.',
    price: 1600,
  },
];

export const ALL_SHOP_ITEMS: ShopItem[] = [
  ...SHOP_FRAMES,
  ...SHOP_NAME_COLORS,
  ...SHOP_AVATARS,
  ...SHOP_TABLE_ITEMS,
];

export function getShopItemKey(category: ShopCategory, id: string): string {
  return `${category}:${id}`;
}

export function getNameColorHex(id: NameColorId): string {
  return SHOP_NAME_COLORS.find((c) => c.id === id)?.hex ?? '#f7dca1';
}

export const BIO_MAX_LENGTH = 72;

export const BIO_PRESETS: string[] = [
  'Coltivatore di Gigli dorati',
  'Maestro del Piano Dastyano',
  'Radici salde, fioritura sicura',
  'Pronto alle sorprese di Cadei',
];

export function sanitizeBio(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, BIO_MAX_LENGTH);
}

export function getTableItemName(id: TableItemId): string {
  return SHOP_TABLE_ITEMS.find((t) => t.id === id)?.name ?? '';
}

export function sanitizeCosmetics(raw: unknown): PlayerCosmetics {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_COSMETICS };
  }
  const obj = raw as Record<string, unknown>;
  const frameId = SHOP_FRAMES.some((f) => f.id === obj.frameId)
    ? (obj.frameId as FrameId)
    : DEFAULT_COSMETICS.frameId;
  const nameColorId = SHOP_NAME_COLORS.some((c) => c.id === obj.nameColorId)
    ? (obj.nameColorId as NameColorId)
    : DEFAULT_COSMETICS.nameColorId;
  const avatarId = SHOP_AVATARS.some((a) => a.id === obj.avatarId)
    ? (obj.avatarId as AvatarId)
    : DEFAULT_COSMETICS.avatarId;
  const tableItemId = SHOP_TABLE_ITEMS.some((t) => t.id === obj.tableItemId)
    ? (obj.tableItemId as TableItemId)
    : DEFAULT_COSMETICS.tableItemId;

  return { frameId, nameColorId, avatarId, tableItemId };
}

export type ActionCoinVariant = 'default' | 'strong' | 'draw' | 'simple';

export function getActionCoinReward(
  cardId: 'bulbo' | 'radice' | 'germoglio' | 'giglio' | 'schiuma' | 'membrana' | 'piano_dastyano' | 'mario' | 'dasti' | 'cadei' | 'mario_dasti' | 'cadei_dasti' | 'placca' | 'bilancia',
  variant: ActionCoinVariant = 'default'
): number {
  switch (cardId) {
    case 'bulbo':
      return 15;
    case 'radice':
      return 25;
    case 'membrana':
      return 25;
    case 'germoglio':
      return 35;
    case 'dasti':
      return 35;
    case 'piano_dastyano':
      return 45;
    case 'placca':
      return 45;
    case 'cadei_dasti':
      return 55;
    case 'mario_dasti':
      return 75;
    case 'giglio':
      return 90;
    case 'schiuma':
      if (variant === 'draw') return 25;
      return 45;
    case 'mario':
      if (variant === 'simple') return 20;
      return 45;
    case 'cadei':
      if (variant === 'simple') return 25;
      return 60;
    case 'bilancia':
      if (variant === 'strong') return 50;
      return 35;
  }
}

export interface MatchCoinRewardBreakdown {
  base: number;
  pointsBonus: number;
  liliesBonus: number;
  total: number;
}

export function calculateMatchCoinsReward(
  winner: 'player' | 'ai' | 'draw',
  playerPoints: number,
  lilyCount: number
): MatchCoinRewardBreakdown {
  const safePts = Math.max(0, playerPoints);
  const safeLilies = Math.max(0, lilyCount);

  if (winner === 'player') {
    const base = 220;
    const pointsBonus = safePts * 10;
    const liliesBonus = safeLilies * 55;
    return {
      base,
      pointsBonus,
      liliesBonus,
      total: base + pointsBonus + liliesBonus,
    };
  }

  if (winner === 'draw') {
    const base = 160;
    const pointsBonus = safePts * 8;
    const liliesBonus = safeLilies * 40;
    return {
      base,
      pointsBonus,
      liliesBonus,
      total: base + pointsBonus + liliesBonus,
    };
  }

  const base = 100;
  const pointsBonus = safePts * 8;
  const liliesBonus = safeLilies * 35;
  return {
    base,
    pointsBonus,
    liliesBonus,
    total: base + pointsBonus + liliesBonus,
  };
}
