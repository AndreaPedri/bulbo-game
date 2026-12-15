export type ShopCategory =
  | 'frame'
  | 'nameColor'
  | 'avatar'
  | 'tableItem'
  | 'cardBack'
  | 'tableTheme'
  | 'title';

export type ItemRarity = 'Comune' | 'Raro' | 'Epico' | 'Leggendario';

export type FrameId =
  | 'none'
  | 'muschio'
  | 'oro_botanico'
  | 'serra_antica'
  | 'giglio_reale'
  | 'corona_ambra'
  | 'corolla_pass'
  | 'aura_imperiale'
  | 'corona_admin';

export type NameColorId =
  | 'avorio'
  | 'salvia'
  | 'miele'
  | 'acqua'
  | 'tramonto'
  | 'corolla'
  | 'oro_solare'
  | 'smeraldo_pass'
  | 'oro_imperiale'
  | 'archive_viola';

export type AvatarId =
  | 'germoglio'
  | 'bulbo_oro'
  | 'mario'
  | 'dasti'
  | 'cadei'
  | 'giglio_puro'
  | 'spirito_giglio'
  | 'maestro_bulbo'
  | 'imperatore_gigli'
  | 'mario_archive';

export type TableItemId =
  | 'none'
  | 'coccinella'
  | 'annaffiatoio'
  | 'ranocchio'
  | 'lanterna'
  | 'uccellino'
  | 'farfalla'
  | 'bonsai_oro'
  | 'fenice_botanica'
  | 'sigillo_archive';

export type CardBackId =
  | 'classico'
  | 'pergamena_sigillo'
  | 'corteccia_noce'
  | 'oro_dastyano'
  | 'stellato_serra'
  | 'corona_leggendaria'
  | 'verde_imperiale'
  | 'stella_eterna'
  | 'galassia_admin';

export type TableThemeId =
  | 'muschio_classico'
  | 'noce_caldo'
  | 'stagno_giada'
  | 'serra_notturna'
  | 'palazzo_oro'
  | 'serra_imperiale'
  | 'giardino_dorato'
  | 'archive_cosmo';

export type ProfileTitleId =
  | 'apprendista'
  | 'custode_radici'
  | 'alchimista_schiuma'
  | 'architetto_dasti'
  | 'signore_gigli'
  | 'custode_solstizio'
  | 'leggenda_sintonia'
  | 'custode_pass'
  | 'sovrano_serra'
  | 'admin_archive';

export interface PlayerCosmetics {
  frameId: FrameId;
  nameColorId: NameColorId;
  avatarId: AvatarId;
  tableItemId: TableItemId;
  cardBackId: CardBackId;
  tableThemeId: TableThemeId;
  titleId: ProfileTitleId;
}

export const DEFAULT_COSMETICS: PlayerCosmetics = {
  frameId: 'none',
  nameColorId: 'avorio',
  avatarId: 'germoglio',
  tableItemId: 'none',
  cardBackId: 'classico',
  tableThemeId: 'muschio_classico',
  titleId: 'apprendista',
};

export interface ShopItem {
  id: string;
  category: ShopCategory;
  name: string;
  description: string;
  price: number;
  rarity: ItemRarity;
  hex?: string;
  dailyPool?: boolean;
  crateOnly?: boolean;
  passOnly?: boolean;
  adminOnly?: boolean;
}

export const SHOP_FRAMES: Array<ShopItem & { id: FrameId }> = [
  {
    id: 'none',
    category: 'frame',
    name: 'Legno Semplice',
    description: 'Bordo essenziale in legno di noce naturale.',
    price: 0,
    rarity: 'Comune',
  },
  {
    id: 'muschio',
    category: 'frame',
    name: 'Cornice Muschio',
    description: 'Legno vivo con tenere foglioline di serra.',
    price: 250,
    rarity: 'Comune',
    dailyPool: true,
  },
  {
    id: 'oro_botanico',
    category: 'frame',
    name: 'Oro Botanico',
    description: 'Filo dorato satinato con riflesso caldo.',
    price: 550,
    rarity: 'Raro',
    dailyPool: true,
  },
  {
    id: 'serra_antica',
    category: 'frame',
    name: 'Serra Antica',
    description: 'Bronzo inciso con piccoli boccioli agli angoli.',
    price: 900,
    rarity: 'Epico',
    dailyPool: true,
  },
  {
    id: 'giglio_reale',
    category: 'frame',
    name: 'Corona del Giglio',
    description: 'Cornice luminosa con petali bianchi e oro.',
    price: 1400,
    rarity: 'Leggendario',
    dailyPool: true,
  },
  {
    id: 'corona_ambra',
    category: 'frame',
    name: 'Ambra del Solstizio',
    description: 'Cornice solare incisa trovabile nelle casse o offerte.',
    price: 1650,
    rarity: 'Leggendario',
    dailyPool: true,
    crateOnly: true,
  },
  {
    id: 'corolla_pass',
    category: 'frame',
    name: 'Corona del Pass',
    description: 'Cornice smeraldo e oro esclusiva del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'aura_imperiale',
    category: 'frame',
    name: 'Aura Imperiale',
    description: 'Doppio anello radioso smeraldo e oro del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'corona_admin',
    category: 'frame',
    name: 'Sigillo Archive',
    description: 'Cornice cremisi, viola e oro esclusiva degli Admin.',
    price: 0,
    rarity: 'Leggendario',
    adminOnly: true,
  },
];

export const SHOP_NAME_COLORS: Array<ShopItem & { id: NameColorId; hex: string }> = [
  {
    id: 'avorio',
    category: 'nameColor',
    name: 'Avorio Pergamena',
    description: 'Tono caldo classico del Gioco dei Bulbi.',
    price: 0,
    rarity: 'Comune',
    hex: '#f7dca1',
  },
  {
    id: 'salvia',
    category: 'nameColor',
    name: 'Verde Salvia',
    description: 'Fresco verde foglia ad alta leggibilità.',
    price: 200,
    rarity: 'Comune',
    hex: '#9ee09f',
    dailyPool: true,
  },
  {
    id: 'miele',
    category: 'nameColor',
    name: 'Miele Dorato',
    description: 'Ambra solare intensa per il tuo nome.',
    price: 380,
    rarity: 'Raro',
    hex: '#ffd257',
    dailyPool: true,
  },
  {
    id: 'acqua',
    category: 'nameColor',
    name: 'Acqua Chiara',
    description: 'Azzurro cristallino ispirato alla rugiada.',
    price: 550,
    rarity: 'Raro',
    hex: '#8ce8df',
    dailyPool: true,
  },
  {
    id: 'tramonto',
    category: 'nameColor',
    name: 'Terracotta Calda',
    description: 'Tonalità calda di vasi in argilla al tramonto.',
    price: 850,
    rarity: 'Epico',
    hex: '#f5a57d',
    dailyPool: true,
  },
  {
    id: 'corolla',
    category: 'nameColor',
    name: 'Bianco Giglio',
    description: 'Bianco perla luminoso con lieve aura dorata.',
    price: 1200,
    rarity: 'Leggendario',
    hex: '#fff9de',
    dailyPool: true,
  },
  {
    id: 'oro_solare',
    category: 'nameColor',
    name: 'Oro Antico',
    description: 'Bagliore puro delle feste dastyane.',
    price: 1500,
    rarity: 'Leggendario',
    hex: '#ffe473',
    dailyPool: true,
    crateOnly: true,
  },
  {
    id: 'smeraldo_pass',
    category: 'nameColor',
    name: 'Smeraldo Pass',
    description: 'Verde gemma brillante esclusivo del Bulbo Pass.',
    price: 0,
    rarity: 'Epico',
    hex: '#6ef29e',
    passOnly: true,
  },
  {
    id: 'oro_imperiale',
    category: 'nameColor',
    name: 'Oro Imperiale',
    description: 'Scintilla aurea regale dei livelli avanzati del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    hex: '#ffe97d',
    passOnly: true,
  },
  {
    id: 'archive_viola',
    category: 'nameColor',
    name: 'Luce Archive',
    description: 'Bagliore viola-cremisi esclusivo dell’account Admin.',
    price: 0,
    rarity: 'Leggendario',
    hex: '#e7a6ff',
    adminOnly: true,
  },
];

export const SHOP_AVATARS: Array<ShopItem & { id: AvatarId }> = [
  {
    id: 'germoglio',
    category: 'avatar',
    name: 'Germoglio Vivo',
    description: 'Emblema semplice dei nuovi giardinieri.',
    price: 0,
    rarity: 'Comune',
  },
  {
    id: 'bulbo_oro',
    category: 'avatar',
    name: 'Bulbo Luminoso',
    description: 'Il seme dorato da cui nasce ogni fioritura.',
    price: 300,
    rarity: 'Comune',
    dailyPool: true,
  },
  {
    id: 'mario',
    category: 'avatar',
    name: 'Mario',
    description: 'Ritratto del giovane custode dei bulbi.',
    price: 650,
    rarity: 'Raro',
    dailyPool: true,
  },
  {
    id: 'dasti',
    category: 'avatar',
    name: 'Dasti',
    description: 'Ritratto del maestro della sintonia botanica.',
    price: 800,
    rarity: 'Raro',
    dailyPool: true,
  },
  {
    id: 'cadei',
    category: 'avatar',
    name: 'Cadei',
    description: 'Ritratto imprevedibile di Francy tra le serre.',
    price: 950,
    rarity: 'Epico',
    dailyPool: true,
  },
  {
    id: 'giglio_puro',
    category: 'avatar',
    name: 'Giglio in Fiore',
    description: 'Il fiore perfetto simbolo di piena sintonia.',
    price: 1350,
    rarity: 'Leggendario',
    dailyPool: true,
  },
  {
    id: 'spirito_giglio',
    category: 'avatar',
    name: 'Spirito della Serra',
    description: 'Emblema esclusivo custodito negli scrigni antichi.',
    price: 1700,
    rarity: 'Leggendario',
    dailyPool: true,
    crateOnly: true,
  },
  {
    id: 'maestro_bulbo',
    category: 'avatar',
    name: 'Maestro del Pass',
    description: 'Ritratto incoronato riservato al Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'imperatore_gigli',
    category: 'avatar',
    name: 'Imperatore dei Gigli',
    description: 'Emblema supremo del livello 30 del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'mario_archive',
    category: 'avatar',
    name: 'Mario Archive',
    description: 'Forma risvegliata esclusiva dell’account Admin.',
    price: 0,
    rarity: 'Leggendario',
    adminOnly: true,
  },
];

export const SHOP_TABLE_ITEMS: Array<ShopItem & { id: TableItemId }> = [
  {
    id: 'none',
    category: 'tableItem',
    name: 'Nessun Oggetto',
    description: 'Tavolo essenziale senza compagni o decorazioni.',
    price: 0,
    rarity: 'Comune',
  },
  {
    id: 'coccinella',
    category: 'tableItem',
    name: 'Coccinella Portafortuna',
    description: 'Si posa vicino al tuo giardino e saluta al tocco.',
    price: 450,
    rarity: 'Comune',
    dailyPool: true,
  },
  {
    id: 'annaffiatoio',
    category: 'tableItem',
    name: 'Annaffiatoio in Rame',
    description: 'Piccolo annaffiatoio lucido con goccia d’acqua.',
    price: 650,
    rarity: 'Raro',
    dailyPool: true,
  },
  {
    id: 'ranocchio',
    category: 'tableItem',
    name: 'Ranocchietto della Serra',
    description: 'Siede su una foglia accanto ai tuoi bulbi.',
    price: 850,
    rarity: 'Raro',
    dailyPool: true,
  },
  {
    id: 'lanterna',
    category: 'tableItem',
    name: 'Lanterna Botanica',
    description: 'Diffonde una fiammella calda sul bordo del tavolo.',
    price: 1050,
    rarity: 'Epico',
    dailyPool: true,
  },
  {
    id: 'uccellino',
    category: 'tableItem',
    name: 'Pettirosso Curioso',
    description: 'Osserva le tue piante e cinguetta se lo accarezzi.',
    price: 1250,
    rarity: 'Epico',
    dailyPool: true,
  },
  {
    id: 'farfalla',
    category: 'tableItem',
    name: 'Farfalla Dorata',
    description: 'Sbatte dolcemente le ali sopra il tuo tappetino.',
    price: 1600,
    rarity: 'Leggendario',
    dailyPool: true,
  },
  {
    id: 'bonsai_oro',
    category: 'tableItem',
    name: 'Bonsai d’Oro',
    description: 'Alberello incantato esclusivo del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'fenice_botanica',
    category: 'tableItem',
    name: 'Colibrì Dorato',
    description: 'Spirito alato smeraldo e oro del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'sigillo_archive',
    category: 'tableItem',
    name: 'Cristallo Archive',
    description: 'Reliquia cosmica fluttuante esclusiva Admin.',
    price: 0,
    rarity: 'Leggendario',
    adminOnly: true,
  },
];

export const SHOP_CARD_BACKS: Array<ShopItem & { id: CardBackId }> = [
  {
    id: 'classico',
    category: 'cardBack',
    name: 'Muschio Classico',
    description: 'Il dorso tradizionale in verde bosco e filigrana oro.',
    price: 0,
    rarity: 'Comune',
  },
  {
    id: 'pergamena_sigillo',
    category: 'cardBack',
    name: 'Sigillo Pergamena',
    description: 'Carta antica con timbro botanico in ceralacca.',
    price: 320,
    rarity: 'Comune',
    dailyPool: true,
  },
  {
    id: 'corteccia_noce',
    category: 'cardBack',
    name: 'Corteccia Intagliata',
    description: 'Venature scure di legno di noce con foglie d’ambra.',
    price: 540,
    rarity: 'Raro',
    dailyPool: true,
  },
  {
    id: 'oro_dastyano',
    category: 'cardBack',
    name: 'Fioritura d’Oro',
    description: 'Tessitura regale ispirata al Piano Dastyano.',
    price: 880,
    rarity: 'Epico',
    dailyPool: true,
  },
  {
    id: 'stellato_serra',
    category: 'cardBack',
    name: 'Notte in Serra',
    description: 'Blu botanico notturno con costellazione di Gigli.',
    price: 1200,
    rarity: 'Epico',
    dailyPool: true,
  },
  {
    id: 'corona_leggendaria',
    category: 'cardBack',
    name: 'Corona Solare',
    description: 'Dorso leggendario con riflessi d’oro battuto.',
    price: 1750,
    rarity: 'Leggendario',
    dailyPool: true,
    crateOnly: true,
  },
  {
    id: 'verde_imperiale',
    category: 'cardBack',
    name: 'Smeraldo Imperiale',
    description: 'Dorso regale con bordi smeraldo esclusivo del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'stella_eterna',
    category: 'cardBack',
    name: 'Stella Eterna',
    description: 'Dorso d’ossidiana e foglia d’oro del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'galassia_admin',
    category: 'cardBack',
    name: 'Galassia Archive',
    description: 'Dorso cosmico viola e oro esclusivo Admin.',
    price: 0,
    rarity: 'Leggendario',
    adminOnly: true,
  },
];

export const SHOP_TABLE_THEMES: Array<ShopItem & { id: TableThemeId }> = [
  {
    id: 'muschio_classico',
    category: 'tableTheme',
    name: 'Serra Muschio',
    description: 'Tappetino classico in feltro verde muschio.',
    price: 0,
    rarity: 'Comune',
  },
  {
    id: 'noce_caldo',
    category: 'tableTheme',
    name: 'Tavolo Noce Antico',
    description: 'Legno caldo da laboratorio botanico.',
    price: 420,
    rarity: 'Comune',
    dailyPool: true,
  },
  {
    id: 'stagno_giada',
    category: 'tableTheme',
    name: 'Pietra e Giada',
    description: 'Superficie minerale fresca con venature d’acqua.',
    price: 680,
    rarity: 'Raro',
    dailyPool: true,
  },
  {
    id: 'serra_notturna',
    category: 'tableTheme',
    name: 'Vetro Lunare',
    description: 'Atmosfera serale blu-bosco sotto la luna piena.',
    price: 980,
    rarity: 'Epico',
    dailyPool: true,
  },
  {
    id: 'palazzo_oro',
    category: 'tableTheme',
    name: 'Velluto Dastyano',
    description: 'Tappetino solenne bordato in ottone antico.',
    price: 1550,
    rarity: 'Leggendario',
    dailyPool: true,
    crateOnly: true,
  },
  {
    id: 'serra_imperiale',
    category: 'tableTheme',
    name: 'Serra Imperiale',
    description: 'Tappetino smeraldo profondo con riflessi d’oro del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'giardino_dorato',
    category: 'tableTheme',
    name: 'Giardino Dorato',
    description: 'Santuario botanico notturno e oro del livello 27 del Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'archive_cosmo',
    category: 'tableTheme',
    name: 'Nebulosa Archive',
    description: 'Tavolo cosmico cremisi-viola esclusivo Admin.',
    price: 0,
    rarity: 'Leggendario',
    adminOnly: true,
  },
];

export const SHOP_TITLES: Array<ShopItem & { id: ProfileTitleId }> = [
  {
    id: 'apprendista',
    category: 'title',
    name: 'Apprendista dei Bulbi',
    description: 'Primo grado della gilda della serra.',
    price: 0,
    rarity: 'Comune',
  },
  {
    id: 'custode_radici',
    category: 'title',
    name: 'Custode delle Radici',
    description: 'Per chi protegge ogni germoglio con pazienza.',
    price: 260,
    rarity: 'Comune',
    dailyPool: true,
  },
  {
    id: 'alchimista_schiuma',
    category: 'title',
    name: 'Alchimista della Schiuma',
    description: 'Esperto di elisir purificanti e colpi di scena.',
    price: 440,
    rarity: 'Raro',
    dailyPool: true,
  },
  {
    id: 'architetto_dasti',
    category: 'title',
    name: 'Stratega Dastyano',
    description: 'Padrone dei piani botanici e dei grandi turni.',
    price: 720,
    rarity: 'Raro',
    dailyPool: true,
  },
  {
    id: 'signore_gigli',
    category: 'title',
    name: 'Signore dei Gigli',
    description: 'Titolo riservato ai maestri della fioritura.',
    price: 1120,
    rarity: 'Epico',
    dailyPool: true,
  },
  {
    id: 'custode_solstizio',
    category: 'title',
    name: 'Custode del Solstizio',
    description: 'Titolo esclusivo in rotazione o cassa rara.',
    price: 1450,
    rarity: 'Leggendario',
    dailyPool: true,
    crateOnly: true,
  },
  {
    id: 'leggenda_sintonia',
    category: 'title',
    name: 'Leggenda di Sintonia',
    description: 'Il titolo più raro degli Scrigni Antichi.',
    price: 1850,
    rarity: 'Leggendario',
    dailyPool: true,
    crateOnly: true,
  },
  {
    id: 'custode_pass',
    category: 'title',
    name: 'Custode del Pass',
    description: 'Titolo esclusivo per i possessori del Bulbo Pass.',
    price: 0,
    rarity: 'Epico',
    passOnly: true,
  },
  {
    id: 'sovrano_serra',
    category: 'title',
    name: 'Sovrano della Serra',
    description: 'Titolo supremo riservato ai veterani del Bulbo Pass.',
    price: 0,
    rarity: 'Leggendario',
    passOnly: true,
  },
  {
    id: 'admin_archive',
    category: 'title',
    name: 'Admin · Archive',
    description: 'Sigillo supremo esclusivo dell’account Admin.',
    price: 0,
    rarity: 'Leggendario',
    adminOnly: true,
  },
];

export const ALL_SHOP_ITEMS: ShopItem[] = [
  ...SHOP_FRAMES,
  ...SHOP_NAME_COLORS,
  ...SHOP_AVATARS,
  ...SHOP_TABLE_ITEMS,
  ...SHOP_CARD_BACKS,
  ...SHOP_TABLE_THEMES,
  ...SHOP_TITLES,
];

export const BASE_CATALOG_ITEMS: ShopItem[] = ALL_SHOP_ITEMS.filter(
  (item) => !item.crateOnly && !item.passOnly && !item.adminOnly
);

export const ADMIN_EXCLUSIVE_ITEMS: ShopItem[] = ALL_SHOP_ITEMS.filter(
  (item) => Boolean(item.adminOnly)
);

export function formatCoins(coins: number, isAdmin?: boolean): string {
  return isAdmin ? '∞' : String(coins);
}

export function getShopItemByKey(key: string): ShopItem | undefined {
  const [category, id] = key.split(':');
  return ALL_SHOP_ITEMS.find((i) => i.category === category && i.id === id);
}

export function getShopItemKey(category: ShopCategory, id: string): string {
  return `${category}:${id}`;
}

export function getNameColorHex(id: NameColorId): string {
  return SHOP_NAME_COLORS.find((c) => c.id === id)?.hex ?? '#f7dca1';
}

export function getTitleLabel(id: ProfileTitleId): string {
  return SHOP_TITLES.find((t) => t.id === id)?.name ?? 'Apprendista dei Bulbi';
}

export function getTableItemName(id: TableItemId): string {
  return SHOP_TABLE_ITEMS.find((t) => t.id === id)?.name ?? '';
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
  const cardBackId = SHOP_CARD_BACKS.some((b) => b.id === obj.cardBackId)
    ? (obj.cardBackId as CardBackId)
    : DEFAULT_COSMETICS.cardBackId;
  const tableThemeId = SHOP_TABLE_THEMES.some((t) => t.id === obj.tableThemeId)
    ? (obj.tableThemeId as TableThemeId)
    : DEFAULT_COSMETICS.tableThemeId;
  const titleId = SHOP_TITLES.some((t) => t.id === obj.titleId)
    ? (obj.titleId as ProfileTitleId)
    : DEFAULT_COSMETICS.titleId;

  return {
    frameId,
    nameColorId,
    avatarId,
    tableItemId,
    cardBackId,
    tableThemeId,
    titleId,
  };
}

// ============================================================
// OFFERTE GIORNALIERE (ROTAZIONE 24H CON SEED DATA DI SISTEMA)
// ============================================================

export interface DailyOfferItem {
  item: ShopItem;
  discountedPrice: number;
  discountPercent: number;
  isDailyExclusive: boolean;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMsUntilNextDay(now = new Date()): number {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, tomorrow.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getDailyShopOffers(now = new Date()): {
  dateKey: string;
  offers: DailyOfferItem[];
} {
  const dateKey = getDailyDateKey(now);
  const exclusivePool = ALL_SHOP_ITEMS.filter(
    (i) => i.crateOnly && !i.passOnly && !i.adminOnly
  );
  const regularPool = ALL_SHOP_ITEMS.filter(
    (i) => i.dailyPool && !i.crateOnly && !i.passOnly && !i.adminOnly && i.price > 0
  );

  const seed = hashSeed(`bulbi_daily_${dateKey}`);
  const pick1 = exclusivePool[seed % exclusivePool.length];
  const idx2 = (seed >> 3) % regularPool.length;
  let idx3 = (seed >> 7) % regularPool.length;
  if (idx3 === idx2) {
    idx3 = (idx2 + 1) % regularPool.length;
  }

  const pick2 = regularPool[idx2];
  const pick3 = regularPool[idx3];

  return {
    dateKey,
    offers: [
      {
        item: pick1,
        discountedPrice: Math.round((pick1.price * 0.85) / 10) * 10,
        discountPercent: 15,
        isDailyExclusive: true,
      },
      {
        item: pick2,
        discountedPrice: Math.round((pick2.price * 0.75) / 10) * 10,
        discountPercent: 25,
        isDailyExclusive: false,
      },
      {
        item: pick3,
        discountedPrice: Math.round((pick3.price * 0.8) / 10) * 10,
        discountPercent: 20,
        isDailyExclusive: false,
      },
    ],
  };
}

// ============================================================
// CASSE BOTANICHE & RUOTA DELLA FORTUNA
// ============================================================

export type CrateId = 'cassa_germoglio' | 'scrigno_dastyano';

export interface WheelSlice {
  id: string;
  label: string;
  rarity: ItemRarity;
  weight: number;
  color: string;
  rewardType: 'coins' | 'item';
  coinsAmount?: number;
  itemCategory?: ShopCategory;
  itemId?: string;
}

export interface MysteryCrateDefinition {
  id: CrateId;
  name: string;
  subtitle: string;
  price: number;
  accentHex: string;
  slices: WheelSlice[];
}

export interface RarityWheelStyle {
  fill: string;
  text: string;
  glow: string;
  border: string;
  badgeBg: string;
  badgeText: string;
}

export const RARITY_WHEEL_STYLES: Record<ItemRarity, RarityWheelStyle> = {
  Comune: {
    fill: '#3a6643',
    text: '#f2f7ef',
    glow: '#7ec462',
    border: '#9fd18b',
    badgeBg: '#2c4e34',
    badgeText: '#dff7dc',
  },
  Raro: {
    fill: '#235b91',
    text: '#ebf6ff',
    glow: '#58b4ff',
    border: '#7cc6ff',
    badgeBg: '#1f4f80',
    badgeText: '#dcf0ff',
  },
  Epico: {
    fill: '#6a368c',
    text: '#f7ecff',
    glow: '#cc7dff',
    border: '#dc9eff',
    badgeBg: '#5a2b78',
    badgeText: '#f3dfff',
  },
  Leggendario: {
    fill: '#c98618',
    text: '#fffbe6',
    glow: '#ffd859',
    border: '#ffe480',
    badgeBg: '#ffd257',
    badgeText: '#241606',
  },
};

export function getSliceProbabilityPercent(slices: WheelSlice[], slice: WheelSlice): number {
  const totalWeight = slices.reduce((sum, s) => sum + s.weight, 0);
  if (totalWeight <= 0) return 0;
  return (slice.weight / totalWeight) * 100;
}

export function formatProbabilityPercent(percent: number): string {
  const rounded = Math.round(percent * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${String(rounded).replace('.', ',')}%`;
}

export const MYSTERY_CRATES: MysteryCrateDefinition[] = [
  {
    id: 'cassa_germoglio',
    name: 'Cassa del Germoglio',
    subtitle: 'Ruota della fortuna botanica',
    price: 650,
    accentHex: '#7ec462',
    slices: [
      {
        id: 'cg_coins_300',
        label: '300 Semi',
        rarity: 'Comune',
        weight: 26,
        color: RARITY_WHEEL_STYLES.Comune.fill,
        rewardType: 'coins',
        coinsAmount: 300,
      },
      {
        id: 'cg_back_pergamena',
        label: 'Sigillo Pergamena',
        rarity: 'Comune',
        weight: 18,
        color: RARITY_WHEEL_STYLES.Comune.fill,
        rewardType: 'item',
        itemCategory: 'cardBack',
        itemId: 'pergamena_sigillo',
      },
      {
        id: 'cg_coins_550',
        label: '550 Semi',
        rarity: 'Raro',
        weight: 18,
        color: RARITY_WHEEL_STYLES.Raro.fill,
        rewardType: 'coins',
        coinsAmount: 550,
      },
      {
        id: 'cg_frame_oro',
        label: 'Oro Botanico',
        rarity: 'Raro',
        weight: 13,
        color: RARITY_WHEEL_STYLES.Raro.fill,
        rewardType: 'item',
        itemCategory: 'frame',
        itemId: 'oro_botanico',
      },
      {
        id: 'cg_table_noce',
        label: 'Tavolo Noce',
        rarity: 'Raro',
        weight: 10,
        color: RARITY_WHEEL_STYLES.Raro.fill,
        rewardType: 'item',
        itemCategory: 'tableTheme',
        itemId: 'noce_caldo',
      },
      {
        id: 'cg_coins_950',
        label: '950 Semi',
        rarity: 'Epico',
        weight: 8,
        color: RARITY_WHEEL_STYLES.Epico.fill,
        rewardType: 'coins',
        coinsAmount: 950,
      },
      {
        id: 'cg_title_solstizio',
        label: 'Custode Solstizio',
        rarity: 'Leggendario',
        weight: 4,
        color: RARITY_WHEEL_STYLES.Leggendario.fill,
        rewardType: 'item',
        itemCategory: 'title',
        itemId: 'custode_solstizio',
      },
      {
        id: 'cg_frame_ambra',
        label: 'Ambra Solstizio',
        rarity: 'Leggendario',
        weight: 3,
        color: RARITY_WHEEL_STYLES.Leggendario.fill,
        rewardType: 'item',
        itemCategory: 'frame',
        itemId: 'corona_ambra',
      },
    ],
  },
  {
    id: 'scrigno_dastyano',
    name: 'Scrigno Dastyano Antico',
    subtitle: 'Tesori rari ed esclusivi della serra',
    price: 1250,
    accentHex: '#ffd257',
    slices: [
      {
        id: 'sd_coins_700',
        label: '700 Semi',
        rarity: 'Raro',
        weight: 22,
        color: RARITY_WHEEL_STYLES.Raro.fill,
        rewardType: 'coins',
        coinsAmount: 700,
      },
      {
        id: 'sd_back_oro',
        label: 'Fioritura d’Oro',
        rarity: 'Epico',
        weight: 16,
        color: RARITY_WHEEL_STYLES.Epico.fill,
        rewardType: 'item',
        itemCategory: 'cardBack',
        itemId: 'oro_dastyano',
      },
      {
        id: 'sd_coins_1200',
        label: '1200 Semi',
        rarity: 'Epico',
        weight: 16,
        color: RARITY_WHEEL_STYLES.Epico.fill,
        rewardType: 'coins',
        coinsAmount: 1200,
      },
      {
        id: 'sd_item_lanterna',
        label: 'Lanterna Botanica',
        rarity: 'Epico',
        weight: 14,
        color: RARITY_WHEEL_STYLES.Epico.fill,
        rewardType: 'item',
        itemCategory: 'tableItem',
        itemId: 'lanterna',
      },
      {
        id: 'sd_avatar_spirito',
        label: 'Spirito Serra',
        rarity: 'Leggendario',
        weight: 9,
        color: RARITY_WHEEL_STYLES.Leggendario.fill,
        rewardType: 'item',
        itemCategory: 'avatar',
        itemId: 'spirito_giglio',
      },
      {
        id: 'sd_table_palazzo',
        label: 'Velluto Dastyano',
        rarity: 'Leggendario',
        weight: 8,
        color: RARITY_WHEEL_STYLES.Leggendario.fill,
        rewardType: 'item',
        itemCategory: 'tableTheme',
        itemId: 'palazzo_oro',
      },
      {
        id: 'sd_back_corona',
        label: 'Corona Solare',
        rarity: 'Leggendario',
        weight: 8,
        color: RARITY_WHEEL_STYLES.Leggendario.fill,
        rewardType: 'item',
        itemCategory: 'cardBack',
        itemId: 'corona_leggendaria',
      },
      {
        id: 'sd_title_leggenda',
        label: 'Leggenda Sintonia',
        rarity: 'Leggendario',
        weight: 7,
        color: RARITY_WHEEL_STYLES.Leggendario.fill,
        rewardType: 'item',
        itemCategory: 'title',
        itemId: 'leggenda_sintonia',
      },
    ],
  },
];

export function pickWeightedSliceIndex(slices: WheelSlice[]): number {
  const totalWeight = slices.reduce((sum, s) => sum + s.weight, 0);
  let r = Math.random() * totalWeight;
  for (let i = 0; i < slices.length; i++) {
    r -= slices[i].weight;
    if (r <= 0) return i;
  }
  return slices.length - 1;
}

// ============================================================
// ECONOMIA DI PARTITA (MOSSE + BILANCIO FINE PARTITA +200 / -500)
// ============================================================

export type ActionCoinVariant = 'default' | 'strong' | 'draw' | 'simple';

export function getActionCoinReward(
  cardId: import('../types/game').CardId,
  variant: ActionCoinVariant = 'default'
): number {
  switch (cardId) {
    case 'bulbo':
      return 15;
    case 'radice':
      return 25;
    case 'cartongesso':
      return 35;
    case 'silicone':
      return 40;
    case 'gradiente':
      return 45;
    case 'edificio':
      return 50;
    case 'trapano':
      return 55;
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
    case 'teorema_dasti':
      return 150;
    case 'raggio':
      return 55;
    case 'crosta':
      return 40;
    case 'plug':
      return 45;
    case 'seme_eterno':
      return 220;
    case 'bulbo_inutile':
      return 0;
    case 'galassia_bulbonica':
      return 500;
    case 'pedana_dasti':
      return 45;
    case 'marmitta_dasti':
      return 55;
    case 'galleria_dasti':
      return 55;
    case 'token_dasti':
      return 350;
  }
}

export interface MatchCoinRewardBreakdown {
  winner: 'player' | 'ai' | 'draw';
  actionCoins: number;
  outcomeDelta: number; // +200 vittoria, 0 pareggio, -500 sconfitta
  netMatchDelta: number;
  balanceBeforeEnd: number;
  finalBalance: number;
  passXpGained?: number;
  prevPassLevel?: number;
  newPassLevel?: number;
}

export function calculateMatchEndDelta(winner: 'player' | 'ai' | 'draw'): number {
  if (winner === 'player') return 200;
  if (winner === 'ai') return -500;
  return 0;
}

// ============================================================
// BULBO PASS (PROGRESSIONE 30 LIVELLI + SBLOCCO 3000 MONETE)
// ============================================================

export const BULBO_PASS_PRICE = 3000;
export const BULBO_PASS_XP_PER_LEVEL = 100;
export const BULBO_PASS_MAX_LEVEL = 30;

export interface BulboPassTier {
  level: number;
  title: string;
  rarity: ItemRarity;
  coinsAmount?: number;
  itemCategory?: ShopCategory;
  itemId?: string;
}

export const BULBO_PASS_TIERS: BulboPassTier[] = [
  { level: 1, title: '150 Semi d’Oro', rarity: 'Comune', coinsAmount: 150 },
  { level: 2, title: '200 Semi d’Oro', rarity: 'Comune', coinsAmount: 200 },
  { level: 3, title: '250 Semi d’Oro', rarity: 'Comune', coinsAmount: 250 },
  {
    level: 4,
    title: 'Colore Smeraldo Pass',
    rarity: 'Epico',
    itemCategory: 'nameColor',
    itemId: 'smeraldo_pass',
  },
  { level: 5, title: '300 Semi d’Oro', rarity: 'Raro', coinsAmount: 300 },
  { level: 6, title: '320 Semi d’Oro', rarity: 'Raro', coinsAmount: 320 },
  { level: 7, title: '350 Semi d’Oro', rarity: 'Raro', coinsAmount: 350 },
  {
    level: 8,
    title: 'Titolo Custode del Pass',
    rarity: 'Epico',
    itemCategory: 'title',
    itemId: 'custode_pass',
  },
  { level: 9, title: '380 Semi d’Oro', rarity: 'Raro', coinsAmount: 380 },
  { level: 10, title: '450 Semi d’Oro', rarity: 'Epico', coinsAmount: 450 },
  { level: 11, title: '420 Semi d’Oro', rarity: 'Raro', coinsAmount: 420 },
  {
    level: 12,
    title: 'Dorso Smeraldo Imperiale',
    rarity: 'Leggendario',
    itemCategory: 'cardBack',
    itemId: 'verde_imperiale',
  },
  { level: 13, title: '460 Semi d’Oro', rarity: 'Epico', coinsAmount: 460 },
  { level: 14, title: '500 Semi d’Oro', rarity: 'Epico', coinsAmount: 500 },
  {
    level: 15,
    title: 'Maestro del Pass + 350 Semi',
    rarity: 'Leggendario',
    itemCategory: 'avatar',
    itemId: 'maestro_bulbo',
    coinsAmount: 350,
  },
  {
    level: 16,
    title: 'Tavolo Serra Imperiale',
    rarity: 'Leggendario',
    itemCategory: 'tableTheme',
    itemId: 'serra_imperiale',
  },
  { level: 17, title: '520 Semi d’Oro', rarity: 'Epico', coinsAmount: 520 },
  {
    level: 18,
    title: 'Corona del Pass',
    rarity: 'Leggendario',
    itemCategory: 'frame',
    itemId: 'corolla_pass',
  },
  { level: 19, title: '580 Semi d’Oro', rarity: 'Epico', coinsAmount: 580 },
  {
    level: 20,
    title: 'Bonsai d’Oro + 500 Semi',
    rarity: 'Leggendario',
    itemCategory: 'tableItem',
    itemId: 'bonsai_oro',
    coinsAmount: 500,
  },
  { level: 21, title: '620 Semi d’Oro', rarity: 'Epico', coinsAmount: 620 },
  {
    level: 22,
    title: 'Colore Oro Imperiale',
    rarity: 'Leggendario',
    itemCategory: 'nameColor',
    itemId: 'oro_imperiale',
  },
  { level: 23, title: '680 Semi d’Oro', rarity: 'Epico', coinsAmount: 680 },
  {
    level: 24,
    title: 'Dorso Stella Eterna',
    rarity: 'Leggendario',
    itemCategory: 'cardBack',
    itemId: 'stella_eterna',
  },
  { level: 25, title: '800 Semi d’Oro', rarity: 'Leggendario', coinsAmount: 800 },
  {
    level: 26,
    title: 'Titolo Sovrano della Serra',
    rarity: 'Leggendario',
    itemCategory: 'title',
    itemId: 'sovrano_serra',
  },
  {
    level: 27,
    title: 'Tavolo Giardino Dorato',
    rarity: 'Leggendario',
    itemCategory: 'tableTheme',
    itemId: 'giardino_dorato',
  },
  {
    level: 28,
    title: 'Cornice Aura Imperiale',
    rarity: 'Leggendario',
    itemCategory: 'frame',
    itemId: 'aura_imperiale',
  },
  {
    level: 29,
    title: 'Colibrì Dorato + 700 Semi',
    rarity: 'Leggendario',
    itemCategory: 'tableItem',
    itemId: 'fenice_botanica',
    coinsAmount: 700,
  },
  {
    level: 30,
    title: 'Imperatore dei Gigli + 1500 Semi',
    rarity: 'Leggendario',
    itemCategory: 'avatar',
    itemId: 'imperatore_gigli',
    coinsAmount: 1500,
  },
];

export function getBulboPassLevel(xp: number): number {
  const safeXp = Math.max(0, Math.floor(xp));
  return Math.min(BULBO_PASS_MAX_LEVEL, Math.floor(safeXp / BULBO_PASS_XP_PER_LEVEL));
}

export function getBulboPassXpInCurrentLevel(xp: number): {
  level: number;
  currentLevelXp: number;
  requiredXp: number;
  isMax: boolean;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = getBulboPassLevel(safeXp);
  const isMax = level >= BULBO_PASS_MAX_LEVEL;
  const currentLevelXp = isMax ? BULBO_PASS_XP_PER_LEVEL : safeXp % BULBO_PASS_XP_PER_LEVEL;
  return {
    level,
    currentLevelXp,
    requiredXp: BULBO_PASS_XP_PER_LEVEL,
    isMax,
  };
}

export function getMatchPassXpGain(winner: 'player' | 'ai' | 'draw'): number {
  if (winner === 'player') return 120;
  if (winner === 'draw') return 90;
  return 75;
}
