import React from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Droplets,
  Flower2,
  Leaf,
  Scale,
  Shield,
  Sparkles,
  Sprout,
  Sun,
  User,
  Users,
  ZoomIn,
} from 'lucide-react';
import { CARD_DEFINITIONS } from '../data/cards';
import { CardCategory, CardId } from '../types/game';
import { CardArtwork } from './CardArtwork';

export function getCategoryIcon(category: CardCategory, cardId?: CardId) {
  if (cardId === 'bulbo') return <Sprout className="w-3.5 h-3.5" />;
  if (cardId === 'radice') return <Leaf className="w-3.5 h-3.5" />;
  if (cardId === 'germoglio') return <Sprout className="w-3.5 h-3.5" />;
  if (cardId === 'giglio') return <Flower2 className="w-3.5 h-3.5" />;
  if (cardId === 'schiuma') return <Droplets className="w-3.5 h-3.5" />;
  if (cardId === 'membrana') return <Shield className="w-3.5 h-3.5" />;
  if (cardId === 'placca') return <Award className="w-3.5 h-3.5" />;
  if (cardId === 'bilancia') return <Scale className="w-3.5 h-3.5" />;

  switch (category) {
    case 'Ciclo del Bulbo':
      return <Sprout className="w-3.5 h-3.5" />;
    case 'Elemento':
      return <Droplets className="w-3.5 h-3.5" />;
    case 'Ambiente':
      return <Sun className="w-3.5 h-3.5" />;
    case 'Personaggio':
      return <User className="w-3.5 h-3.5" />;
    case 'Carta Coppia':
      return <Users className="w-3.5 h-3.5" />;
    case 'Oggetto':
      return <Sparkles className="w-3.5 h-3.5" />;
  }
}

function getCategoryHeaderTone(category: CardCategory) {
  switch (category) {
    case 'Ciclo del Bulbo':
      return 'bg-[#2c4e34] text-[#f6efd9] border-[#78a363]';
    case 'Elemento':
      return 'bg-[#254b4d] text-[#eaf7f6] border-[#6bb5ae]';
    case 'Ambiente':
      return 'bg-[#7a4b14] text-[#fff3d1] border-[#e6b34d]';
    case 'Personaggio':
      return 'bg-[#5a3622] text-[#faeed9] border-[#c98f4b]';
    case 'Carta Coppia':
      return 'bg-[#632929] text-[#fbece8] border-[#d6876f]';
    case 'Oggetto':
      return 'bg-[#463a24] text-[#f5ead0] border-[#bfa15a]';
  }
}

function getHandActionTag(cardId: CardId): string {
  switch (cardId) {
    case 'bulbo':
      return 'Pianta · 1 PT';
    case 'radice':
      return 'Proteggi · +1';
    case 'germoglio':
      return 'Cresci · +2';
    case 'giglio':
      return 'Fiorisci · 5 PT';
    case 'schiuma':
      return 'Togli o Pesca 2';
    case 'membrana':
      return 'Blocca pianta';
    case 'piano_dastyano':
      return 'Bulbi ×2';
    case 'mario':
      return 'Recupera · +1';
    case 'dasti':
      return 'Gigli +2 · +1';
    case 'cadei':
      return 'Ruba · +1';
    case 'mario_dasti':
      return 'Gigli ×2!';
    case 'cadei_dasti':
      return 'Dona o Pesca';
    case 'placca':
      return 'Scudo · +2';
    case 'bilancia':
      return 'Equilibrio';
  }
}

interface GameCardProps {
  cardId: CardId;
  variant?: 'full' | 'hand';
  playable?: boolean;
  discardMode?: boolean;
  disabledReason?: string;
  onClick?: () => void;
  onInspect?: (e: React.MouseEvent) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  cardId,
  variant = 'hand',
  playable = true,
  discardMode = false,
  disabledReason,
  onClick,
  onInspect,
}) => {
  const def = CARD_DEFINITIONS[cardId];
  const headerTone = getCategoryHeaderTone(def.category);

  if (variant === 'full') {
    return (
      <div className="wood-frame rounded-[18px] p-2.5 w-[316px] sm:w-[338px] select-none border border-[#b88b4a]/60">
        <div className="parchment-surface rounded-[12px] overflow-hidden border border-[#5e3d20] flex flex-col">
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-[#c9b38c] bg-[#efe2c6]">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border ${headerTone} whitespace-nowrap shrink-0`}
            >
              {getCategoryIcon(def.category, def.id)}
              <span>{def.category.split(' ')[0]}</span>
            </span>

            <h3 className="font-display font-bold text-base text-[#2a1d12] text-center leading-tight truncate">
              {def.name}
            </h3>

            <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded-md bg-[#3a2614] text-[#f7dca1] border border-[#b8893f] whitespace-nowrap shrink-0">
              {def.badgeText}
            </span>
          </div>

          <div className="p-2.5 pb-1.5 bg-[#e6d5b3]">
            <div className="aspect-[4/3] w-full rounded-[8px] overflow-hidden border-2 border-[#6e4a27]">
              <CardArtwork cardId={cardId} />
            </div>
          </div>

          <div className="px-3 py-1 bg-[#4c331c] text-[#f4e4c1] text-center text-xs font-bold border-y border-[#9c7238]">
            {def.subtype}
          </div>

          <div className="parchment-box px-3.5 py-3 flex flex-col gap-1.5 min-h-[120px]">
            <div className="font-display font-bold text-sm text-[#6d451c]">
              {def.effectTitle}
            </div>
            <p className="text-[13.5px] font-semibold leading-[1.45] text-[#2c2015]">
              {def.ruleText}
            </p>
            <p className="text-xs italic text-[#69523b] leading-snug pt-1.5 border-t border-[#d8c5a0]">
              {def.flavorText}
            </p>
          </div>

          <div className="flex items-center justify-between px-3 py-1.5 bg-[#e3d1ae] border-t border-[#c9b38c] text-[11px] font-semibold text-[#4c3824]">
            <span className="font-mono-num">
              {def.code} · {def.rarity}
            </span>
            <span>Mario &amp; Dasti</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      whileHover={playable || discardMode ? { y: -16, scale: 1.05, rotate: 0 } : { y: -3 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
      className={`group relative rounded-[15px] bg-[#f4ebd6] p-[5px] w-[154px] sm:w-[168px] shrink-0 border-2 transition-opacity duration-200 ${
        discardMode
          ? 'border-[#e07b5c] ring-2 ring-[#e07b5c]/60 shadow-[0_14px_28px_rgba(0,0,0,0.5)]'
          : playable
          ? 'border-[#ebd08a] shadow-[0_14px_28px_-6px_rgba(6,10,7,0.75),0_0_16px_rgba(235,208,138,0.18)]'
          : 'border-[#c4b08b]/70 opacity-50 hover:opacity-85 shadow-[0_8px_18px_rgba(0,0,0,0.4)]'
      }`}
    >
      <button
        type="button"
        onClick={onClick}
        title={disabledReason || def.ruleText}
        className="relative w-full h-full bg-[#faf4e6] rounded-[10px] overflow-hidden border border-[#7d5b2e]/55 flex flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050] cursor-pointer"
      >
        <div className="relative flex items-center justify-between gap-1 px-2.5 py-2 bg-[#f6eedb] border-b border-[#d9c7a3]/80">
          <span className="font-display font-bold text-[13.5px] sm:text-[14px] text-[#261a0e] truncate">
            {def.name}
          </span>
          <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-[#3a2614] text-[#ffe08a] shrink-0">
            {def.badgeText}
          </span>
        </div>

        <div className="relative p-1.5 bg-[#f4ead4]">
          <div className="aspect-[4/3] w-full rounded-[6px] overflow-hidden border border-[#8e6a3c]/60">
            <CardArtwork cardId={cardId} />
          </div>
        </div>

        <div className="relative px-2.5 py-2 flex items-center justify-center bg-[#faf4e6]">
          <span className="font-display font-bold text-[12px] sm:text-[12.5px] text-[#463119] truncate">
            {discardMode ? 'Scarta' : getHandActionTag(cardId)}
          </span>
        </div>
      </button>

      {onInspect && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInspect(e);
          }}
          aria-label={`Dettagli ${def.name}`}
          className="absolute bottom-10 right-2.5 w-7 h-7 rounded-full bg-[#23170d]/85 text-[#f7dca1] flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[#3a2614] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050] cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
      )}
    </motion.div>
  );
};

export const CardBack: React.FC<{
  compact?: boolean;
  label?: string;
  count?: number;
  highlight?: boolean;
  onClick?: () => void;
}> = ({ compact = false, label, count, highlight = false, onClick }) => {
  const content = (
    <div className="w-full h-full rounded-[8px] bg-gradient-to-br from-[#233d29] via-[#1a2f20] to-[#132217] border border-[#c89d45]/60 flex flex-col items-center justify-center p-2 text-center">
      <div
        className={`rounded-full border-2 border-[#d6aa4e]/70 flex items-center justify-center text-[#ffe08a] ${
          compact ? 'w-5 h-5' : 'w-9 h-9'
        }`}
      >
        <Flower2 className={compact ? 'w-3 h-3' : 'w-4.5 h-4.5'} />
      </div>
      {!compact && label && (
        <span className="font-display text-sm font-bold text-[#fff0c4] mt-1.5 tracking-wide">
          {highlight ? 'PESCA!' : label}
        </span>
      )}
      {!compact && typeof count === 'number' && (
        <span className="font-mono-num text-base font-bold text-[#ffd257] leading-none mt-0.5">
          {count}
        </span>
      )}
    </div>
  );

  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        animate={highlight ? { y: [0, -6, 0] } : undefined}
        transition={
          highlight
            ? { duration: 1.3, repeat: Infinity, ease: 'easeInOut' }
            : { type: 'spring', stiffness: 400, damping: 24 }
        }
        whileHover={{ y: -6, scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        className={`rounded-[14px] bg-[#f4ebd6] p-[4px] border-2 border-[#d6c29b] select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050] ${
          compact
            ? 'w-10 h-14'
            : 'w-[106px] h-[132px] shadow-[0_3px_0_#d8c8a6,0_6px_0_#bda982,0_14px_24px_rgba(0,0,0,0.5)]'
        } ${highlight ? 'target-highlight border-[#ffe08a]' : ''}`}
      >
        {content}
      </motion.button>
    );
  }

  return (
    <div
      className={`rounded-[14px] bg-[#f4ebd6] p-[4px] border border-[#d6c29b] select-none ${
        compact
          ? 'w-9 h-12 shadow-md'
          : 'w-[106px] h-[132px] shadow-[0_3px_0_#d8c8a6,0_6px_0_#bda982,0_14px_24px_rgba(0,0,0,0.45)]'
      }`}
    >
      {content}
    </div>
  );
};
