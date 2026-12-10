import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, ShoppingBag, User, X } from 'lucide-react';
import {
  getNameColorHex,
  getShopItemKey,
  SHOP_AVATARS,
  SHOP_FRAMES,
  SHOP_NAME_COLORS,
  SHOP_TABLE_ITEMS,
  type AvatarId,
  type FrameId,
  type PlayerCosmetics,
  type ShopCategory,
  type ShopItem,
  type TableItemId,
} from '../data/shop';
import { soundFX } from '../utils/sound';
import { CoinIcon, ProfileAvatar, TableCompanion } from './ProfileCosmetics';

interface ShopModalProps {
  coins: number;
  playerName: string;
  bio?: string;
  equipped: PlayerCosmetics;
  isUnlocked: (category: ShopCategory, id: string) => boolean;
  isEquipped: (category: ShopCategory, id: string) => boolean;
  onBuyAndEquip: (category: ShopCategory, id: string) => boolean;
  onEquip: (category: ShopCategory, id: string) => void;
  onOpenProfile?: () => void;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: ShopCategory; label: string }> = [
  { id: 'frame', label: 'Cornici' },
  { id: 'nameColor', label: 'Colori' },
  { id: 'avatar', label: 'Ritratti' },
  { id: 'tableItem', label: 'Oggetti' },
];

/** Sfondo armadio/vetrina pixellata in legno caldo con mensole e pioli */
const PixelWardrobeBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 320 220"
    preserveAspectRatio="none"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 w-full h-full select-none"
  >
    {/* Parete esterna e fondo legno scuro */}
    <rect x="0" y="0" width="320" height="220" fill="#2c1b0e" />
    {/* Cornice superiore armadio pixellata */}
    <rect x="0" y="0" width="320" height="10" fill="#4f3119" />
    <rect x="4" y="2" width="312" height="4" fill="#6b4423" />
    <rect x="0" y="10" width="320" height="3" fill="#211308" />

    {/* Pilastri verticali sinistra/centro/destra */}
    <rect x="0" y="10" width="10" height="210" fill="#462b16" />
    <rect x="2" y="10" width="4" height="210" fill="#5e3a1f" />
    <rect x="310" y="10" width="10" height="210" fill="#462b16" />
    <rect x="312" y="10" width="4" height="210" fill="#5e3a1f" />

    {/* Fondo interno armadio a doghe verticali pixel */}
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

    {/* Doghe luminose leggere */}
    <rect x="24" y="13" width="2" height="200" fill="#472c18" />
    <rect x="88" y="13" width="2" height="200" fill="#472c18" />
    <rect x="152" y="13" width="2" height="200" fill="#472c18" />
    <rect x="216" y="13" width="2" height="200" fill="#472c18" />
    <rect x="280" y="13" width="2" height="200" fill="#472c18" />

    {/* Asta superiore con pioli in ottone */}
    <rect x="10" y="20" width="300" height="4" fill="#633e20" />
    <rect x="10" y="24" width="300" height="2" fill="#241509" />

    {/* Mensola centrale pixellata */}
    <rect x="10" y="110" width="300" height="6" fill="#6e4726" />
    <rect x="10" y="110" width="300" height="2" fill="#8c5c33" />
    <rect x="10" y="116" width="300" height="4" fill="#241509" />

    {/* Zoccolo inferiore dell'armadio */}
    <rect x="0" y="208" width="320" height="12" fill="#462b16" />
    <rect x="10" y="208" width="300" height="3" fill="#6b4423" />

    {/* Piccola decorazione pixel botanica nell'angolo destro */}
    <rect x="288" y="196" width="12" height="10" fill="#9e5a36" />
    <rect x="286" y="194" width="16" height="3" fill="#b86b42" />
    <rect x="293" y="186" width="2" height="8" fill="#5e9649" />
    <rect x="289" y="188" width="4" height="3" fill="#7ec462" />
    <rect x="295" y="185" width="4" height="3" fill="#7ec462" />
  </svg>
);

export const ShopModal: React.FC<ShopModalProps> = ({
  coins,
  playerName,
  bio,
  equipped,
  isUnlocked,
  isEquipped,
  onBuyAndEquip,
  onEquip,
  onOpenProfile,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ShopCategory>('frame');
  const [justBoughtKey, setJustBoughtKey] = useState<string | null>(null);

  const items: ShopItem[] = (() => {
    switch (activeTab) {
      case 'frame':
        return SHOP_FRAMES;
      case 'nameColor':
        return SHOP_NAME_COLORS;
      case 'avatar':
        return SHOP_AVATARS;
      case 'tableItem':
        return SHOP_TABLE_ITEMS;
    }
  })();

  const activeNameHex = getNameColorHex(equipped.nameColorId);
  const displayName = playerName.trim() || 'Giardiniere';

  const handleAction = (item: ShopItem) => {
    const unlocked = isUnlocked(item.category, item.id);
    if (unlocked) {
      soundFX.play('draw');
      onEquip(item.category, item.id);
      return;
    }
    if (coins < item.price) {
      soundFX.play('error');
      return;
    }
    const ok = onBuyAndEquip(item.category, item.id);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/78 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="wood-frame rounded-[18px] p-2.5 max-w-3xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[12px] border border-[#5e3d20] flex flex-col max-h-[calc(90vh-20px)] overflow-hidden">
          {/* Header minimale */}
          <div className="flex items-center justify-between gap-3 px-5 py-3 bg-[#e9d9b8] border-b border-[#c9b38c]">
            <div className="flex items-center gap-2.5 text-[#2d1e10]">
              <ShoppingBag className="w-5 h-5 text-[#6d451c]" />
              <h2 className="font-display font-bold text-lg">Armadio Bottega</h2>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {onOpenProfile && (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f6ecd6] border border-[#b89b6c] text-xs font-semibold text-[#3a2614] hover:bg-[#ebdab6] transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Profilo</span>
                </button>
              )}
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2a1d11] text-[#ffe08a] border border-[#b8893f]/60">
                <CoinIcon className="w-4 h-4" />
                <span className="font-mono-num text-sm font-bold">{coins}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Chiudi bottega"
                className="w-9 h-9 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Anteprima compatta & pulita */}
          <div className="px-5 py-3 bg-[#1a291e] border-b border-[#80653a]/40 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <ProfileAvatar
                avatarId={equipped.avatarId}
                frameId={equipped.frameId}
                size="md"
              />
              <div className="min-w-0">
                <div
                  className="font-display font-bold text-base truncate"
                  style={{ color: activeNameHex }}
                >
                  {displayName}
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

          {/* Categorie */}
          <div className="flex items-center gap-1.5 px-5 py-2.5 bg-[#efe2c6] border-b border-[#d4be96] overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTab(cat.id)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === cat.id
                    ? 'bg-[#3a2614] text-[#f7dca1]'
                    : 'bg-[#e3d1ae] text-[#46321e] hover:bg-[#d8c196]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Armadio Pixellato con oggetti appesi ai pioli */}
          <div className="relative overflow-y-auto botanical-scroll min-h-[340px] flex-1 bg-[#2c1b0e]">
            <PixelWardrobeBackdrop />

            <div className="relative z-10 p-6 sm:p-7 grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-7">
              {items.map((item) => {
                const unlocked = isUnlocked(item.category, item.id);
                const equippedNow = isEquipped(item.category, item.id);
                const canAfford = coins >= item.price;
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
                    {/* Piolo / gancio pixel che regge l'oggetto */}
                    <div className="flex flex-col items-center" aria-hidden="true">
                      <div className="w-3 h-3 rounded-sm bg-[#d49a3a] border-2 border-[#472c12] shadow-sm" />
                      <div className="w-0.5 h-3 bg-[#c79a52]/80" />
                    </div>

                    {/* Oggetto appeso */}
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
                        {item.category === 'frame' && (
                          <ProfileAvatar
                            avatarId={equipped.avatarId}
                            frameId={item.id as FrameId}
                            size="md"
                          />
                        )}
                        {item.category === 'avatar' && (
                          <ProfileAvatar
                            avatarId={item.id as AvatarId}
                            frameId={equipped.frameId}
                            size="md"
                          />
                        )}
                        {item.category === 'nameColor' && (
                          <div
                            className="w-12 h-12 rounded-xl bg-[#131d16] border-2 flex items-center justify-center shadow-inner"
                            style={{ borderColor: item.hex }}
                          >
                            <span
                              className="font-display font-bold text-base"
                              style={{ color: item.hex }}
                            >
                              Aa
                            </span>
                          </div>
                        )}
                        {item.category === 'tableItem' &&
                          (item.id === 'none' ? (
                            <div className="w-12 h-12 rounded-xl border border-dashed border-[#8a6843] bg-[#2a1a0e] flex items-center justify-center text-sm text-[#9e805b]">
                              —
                            </div>
                          ) : (
                            <TableCompanion itemId={item.id as TableItemId} compact />
                          ))}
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
        </div>
      </motion.div>
    </div>
  );
};
