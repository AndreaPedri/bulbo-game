import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Clock, ShoppingBag, Sparkles, X } from 'lucide-react';
import {
  BASE_CATALOG_ITEMS,
  formatCoins,
  formatCountdown,
  getDailyShopOffers,
  getMsUntilNextDay,
  getNameColorHex,
  getShopItemKey,
  getTitleLabel,
  MYSTERY_CRATES,
  type CrateId,
  type MysteryCrateDefinition,
  type PlayerCosmetics,
  type ShopCategory,
  type ShopItem,
} from '../data/shop';
import type { CrateSpinResult } from '../hooks/usePlayerProfile';
import { soundFX } from '../utils/sound';
import { FortuneWheelModal } from './FortuneWheelModal';
import {
  AdminBadgeIcon,
  CoinIcon,
  ProfileAvatar,
  ShopItemPreview,
  TableCompanion,
} from './ProfileCosmetics';

interface ShopModalProps {
  coins: number;
  isAdmin?: boolean;
  playerName: string;
  bio?: string;
  equipped: PlayerCosmetics;
  isUnlocked: (category: ShopCategory, id: string) => boolean;
  isEquipped: (category: ShopCategory, id: string) => boolean;
  onBuyAndEquip: (category: ShopCategory, id: string, customPrice?: number) => boolean;
  onEquip: (category: ShopCategory, id: string) => void;
  onPurchaseCrateSpin: (crateId: MysteryCrateDefinition['id']) => CrateSpinResult | null;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: ShopCategory; label: string }> = [
  { id: 'frame', label: 'Cornici' },
  { id: 'nameColor', label: 'Colori' },
  { id: 'avatar', label: 'Ritratti' },
  { id: 'tableItem', label: 'Oggetti' },
  { id: 'cardBack', label: 'Dorsi Carte' },
  { id: 'tableTheme', label: 'Tavoli' },
  { id: 'title', label: 'Titoli' },
];

type ShopSection = 'catalog' | 'daily' | 'crates';

/** Sfondo armadio/vetrina pixellata in legno caldo con mensole e pioli */
const PixelWardrobeBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 320 220"
    preserveAspectRatio="none"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 w-full h-full select-none"
  >
    <rect x="0" y="0" width="320" height="220" fill="#2c1b0e" />
    <rect x="0" y="0" width="320" height="10" fill="#4f3119" />
    <rect x="4" y="2" width="312" height="4" fill="#6b4423" />
    <rect x="0" y="10" width="320" height="3" fill="#211308" />

    <rect x="0" y="10" width="10" height="210" fill="#462b16" />
    <rect x="2" y="10" width="4" height="210" fill="#5e3a1f" />
    <rect x="310" y="10" width="10" height="210" fill="#462b16" />
    <rect x="312" y="10" width="4" height="210" fill="#5e3a1f" />

    <rect x="10" y="13" width="300" height="200" fill="#3a2413" />
    <rect x="40" y="13" width="2" height="200" fill="#2f1c0e" />
    <rect x="72" y="13" width="2" height="200" fill="#2f1c0e" />
    <rect x="104" y="13" width="2" height="200" fill="#2f1c0e" />
    <rect x="136" y="13" width="2" height="200" fill="#2f1c0e" />
    <rect x="168" y="13" width="2" height="200" fill="#2f1c0e" />
    <rect x="200" y="13" width="2" height="200" fill="#2f1c0e" />
    <rect x="232" y="13" width="2" height="200" fill="#2f1c0e" />
    <rect x="264" y="13" width="2" height="200" fill="#2f1c0e" />
    <rect x="296" y="13" width="2" height="200" fill="#2f1c0e" />

    <rect x="24" y="13" width="2" height="200" fill="#472c18" />
    <rect x="88" y="13" width="2" height="200" fill="#472c18" />
    <rect x="152" y="13" width="2" height="200" fill="#472c18" />
    <rect x="216" y="13" width="2" height="200" fill="#472c18" />
    <rect x="280" y="13" width="2" height="200" fill="#472c18" />

    <rect x="10" y="20" width="300" height="4" fill="#633e20" />
    <rect x="10" y="24" width="300" height="2" fill="#241509" />

    <rect x="10" y="110" width="300" height="6" fill="#6e4726" />
    <rect x="10" y="110" width="300" height="2" fill="#8c5c33" />
    <rect x="10" y="116" width="300" height="4" fill="#241509" />

    <rect x="0" y="208" width="320" height="12" fill="#462b16" />
    <rect x="10" y="208" width="300" height="3" fill="#6b4423" />

    <rect x="288" y="196" width="12" height="10" fill="#9e5a36" />
    <rect x="286" y="194" width="16" height="3" fill="#b86b42" />
    <rect x="293" y="186" width="2" height="8" fill="#5e9649" />
    <rect x="289" y="188" width="4" height="3" fill="#7ec462" />
    <rect x="295" y="185" width="4" height="3" fill="#7ec462" />
  </svg>
);

const CRATE_SPARKLES = [
  { x: '16%', y: '22%', delay: 0, size: 7 },
  { x: '82%', y: '18%', delay: 0.7, size: 8 },
  { x: '12%', y: '68%', delay: 1.3, size: 6 },
  { x: '86%', y: '64%', delay: 0.4, size: 7 },
  { x: '50%', y: '10%', delay: 1.0, size: 9 },
];

/** Cassa fortunata illustrata e animata per la sezione Casse della Bottega */
const LuckyCrateIllustration: React.FC<{ crateId: CrateId }> = ({ crateId }) => {
  const isAncient = crateId === 'scrigno_dastyano';
  const auraColor = isAncient ? '#ffd55a' : '#85e06c';
  const woodBody = isAncient ? '#5a3214' : '#633c1b';
  const woodDark = isAncient ? '#381e0b' : '#40250f';
  const woodLid = isAncient ? '#75421b' : '#7d4d23';
  const trimGold = isAncient ? '#f7c84b' : '#dfaa38';
  const trimDark = isAncient ? '#8c5d12' : '#7a5216';
  const seamGlow = isAncient ? '#ffe985' : '#b7ff8f';

  return (
    <div className="relative w-full h-44 sm:h-48 flex items-center justify-center overflow-hidden select-none">
      {/* Bagliore fortunato pulsante */}
      <motion.div
        aria-hidden="true"
        animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.28, 0.56, 0.28] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ backgroundColor: auraColor }}
        className="pointer-events-none absolute w-36 h-36 rounded-full blur-2xl"
      />

      {/* Raggi morbidi rotanti */}
      <motion.svg
        viewBox="0 0 180 180"
        aria-hidden="true"
        animate={{ rotate: [0, 360] }}
        transition={{ duration: isAncient ? 18 : 24, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute w-48 h-48 opacity-25"
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <polygon
            key={i}
            points="90,90 80,6 100,6"
            fill={auraColor}
            transform={`rotate(${i * 45} 90 90)`}
          />
        ))}
      </motion.svg>

      {/* Scintille e quadrifogli luminosi fluttuanti */}
      {CRATE_SPARKLES.map((sp, idx) => (
        <motion.svg
          key={idx}
          viewBox="0 0 20 20"
          aria-hidden="true"
          style={{ left: sp.x, top: sp.y, width: sp.size * 2, height: sp.size * 2 }}
          animate={{
            y: [-5, 6, -5],
            scale: [0.75, 1.25, 0.75],
            opacity: [0.35, 1, 0.35],
            rotate: [0, 20, -15, 0],
          }}
          transition={{ duration: 2.6 + idx * 0.25, delay: sp.delay, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute"
        >
          <path
            d="M10 1 L12.2 7.8 L19 10 L12.2 12.2 L10 19 L7.8 12.2 L1 10 L7.8 7.8 Z"
            fill={idx % 2 === 0 ? '#fff4b8' : auraColor}
          />
        </motion.svg>
      ))}

      {/* Forziere Animato */}
      <motion.svg
        viewBox="0 0 220 180"
        className="relative z-10 w-44 sm:w-48 h-auto drop-shadow-[0_14px_20px_rgba(0,0,0,0.68)]"
        animate={{ y: [0, -5, 0] }}
        whileHover={{ scale: 1.07, rotate: [-1.5, 1.5, 0] }}
        transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <linearGradient id={`chest-shine-${crateId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ombra a terra */}
        <ellipse cx="110" cy="158" rx="68" ry="11" fill="#080d09" opacity="0.55" />

        {/* Base inferiore della cassa */}
        <path
          d="M42 86 L178 86 L172 148 Q170 155 162 155 L58 155 Q50 155 48 148 Z"
          fill={woodBody}
          stroke="#241307"
          strokeWidth="3"
        />
        {/* Doghe in legno della base */}
        <line x1="45" y1="108" x2="175" y2="108" stroke={woodDark} strokeWidth="2.4" />
        <line x1="47" y1="131" x2="173" y2="131" stroke={woodDark} strokeWidth="2.4" />

        {/* Fasce verticali in ottone/oro sulla base */}
        <rect x="64" y="86" width="12" height="69" rx="2" fill={trimGold} stroke={trimDark} strokeWidth="2" />
        <rect x="144" y="86" width="12" height="69" rx="2" fill={trimGold} stroke={trimDark} strokeWidth="2" />
        {/* Borchie */}
        <circle cx="70" cy="100" r="2.2" fill="#fff3bd" />
        <circle cx="70" cy="142" r="2.2" fill="#fff3bd" />
        <circle cx="150" cy="100" r="2.2" fill="#fff3bd" />
        <circle cx="150" cy="142" r="2.2" fill="#fff3bd" />

        {/* Luce magica che filtra dalla fessura del coperchio */}
        <motion.rect
          x="44"
          y="80"
          width="132"
          height="9"
          rx="4"
          fill={seamGlow}
          animate={{ opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Coperchio arrotondato (leggero respiro fortunato) */}
        <motion.g
          animate={{ y: [0, -2.5, 0], rotate: [0, -0.8, 0.8, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '110px', originY: '84px' }}
        >
          <path
            d="M36 84 C36 44, 62 28, 110 28 C158 28, 184 44, 184 84 Z"
            fill={woodLid}
            stroke="#241307"
            strokeWidth="3"
          />
          <path
            d="M44 74 C48 48, 70 36, 110 36 C150 36, 172 48, 176 74"
            fill="none"
            stroke={woodDark}
            strokeWidth="2.2"
          />

          {/* Bande dorate sul coperchio */}
          <path
            d="M62 84 C64 48, 70 34, 78 30 L88 30 C80 35, 76 49, 75 84 Z"
            fill={trimGold}
            stroke={trimDark}
            strokeWidth="2"
          />
          <path
            d="M158 84 C156 48, 150 34, 142 30 L132 30 C140 35, 144 49, 145 84 Z"
            fill={trimGold}
            stroke={trimDark}
            strokeWidth="2"
          />

          {/* Bordo inferiore del coperchio */}
          <rect x="35" y="76" width="150" height="10" rx="4" fill={trimGold} stroke={trimDark} strokeWidth="2.2" />

          {/* Riflesso lucido */}
          <path
            d="M48 70 C54 44, 76 34, 110 34 C132 34, 150 40, 160 54 L106 72 Z"
            fill={`url(#chest-shine-${crateId})`}
          />

          {/* Medaglione / Serratura Quadrifoglio */}
          <g transform="translate(110, 86)">
            <circle cx="0" cy="0" r="19" fill={trimGold} stroke={trimDark} strokeWidth="2.5" />
            <circle cx="0" cy="0" r="14" fill={isAncient ? '#752b1f' : '#265c32'} stroke="#fff0b0" strokeWidth="1.5" />
            {/* Quadrifoglio fortunato o Gemma Regale al centro */}
            {isAncient ? (
              <>
                <polygon points="0,-9 8,0 0,9 -8,0" fill="#ffe066" stroke="#fff9d6" strokeWidth="1.2" />
                <circle cx="0" cy="0" r="3" fill="#ffffff" opacity="0.85" />
              </>
            ) : (
              <g fill="#8ff073" stroke="#d9ffd0" strokeWidth="0.9">
                <circle cx="0" cy="-4.5" r="3.6" />
                <circle cx="4.5" cy="0" r="3.6" />
                <circle cx="0" cy="4.5" r="3.6" />
                <circle cx="-4.5" cy="0" r="3.6" />
              </g>
            )}
          </g>
        </motion.g>
      </motion.svg>
    </div>
  );
};

export const ShopModal: React.FC<ShopModalProps> = ({
  coins,
  isAdmin = false,
  playerName,
  bio,
  equipped,
  isUnlocked,
  isEquipped,
  onBuyAndEquip,
  onEquip,
  onPurchaseCrateSpin,
  onClose,
}) => {
  const [section, setSection] = useState<ShopSection>('catalog');
  const [activeTab, setActiveTab] = useState<ShopCategory>('frame');
  const [justBoughtKey, setJustBoughtKey] = useState<string | null>(null);
  const [msUntilReset, setMsUntilReset] = useState<number>(() => getMsUntilNextDay());
  const [activeCrateWheel, setActiveCrateWheel] = useState<MysteryCrateDefinition | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMsUntilReset(getMsUntilNextDay());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const items: ShopItem[] = BASE_CATALOG_ITEMS.filter((i) => i.category === activeTab);
  const dailyData = getDailyShopOffers();

  const activeNameHex = getNameColorHex(equipped.nameColorId);
  const displayName = playerName.trim() || 'Giardiniere';

  const handleAction = (item: ShopItem, customPrice?: number) => {
    const unlocked = isUnlocked(item.category, item.id);
    if (unlocked) {
      soundFX.play('draw');
      onEquip(item.category, item.id);
      return;
    }
    const effectivePrice = typeof customPrice === 'number' ? customPrice : item.price;
    if (!isAdmin && coins < effectivePrice) {
      soundFX.play('error');
      return;
    }
    const ok = onBuyAndEquip(item.category, item.id, effectivePrice);
    if (ok) {
      soundFX.play('coin');
      const key = getShopItemKey(item.category, item.id);
      setJustBoughtKey(key);
      window.setTimeout(() => {
        setJustBoughtKey((curr) => (curr === key ? null : curr));
      }, 900);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/78 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="wood-frame rounded-[18px] p-2 sm:p-2.5 max-w-3xl w-full max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[12px] border border-[#5e3d20] flex flex-col max-h-[calc(92vh-16px)] overflow-hidden">
          {/* Header Bottega */}
          <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-[#e9d9b8] border-b border-[#c9b38c]">
            <div className="flex items-center gap-2 text-[#2d1e10]">
              <ShoppingBag className="w-5 h-5 text-[#6d451c]" />
              <h2 className="font-display font-bold text-base sm:text-lg">Bottega</h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg bg-[#2a1d11] text-[#ffe08a] border border-[#b8893f]/60">
                <CoinIcon className="w-4 h-4" />
                <span className="font-mono-num text-sm font-bold">
                  {formatCoins(coins, isAdmin)}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Chiudi bottega"
                className="w-11 h-11 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Anteprima Giocatore */}
          <div className="px-5 py-2.5 bg-[#1a291e] border-b border-[#80653a]/40 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <ProfileAvatar
                avatarId={equipped.avatarId}
                frameId={equipped.frameId}
                size="md"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="font-display font-bold text-base truncate"
                    style={{ color: activeNameHex }}
                  >
                    {displayName}
                  </span>
                  {isAdmin && <AdminBadgeIcon className="w-3.5 h-3.5" />}
                  <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-[#2c2112] border border-[#b8893f]/50 text-[#f5d88f] font-semibold">
                    {getTitleLabel(equipped.titleId)}
                  </span>
                </div>
                {bio ? (
                  <p className="text-xs text-[#b8cab2] truncate max-w-xs">{bio}</p>
                ) : null}
              </div>
            </div>

            {equipped.tableItemId !== 'none' && (
              <TableCompanion itemId={equipped.tableItemId} compact />
            )}
          </div>

          {/* 3 Sezioni Principali: Catalogo · Offerte 24h · Casse */}
          <div className="flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-[#e5d2ad] border-b border-[#cbb48c] overflow-x-auto">
            <button
              type="button"
              onClick={() => setSection('catalog')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-display font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                section === 'catalog'
                  ? 'bg-[#2c4e34] text-[#faf5e6]'
                  : 'bg-[#f4e8ce] text-[#3a2614] hover:bg-[#ebd9b4]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Catalogo</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('daily')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-display font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                section === 'daily'
                  ? 'bg-[#8a4f16] text-[#fff4d4]'
                  : 'bg-[#f4e8ce] text-[#3a2614] hover:bg-[#ebd9b4]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Offerte 24h</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('crates')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-display font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                section === 'crates'
                  ? 'bg-[#5c3610] text-[#ffe599]'
                  : 'bg-[#f4e8ce] text-[#3a2614] hover:bg-[#ebd9b4]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Casse &amp; Ruota</span>
            </button>
          </div>

          {/* SEZIONE 1: CATALOGO BASE */}
          {section === 'catalog' && (
            <>
              <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2 bg-[#efe2c6] border-b border-[#d4be96] overflow-x-auto">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveTab(cat.id)}
                    className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      activeTab === cat.id
                        ? 'bg-[#3a2614] text-[#f7dca1]'
                        : 'bg-[#e3d1ae] text-[#46321e] hover:bg-[#d8c196]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative overflow-y-auto botanical-scroll min-h-[300px] sm:min-h-[340px] flex-1 bg-[#2c1b0e]">
                <PixelWardrobeBackdrop />

                <div className="relative z-10 p-3.5 sm:p-7 grid grid-cols-2 sm:grid-cols-3 gap-x-3 sm:gap-x-5 gap-y-5 sm:gap-y-7">
                  {items.map((item) => {
                    const unlocked = isUnlocked(item.category, item.id);
                    const equippedNow = isEquipped(item.category, item.id);
                    const canAfford = isAdmin || coins >= item.price;
                    const key = getShopItemKey(item.category, item.id);
                    const boughtPop = justBoughtKey === key;

                    return (
                      <motion.div
                        key={key}
                        layout
                        animate={boughtPop ? { scale: [1, 1.07, 1] } : undefined}
                        whileHover={{ y: -3 }}
                        transition={{ duration: 0.25 }}
                        className="flex flex-col items-center text-center group"
                      >
                        <div className="flex flex-col items-center" aria-hidden="true">
                          <div className="w-3 h-3 rounded-sm bg-[#d49a3a] border-2 border-[#472c12] shadow-sm" />
                          <div className="w-0.5 h-3 bg-[#c79a52]/80" />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAction(item)}
                          className={`w-full rounded-xl p-3 flex flex-col items-center gap-2.5 border transition-all cursor-pointer ${
                            equippedNow
                              ? 'bg-[#213825]/92 border-[#8cd173] shadow-[0_10px_24px_rgba(0,0,0,0.45)]'
                              : 'bg-[#1f130a]/82 border-[#754f2b]/70 hover:border-[#e6b34d]/85 shadow-[0_10px_20px_rgba(0,0,0,0.4)]'
                          }`}
                        >
                          <div className="h-14 flex items-center justify-center">
                            <ShopItemPreview item={item} equipped={equipped} />
                          </div>

                          <div className="w-full space-y-1.5">
                            <div className="font-display font-bold text-xs sm:text-[13px] text-[#faefd8] truncate">
                              {item.name}
                            </div>

                            {equippedNow ? (
                              <div className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-md bg-[#2f633a] text-[#dff7dc] text-[11px] font-semibold">
                                <Check className="w-3 h-3" />
                                <span>In uso</span>
                              </div>
                            ) : unlocked ? (
                              <div className="inline-flex items-center justify-center px-3 py-1 rounded-md bg-[#3c2b1a] border border-[#8f6a3c] text-[#f5dfb3] text-[11px] font-medium group-hover:bg-[#523a22]">
                                Equipaggia
                              </div>
                            ) : (
                              <div
                                className={`inline-flex items-center justify-center gap-1 px-3 py-1 rounded-md text-[11px] font-mono-num font-bold ${
                                  canAfford
                                    ? 'bg-[#d99b26] text-[#1c1309] group-hover:bg-[#ebb142]'
                                    : 'bg-[#36271a] text-[#8a755b]'
                                }`}
                              >
                                <CoinIcon className="w-3.5 h-3.5" />
                                <span>{item.price}</span>
                              </div>
                            )}
                          </div>
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* SEZIONE 2: OFFERTE GIORNALIERE (ROTAZIONE 24H) */}
          {section === 'daily' && (
            <div className="overflow-y-auto botanical-scroll flex-1 p-5 sm:p-6 bg-[#1a281d] text-[#f6efe0] space-y-5">
              <div className="rounded-xl bg-[#273c2b] border border-[#b8893f]/50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base text-[#ffe299]">
                    Offerte del Giorno
                  </h3>
                  <p className="text-xs text-[#c7d6bf]">
                    3 pezzi scontati ({dailyData.dateKey}).
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#162119] border border-[#d99b26]/60 text-xs font-mono-num font-bold text-[#ffd875]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Reset {formatCountdown(msUntilReset)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {dailyData.offers.map(({ item, discountedPrice, discountPercent, isDailyExclusive }) => {
                  const unlocked = isUnlocked(item.category, item.id);
                  const equippedNow = isEquipped(item.category, item.id);
                  const canAfford = isAdmin || coins >= discountedPrice;

                  return (
                    <motion.div
                      key={`${item.category}:${item.id}`}
                      whileHover={{ y: -3 }}
                      className={`rounded-2xl p-4 border-2 flex flex-col items-center text-center justify-between gap-3 ${
                        isDailyExclusive
                          ? 'bg-gradient-to-b from-[#332411] to-[#1d150b] border-[#e6b34d]'
                          : 'bg-[#1f3023] border-[#6e9664]/55'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between text-[11px] font-bold">
                        <span
                          className={`px-2 py-0.5 rounded-md ${
                            isDailyExclusive
                              ? 'bg-[#ffd257] text-[#1c1309]'
                              : 'bg-[#35543b] text-[#e1f5df]'
                          }`}
                        >
                          {isDailyExclusive ? 'Raro' : item.rarity}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#8f2e24] text-[#ffeae6] font-mono-num">
                          -{discountPercent}%
                        </span>
                      </div>

                      <div className="py-2 flex items-center justify-center">
                        <ShopItemPreview item={item} equipped={equipped} />
                      </div>

                      <div className="space-y-1">
                        <div className="font-display font-bold text-sm text-[#fff1d0]">
                          {item.name}
                        </div>
                        <p className="text-[11.5px] text-[#b8cab2] leading-snug">
                          {item.description}
                        </p>
                      </div>

                      {equippedNow ? (
                        <div className="w-full min-h-[44px] py-2 rounded-xl bg-[#2f633a] text-[#dff7dc] text-xs font-bold inline-flex items-center justify-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          In uso
                        </div>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => handleAction(item)}
                          className="w-full min-h-[44px] py-2 rounded-xl bg-[#3c2b1a] border border-[#b8893f]/70 text-[#f5dfb3] text-xs font-bold hover:bg-[#523a22] cursor-pointer"
                        >
                          Equipaggia
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleAction(item, discountedPrice)}
                          className={`w-full min-h-[44px] py-2 rounded-xl text-xs font-mono-num font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                            canAfford
                              ? 'bg-[#d99b26] text-[#1c1309] hover:bg-[#ebb142] cursor-pointer'
                              : 'bg-[#2c251c] text-[#8a755b] cursor-not-allowed'
                          }`}
                        >
                          <span className="line-through opacity-60 text-[11px]">{item.price}</span>
                          <span className="inline-flex items-center gap-1">
                            <CoinIcon className="w-3.5 h-3.5" />
                            {discountedPrice}
                          </span>
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SEZIONE 3: CASSE BOTANICHE & RUOTA DELLA FORTUNA */}
          {section === 'crates' && (
            <div className="overflow-y-auto botanical-scroll flex-1 p-5 sm:p-7 bg-[radial-gradient(circle_at_50%_30%,#213526_0%,#131f16_100%)] text-[#f6efe0] flex items-center justify-center">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
                {MYSTERY_CRATES.map((crate) => {
                  const canAfford = isAdmin || coins >= crate.price;

                  return (
                    <motion.button
                      key={crate.id}
                      type="button"
                      whileHover={{ y: -5, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      onClick={() => {
                        soundFX.play('draw');
                        setActiveCrateWheel(crate);
                      }}
                      className="group rounded-2xl bg-gradient-to-b from-[#2b2013]/95 via-[#1c150c]/95 to-[#141009] border-2 border-[#c99b44]/75 hover:border-[#ffd86b] p-5 flex flex-col items-center justify-between gap-3 shadow-[0_16px_34px_rgba(0,0,0,0.55)] cursor-pointer"
                    >
                      <LuckyCrateIllustration crateId={crate.id} />

                      <div className="w-full flex flex-col items-center gap-2.5">
                        <h4 className="font-display font-bold text-lg text-[#fff0c4] text-center">
                          {crate.name}
                        </h4>

                        <div
                          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl font-display font-bold text-sm transition-colors ${
                            canAfford
                              ? 'bg-[#d99b26] text-[#1c1309] group-hover:bg-[#ebb142] shadow-[0_6px_16px_rgba(217,155,38,0.3)]'
                              : 'bg-[#3c2d1d] text-[#cbb794] group-hover:bg-[#4a3825]'
                          }`}
                        >
                          <CoinIcon className="w-4 h-4" />
                          <span className="font-mono-num">{crate.price} Semi</span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {activeCrateWheel && (
        <FortuneWheelModal
          crate={activeCrateWheel}
          coins={coins}
          isAdmin={isAdmin}
          equipped={equipped}
          onPurchaseSpin={() => onPurchaseCrateSpin(activeCrateWheel.id)}
          onEquipPrize={(cat, id) => onEquip(cat, id)}
          onClose={() => setActiveCrateWheel(null)}
        />
      )}
    </div>
  );
};
