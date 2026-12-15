import React from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Building2,
  Compass,
  Droplets,
  Flame,
  Flower2,
  Hammer,
  Hexagon,
  Layers,
  Leaf,
  Plug,
  Scale,
  Shield,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  User,
  Users,
  Zap,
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
  if (cardId === 'placca') return <Award className="w-3.5 h-3.5" />;
  if (cardId === 'bilancia') return <Scale className="w-3.5 h-3.5" />;
  if (cardId === 'cartongesso') return <Layers className="w-3.5 h-3.5" />;
  if (cardId === 'gradiente') return <Sparkles className="w-3.5 h-3.5" />;
  if (cardId === 'trapano') return <Hammer className="w-3.5 h-3.5" />;
  if (cardId === 'edificio') return <Building2 className="w-3.5 h-3.5" />;
  if (cardId === 'silicone') return <Shield className="w-3.5 h-3.5" />;
  if (cardId === 'teorema_dasti') return <Sparkles className="w-3.5 h-3.5" />;
  if (cardId === 'raggio') return <Zap className="w-3.5 h-3.5" />;
  if (cardId === 'crosta') return <ShieldCheck className="w-3.5 h-3.5" />;
  if (cardId === 'plug') return <Plug className="w-3.5 h-3.5" />;
  if (cardId === 'seme_eterno') return <Sparkles className="w-3.5 h-3.5" />;
  if (cardId === 'bulbo_inutile') return <Sprout className="w-3.5 h-3.5" />;
  if (cardId === 'pedana_dasti') return <Layers className="w-3.5 h-3.5" />;
  if (cardId === 'marmitta_dasti') return <Flame className="w-3.5 h-3.5" />;
  if (cardId === 'galleria_dasti') return <Compass className="w-3.5 h-3.5" />;
  if (cardId === 'token_dasti') return <Hexagon className="w-3.5 h-3.5" />;
  if (cardId === 'galassia_bulbonica') return <Sparkles className="w-3.5 h-3.5" />;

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
    case 'cartongesso':
      return 'Riparo · +2';
    case 'gradiente':
      return 'Armonia · Pesca';
    case 'trapano':
      return 'Fora struttura';
    case 'edificio':
      return 'Serra · +3';
    case 'silicone':
      return 'Sigilla · +2';
    case 'teorema_dasti':
      return 'Ruba Tutto!';
    case 'raggio':
      return 'Colpisci · +1';
    case 'crosta':
      return 'Crosta · +2';
    case 'plug':
      return 'Plug · +2 · Pesca';
    case 'seme_eterno':
      return 'Genesi · +9 PT';
    case 'bulbo_inutile':
      return 'Non fa nulla';
    case 'pedana_dasti':
      return 'Pedana · +2 · Gigli +1';
    case 'marmitta_dasti':
      return '+1 Azione · Pesca';
    case 'galleria_dasti':
      return 'Galleria · +3 · Radici';
    case 'token_dasti':
      return 'TOKEN · 1/137K!';
    case 'galassia_bulbonica':
      return 'VINCI SUBITO!';
  }
}

interface GameCardProps {
  cardId: CardId;
  variant?: 'full' | 'hand';
  playable?: boolean;
  discardMode?: boolean;
  mysteryMode?: boolean;
  disabledReason?: string;
  onClick?: () => void;
  onInspect?: (e: React.MouseEvent) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  cardId,
  variant = 'hand',
  playable = true,
  discardMode = false,
  mysteryMode = false,
  disabledReason,
  onClick,
  onInspect,
}) => {
  const def = CARD_DEFINITIONS[cardId];
  const headerTone = getCategoryHeaderTone(def.category);
  const isHolo = cardId === 'teorema_dasti';
  const isMythic = cardId === 'seme_eterno';
  const isToken = cardId === 'token_dasti';
  const isGalassia = cardId === 'galassia_bulbonica';
  const isUseless = cardId === 'bulbo_inutile';

  if (variant === 'full') {
    return (
      <div
        className={`rounded-[18px] p-2.5 w-[316px] sm:w-[338px] select-none border ${
          isGalassia
            ? 'galassia-card-frame border-[#e7a6ff]'
            : isToken
            ? 'token-card-frame border-[#7cf6ff]'
            : isMythic
            ? 'mythic-card-frame border-[#fff4bd]'
            : isHolo
            ? 'holo-card-frame border-[#fff3ba]'
            : isUseless
            ? 'useless-card-frame border-[#7a7368]'
            : 'wood-frame border-[#b88b4a]/60'
        }`}
      >
        <div
          className={`relative rounded-[12px] overflow-hidden border flex flex-col ${
            isGalassia
              ? 'bg-gradient-to-b from-[#230b42] via-[#17082d] to-[#280f4a] text-[#f9eaff] border-[#d38cff]'
              : isToken
              ? 'bg-gradient-to-b from-[#0f242e] via-[#122e36] to-[#1f2014] text-[#f7fbff] border-[#42e8ff]'
              : isMythic
              ? 'bg-gradient-to-b from-[#fff8de] via-[#eef7ec] to-[#f8ecc9] text-[#1e180c] border-[#c48d24]'
              : isHolo
              ? 'bg-gradient-to-b from-[#fbf5df] via-[#eef7f4] to-[#f2e4fc] text-[#221a12] border-[#a88234]'
              : isUseless
              ? 'bg-[#ded6c6] text-[#3b342b] border-[#6e6659]'
              : 'parchment-surface border-[#5e3d20]'
          }`}
        >
          {isGalassia && (
            <div aria-hidden="true" className="galassia-foil-sheen pointer-events-none absolute inset-0 z-10" />
          )}
          {isToken && (
            <div aria-hidden="true" className="token-foil-sheen pointer-events-none absolute inset-0 z-10" />
          )}
          {isMythic && (
            <div aria-hidden="true" className="mythic-foil-sheen pointer-events-none absolute inset-0 z-10" />
          )}
          {isHolo && (
            <div aria-hidden="true" className="holo-foil-sheen pointer-events-none absolute inset-0 z-10" />
          )}

          <div
            className={`relative z-0 flex items-center justify-between gap-2 px-3 py-2.5 border-b ${
              isGalassia
                ? 'border-[#b966ff]/65 bg-gradient-to-r from-[#2e0e57] via-[#481678] to-[#2e0e57]'
                : isToken
                ? 'border-[#42e8ff]/60 bg-gradient-to-r from-[#0e242e] via-[#173d47] to-[#29200a]'
                : isMythic
                ? 'border-[#d6ab49] bg-gradient-to-r from-[#fff3c2] via-[#e2f7eb] to-[#ffe699]'
                : isHolo
                ? 'border-[#b9a0d4] bg-gradient-to-r from-[#fff3cc] via-[#e4fbf6] to-[#f4e5ff]'
                : isUseless
                ? 'border-[#9e9484] bg-[#cfc6b4]'
                : 'border-[#c9b38c] bg-[#efe2c6]'
            }`}
          >
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border whitespace-nowrap shrink-0 ${
                isGalassia
                  ? 'bg-[#19052e] text-[#ffd86b] border-[#e7a6ff]'
                  : isToken
                  ? 'bg-[#091b22] text-[#42e8ff] border-[#42e8ff]/80'
                  : isMythic
                  ? 'bg-[#172c1f] text-[#ffe47a] border-[#f0be46]'
                  : isHolo
                  ? 'bg-[#211b33] text-[#a6fff1] border-[#8df0e2]'
                  : headerTone
              }`}
            >
              {getCategoryIcon(def.category, def.id)}
              <span>
                {mysteryMode
                  ? '???'
                  : isGalassia
                  ? 'GALASSIA'
                  : isToken
                  ? 'TOKEN'
                  : isMythic
                  ? 'MITICA'
                  : isHolo
                  ? 'HOLO'
                  : def.category.split(' ')[0]}
              </span>
            </span>

            <h3
              className={`font-display font-bold text-base text-center leading-tight truncate ${
                isGalassia || isToken ? 'text-[#fff7d1]' : 'text-[#2a1d12]'
              }`}
            >
              {mysteryMode ? '???' : def.name}
            </h3>

            <span
              className={`font-mono-num text-xs font-bold px-2 py-0.5 rounded-md border whitespace-nowrap shrink-0 ${
                isGalassia
                  ? 'bg-[#1b0633] text-[#ffd86b] border-[#ffd86b]/70'
                  : isToken
                  ? 'bg-[#091b22] text-[#ffe169] border-[#ffd24d]/80'
                  : isMythic
                  ? 'bg-[#172c1f] text-[#7cf7b8] border-[#6ef2b4]'
                  : isHolo
                  ? 'bg-[#211b33] text-[#ffe985] border-[#f0c050]'
                  : 'bg-[#3a2614] text-[#f7dca1] border-[#b8893f]'
              }`}
            >
              {mysteryMode ? '???' : def.badgeText}
            </span>
          </div>

          <div
            className={`relative z-0 p-2.5 pb-1.5 ${
              isGalassia
                ? 'bg-[#16072b]'
                : isToken
                ? 'bg-[#0c1d24]'
                : isMythic
                ? 'bg-[#e6f0e4]'
                : isHolo
                ? 'bg-[#e8eff3]'
                : 'bg-[#e6d5b3]'
            }`}
          >
            <div
              className={`relative aspect-[4/3] w-full rounded-[8px] overflow-hidden border-2 ${
                isGalassia
                  ? 'border-[#d38cff]'
                  : isToken
                  ? 'border-[#42e8ff]'
                  : isMythic
                  ? 'border-[#d9a22e]'
                  : isHolo
                  ? 'border-[#96d8ce]'
                  : 'border-[#6e4a27]'
              }`}
            >
              <CardArtwork cardId={cardId} mysteryMode={mysteryMode} />
              {!mysteryMode && isHolo && (
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#191528]/85 border border-[#9af7e6]/80 text-[10px] font-mono-num font-bold text-[#a6fff1] tracking-wider shadow">
                  1 SU 40 · HOLO
                </span>
              )}
              {!mysteryMode && isMythic && (
                <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-[#13261b]/92 border border-[#ffd65c] text-[10px] font-mono-num font-bold text-[#ffe685] tracking-wider shadow">
                  1 SU 100 · MITICA
                </span>
              )}
              {!mysteryMode && isToken && (
                <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-[#091b22]/94 border border-[#42e8ff] text-[10px] font-mono-num font-bold text-[#ffe169] tracking-wider shadow">
                  1 SU 137 MILA · TOKEN
                </span>
              )}
              {!mysteryMode && isGalassia && (
                <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-[#22073d]/92 border border-[#e7a6ff] text-[10px] font-mono-num font-bold text-[#ffe685] tracking-wider shadow">
                  SUPREMA · GALASSIA
                </span>
              )}
            </div>
          </div>

          <div
            className={`relative z-0 px-3 py-1 text-center text-xs font-bold border-y ${
              isGalassia
                ? 'bg-[#2a0b4a] text-[#f2cfff] border-[#d38cff]/60'
                : isToken
                ? 'bg-[#0c232b] text-[#7cf6ff] border-[#42e8ff]/55'
                : isMythic
                ? 'bg-[#172c1f] text-[#ffe485] border-[#f0be46]/70'
                : isHolo
                ? 'bg-[#211b33] text-[#c7fff5] border-[#8df0e2]/60'
                : 'bg-[#4c331c] text-[#f4e4c1] border-[#9c7238]'
            }`}
          >
            {mysteryMode ? '???' : def.subtype}
          </div>

          <div
            className={`relative z-0 px-3.5 py-3 flex flex-col gap-1.5 min-h-[120px] ${
              isGalassia
                ? 'bg-[#190830] text-[#f6e8ff]'
                : isToken
                ? 'bg-[#10262e] text-[#eefaff]'
                : 'parchment-box'
            }`}
          >
            <div
              className={`font-display font-bold text-sm ${
                isGalassia ? 'text-[#ffd86b]' : isToken ? 'text-[#ffe169]' : 'text-[#6d451c]'
              }`}
            >
              {mysteryMode ? '???' : def.effectTitle}
            </div>
            <p
              className={`text-[13.5px] font-semibold leading-[1.45] ${
                isGalassia ? 'text-[#f3dcff]' : isToken ? 'text-[#d9f7ff]' : 'text-[#2c2015]'
              }`}
            >
              {mysteryMode ? '???' : def.ruleText}
            </p>
            <p
              className={`text-xs italic leading-snug pt-1.5 border-t ${
                isGalassia
                  ? 'text-[#cfa6f0] border-[#8e52c4]/40'
                  : isToken
                  ? 'text-[#9bd4de] border-[#3daec4]/35'
                  : 'text-[#69523b] border-[#d8c5a0]'
              }`}
            >
              {mysteryMode ? '???' : def.flavorText}
            </p>
          </div>

          <div
            className={`relative z-0 flex items-center justify-between px-3 py-1.5 border-t text-[11px] font-semibold ${
              isGalassia
                ? 'bg-[#240a40] text-[#e7c4ff] border-[#b966ff]/50'
                : isToken
                ? 'bg-[#091c24] text-[#9ef7ff] border-[#42e8ff]/45'
                : isMythic
                ? 'bg-gradient-to-r from-[#faecc0] via-[#dff3e7] to-[#f8e4a8] text-[#4c3824] border-[#d6ab49]'
                : isHolo
                ? 'bg-gradient-to-r from-[#f8ebca] via-[#e4f9f5] to-[#efe0fc] text-[#4c3824] border-[#b9a0d4]'
                : 'bg-[#e3d1ae] text-[#4c3824] border-[#c9b38c]'
            }`}
          >
            <span className="font-mono-num">
              {mysteryMode ? '??? · ???' : `${def.code} · ${def.rarity}`}
            </span>
            <span>{mysteryMode ? '???' : 'Mario & Dasti'}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      whileHover={playable || discardMode ? { y: -18, scale: 1.055, rotate: 0 } : { y: -4 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22, mass: 0.9 }}
      className={`group relative rounded-[15px] p-[5px] w-[124px] sm:w-[164px] shrink-0 border-2 transition-[opacity,box-shadow,border-color] duration-300 ${
        isGalassia
          ? 'galassia-card-frame'
          : isToken
          ? 'token-card-frame'
          : isMythic
          ? 'mythic-card-frame'
          : isHolo
          ? 'holo-card-frame'
          : isUseless
          ? 'useless-card-frame'
          : 'bg-gradient-to-b from-[#f9f1de] to-[#ecdfc0]'
      } ${
        discardMode
          ? 'border-[#e07b5c] ring-2 ring-[#e07b5c]/65 shadow-[0_14px_28px_rgba(0,0,0,0.5)]'
          : isGalassia && playable
          ? 'border-[#e7a6ff] shadow-[0_16px_36px_-6px_rgba(24,8,44,0.9),0_0_28px_rgba(195,94,255,0.6)]'
          : isToken && playable
          ? 'border-[#7cf6ff] shadow-[0_16px_36px_-6px_rgba(6,24,30,0.9),0_0_28px_rgba(66,232,255,0.55)]'
          : isMythic && playable
          ? 'border-[#fff2b2] shadow-[0_16px_36px_-6px_rgba(12,18,14,0.85),0_0_26px_rgba(255,212,84,0.5)]'
          : isHolo && playable
          ? 'border-[#fff2b2] shadow-[0_16px_32px_-6px_rgba(12,18,24,0.82),0_0_24px_rgba(140,245,230,0.42)]'
          : playable
          ? 'border-[#ebd08a] shadow-[0_14px_28px_-6px_rgba(6,10,7,0.75),0_0_16px_rgba(235,208,138,0.18)] hover:border-[#fff0ba] hover:shadow-[0_20px_36px_-6px_rgba(6,10,7,0.85),0_0_22px_rgba(240,192,80,0.34)]'
          : 'border-[#c4b08b]/65 opacity-55 hover:opacity-85 shadow-[0_8px_18px_rgba(0,0,0,0.4)]'
      }`}
    >
      <button
        type="button"
        onClick={onClick}
        title={mysteryMode ? '???' : disabledReason || def.ruleText}
        className={`relative w-full h-full rounded-[10px] overflow-hidden border flex flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050] cursor-pointer ${
          isGalassia
            ? 'bg-gradient-to-b from-[#250b45] via-[#18072e] to-[#2c0e52] border-[#d38cff]/80'
            : isToken
            ? 'bg-gradient-to-b from-[#0e252e] via-[#122e36] to-[#1d1c0d] border-[#42e8ff]/80'
            : isMythic
            ? 'bg-gradient-to-b from-[#fff7dc] via-[#edf7ed] to-[#faecc4] border-[#c48d24]/80'
            : isHolo
            ? 'bg-gradient-to-b from-[#fbf5df] via-[#ecfaf6] to-[#f4e8ff] border-[#8b7ab8]/70'
            : isUseless
            ? 'bg-[#cfc6b4] border-[#6e6659]/75'
            : 'bg-[#faf4e6] border-[#7d5b2e]/55'
        }`}
      >
        {playable && !isUseless && !isGalassia && !isToken && !isMythic && !isHolo && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-transparent via-white/25 to-transparent"
          />
        )}
        {isGalassia && (
          <div aria-hidden="true" className="galassia-foil-sheen pointer-events-none absolute inset-0 z-10" />
        )}
        {isToken && (
          <div aria-hidden="true" className="token-foil-sheen pointer-events-none absolute inset-0 z-10" />
        )}
        {isMythic && (
          <div aria-hidden="true" className="mythic-foil-sheen pointer-events-none absolute inset-0 z-10" />
        )}
        {isHolo && (
          <div aria-hidden="true" className="holo-foil-sheen pointer-events-none absolute inset-0 z-10" />
        )}
        <div
          className={`relative flex items-center justify-between gap-1 px-2.5 py-2 border-b ${
            isGalassia
              ? 'bg-gradient-to-r from-[#2e0e57] via-[#481678] to-[#2e0e57] border-[#b966ff]/70'
              : isToken
              ? 'bg-gradient-to-r from-[#0c222b] via-[#153a44] to-[#291e08] border-[#42e8ff]/65'
              : isMythic
              ? 'bg-gradient-to-r from-[#fff3c2] via-[#e2f7eb] to-[#ffe699] border-[#d6ab49]'
              : isHolo
              ? 'bg-gradient-to-r from-[#fff3cf] via-[#e5fbf6] to-[#f2e4ff] border-[#bca6d9]/80'
              : isUseless
              ? 'bg-[#bdb3a0] border-[#8a8070]'
              : 'bg-[#f6eedb] border-[#d9c7a3]/80'
          }`}
        >
          <span
            className={`font-display font-bold text-[13.5px] sm:text-[14px] truncate ${
              isGalassia || isToken ? 'text-[#fff7d1]' : 'text-[#261a0e]'
            }`}
          >
            {mysteryMode ? '???' : def.name}
          </span>
          <span
            className={`font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
              isGalassia
                ? 'bg-[#19052e] text-[#ffd86b]'
                : isToken
                ? 'bg-[#091b22] text-[#42e8ff]'
                : isMythic
                ? 'bg-[#172c1f] text-[#ffe47a]'
                : isHolo
                ? 'bg-[#211b33] text-[#a6fff1]'
                : 'bg-[#3a2614] text-[#ffe08a]'
            }`}
          >
            {mysteryMode ? '???' : def.badgeText}
          </span>
        </div>

        <div
          className={`relative p-1.5 ${
            isGalassia
              ? 'bg-[#18072e]'
              : isToken
              ? 'bg-[#0c1d24]'
              : isMythic
              ? 'bg-[#e6f0e4]'
              : isHolo
              ? 'bg-[#e7eff4]'
              : isUseless
              ? 'bg-[#c4baa6]'
              : 'bg-[#f4ead4]'
          }`}
        >
          <div className="relative aspect-[4/3] w-full rounded-[6px] overflow-hidden border border-[#8e6a3c]/60">
            <CardArtwork cardId={cardId} mysteryMode={mysteryMode} />
            {!mysteryMode && isHolo && (
              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#1b1629]/85 text-[#a6fff1] text-[9px] font-mono-num font-bold border border-[#93f2e3]/60">
                HOLO
              </span>
            )}
            {!mysteryMode && isMythic && (
              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#13261b]/90 text-[#ffe685] text-[9px] font-mono-num font-bold border border-[#ffd65c]/80">
                MITICA · 1/100
              </span>
            )}
            {!mysteryMode && isToken && (
              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#091b22]/92 text-[#ffe169] text-[9px] font-mono-num font-bold border border-[#42e8ff]/80">
                1/137 MILA
              </span>
            )}
            {!mysteryMode && isGalassia && (
              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#22073d]/90 text-[#e7a6ff] text-[9px] font-mono-num font-bold border border-[#e7a6ff]/80">
                GALASSIA
              </span>
            )}
          </div>
        </div>

        <div
          className={`relative px-2.5 py-2 flex items-center justify-center ${
            isGalassia
              ? 'bg-[#240a40]'
              : isToken
              ? 'bg-[#0a1f26]'
              : isMythic
              ? 'bg-[#faefcc]'
              : isHolo
              ? 'bg-[#f5f0ff]'
              : isUseless
              ? 'bg-[#cfc6b4]'
              : 'bg-[#faf4e6]'
          }`}
        >
          <span
            className={`font-display font-bold text-[12px] sm:text-[12.5px] truncate ${
              isGalassia ? 'text-[#ffe685]' : isToken ? 'text-[#7cf6ff]' : 'text-[#463119]'
            }`}
          >
            {mysteryMode ? '???' : discardMode ? 'Scarta' : getHandActionTag(cardId)}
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
          aria-label={`Dettagli ${mysteryMode ? '???' : def.name}`}
          className="absolute bottom-9 right-2 z-20 w-8 h-8 rounded-full bg-[#23170d]/85 text-[#f7dca1] flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 hover:bg-[#3a2614] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050] cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
      )}
    </motion.div>
  );
};

export const CardBack: React.FC<{
  compact?: boolean;
  backId?: import('../data/shop').CardBackId;
  label?: string;
  count?: number;
  highlight?: boolean;
  onClick?: () => void;
}> = ({ compact = false, backId = 'classico', label, count, highlight = false, onClick }) => {
  const styleCfg = (() => {
    switch (backId) {
      case 'pergamena_sigillo':
        return {
          bg: 'bg-gradient-to-br from-[#e7d6b3] via-[#d5be93] to-[#b89b67] border-[#8c5428]/70',
          ring: 'border-[#8f2e24]/75 bg-[#8f2e24]/15 text-[#7a1e18]',
          labelColor: 'text-[#3a2210]',
          countColor: 'text-[#7a2a1c]',
          outerFrame: 'bg-[#5c3a1c] border-[#d6b888]',
        };
      case 'corteccia_noce':
        return {
          bg: 'bg-gradient-to-br from-[#4d3019] via-[#382110] to-[#261509] border-[#c48b45]/65',
          ring: 'border-[#d69c4e]/75 text-[#f7c873]',
          labelColor: 'text-[#f7e2bc]',
          countColor: 'text-[#ffd075]',
          outerFrame: 'bg-[#e9d8b8] border-[#bfa074]',
        };
      case 'oro_dastyano':
        return {
          bg: 'bg-gradient-to-br from-[#6e4c19] via-[#4a320f] to-[#2b1c07] border-[#ffe082]/85',
          ring: 'border-[#ffe48f] bg-[#f7cf62]/15 text-[#fff2b2]',
          labelColor: 'text-[#fff3c7]',
          countColor: 'text-[#ffe066]',
          outerFrame: 'bg-[#f7e7bf] border-[#e6b34d]',
        };
      case 'stellato_serra':
        return {
          bg: 'bg-gradient-to-br from-[#1b3347] via-[#132433] to-[#0b1622] border-[#8ce8df]/65',
          ring: 'border-[#9ee8e0]/80 text-[#d4fffa]',
          labelColor: 'text-[#e3faf8]',
          countColor: 'text-[#9cebe2]',
          outerFrame: 'bg-[#efe6d0] border-[#8bb8b4]',
        };
      case 'corona_leggendaria':
        return {
          bg: 'bg-gradient-to-br from-[#8c5d14] via-[#52340b] to-[#2b1a05] border-[#fff0a8]',
          ring: 'border-[#fff3ba] bg-[#ffd257]/25 text-[#fff9d6] shadow-[0_0_12px_rgba(255,220,115,0.45)]',
          labelColor: 'text-[#fff8db]',
          countColor: 'text-[#ffe885]',
          outerFrame: 'bg-[#fff0c2] border-[#f0c050]',
        };
      case 'verde_imperiale':
        return {
          bg: 'bg-gradient-to-br from-[#194a31] via-[#0f3020] to-[#081c12] border-[#6ef2a8]/90',
          ring: 'border-[#ffe47a] bg-[#21593c]/60 text-[#ffe999] shadow-[0_0_12px_rgba(110,242,168,0.4)]',
          labelColor: 'text-[#d9ffea]',
          countColor: 'text-[#ffe270]',
          outerFrame: 'bg-[#f5df9c] border-[#5fd997]',
        };
      case 'stella_eterna':
        return {
          bg: 'bg-gradient-to-br from-[#162118] via-[#12261e] to-[#261b0b] border-[#ffe37a]',
          ring: 'border-[#ffe999] bg-[#2a3822]/75 text-[#fff2b2] shadow-[0_0_16px_rgba(255,222,102,0.55)]',
          labelColor: 'text-[#fff5cc]',
          countColor: 'text-[#ffd95e]',
          outerFrame: 'bg-gradient-to-br from-[#ffe47a] to-[#56e39f] border-[#fff2b2]',
        };
      case 'galassia_admin':
        return {
          bg: 'bg-gradient-to-br from-[#2a0845] via-[#4a1275] to-[#1a052e] border-[#e7a6ff]',
          ring: 'border-[#ffd86b] bg-[#360d5e]/80 text-[#ffe685] shadow-[0_0_18px_rgba(218,120,255,0.6)]',
          labelColor: 'text-[#f8e6ff]',
          countColor: 'text-[#ffd86b]',
          outerFrame: 'bg-gradient-to-br from-[#d975ff] to-[#ffd257] border-[#f4cbff]',
        };
      default:
        return {
          bg: 'bg-gradient-to-br from-[#233d29] via-[#1a2f20] to-[#132217] border-[#c89d45]/60',
          ring: 'border-[#d6aa4e]/70 text-[#ffe08a]',
          labelColor: 'text-[#fff0c4]',
          countColor: 'text-[#ffd257]',
          outerFrame: 'bg-[#f4ebd6] border-[#d6c29b]',
        };
    }
  })();

  const content = (
    <div
      className={`relative w-full h-full rounded-[8px] border flex flex-col items-center justify-center p-2 text-center overflow-hidden ${styleCfg.bg}`}
    >
      {backId === 'stellato_serra' && !compact && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60">
          <span className="absolute top-2.5 left-3 w-1 h-1 rounded-full bg-[#fff4c2]" />
          <span className="absolute top-5 right-3.5 w-1.5 h-1.5 rounded-full bg-[#a6f4ec]" />
          <span className="absolute bottom-3 left-4 w-1 h-1 rounded-full bg-[#fff4c2]" />
        </div>
      )}
      {(backId === 'corona_leggendaria' || backId === 'stella_eterna') && !compact && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-[6px] border border-[#ffe899]/45"
        />
      )}
      <div
        className={`rounded-full border-2 flex items-center justify-center ${styleCfg.ring} ${
          compact ? 'w-5 h-5' : 'w-9 h-9'
        }`}
      >
        <Flower2 className={compact ? 'w-3 h-3' : 'w-4.5 h-4.5'} />
      </div>
      {!compact && label && (
        <span className={`font-display text-sm font-bold mt-1.5 tracking-wide ${styleCfg.labelColor}`}>
          {highlight ? 'PESCA!' : label}
        </span>
      )}
      {!compact && typeof count === 'number' && (
        <span className={`font-mono-num text-base font-bold leading-none mt-0.5 ${styleCfg.countColor}`}>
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
        className={`rounded-[14px] p-[4px] border-2 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050] ${styleCfg.outerFrame} ${
          compact
            ? 'w-10 h-14'
            : 'w-[78px] h-[102px] sm:w-[106px] sm:h-[132px] shadow-[0_3px_0_#d8c8a6,0_6px_0_#bda982,0_14px_24px_rgba(0,0,0,0.5)]'
        } ${highlight ? 'target-highlight border-[#ffe08a]' : ''}`}
      >
        {content}
      </motion.button>
    );
  }

  return (
    <div
      className={`rounded-[14px] p-[4px] border select-none ${styleCfg.outerFrame} ${
        compact
          ? 'w-9 h-12 shadow-md'
          : 'w-[78px] h-[102px] sm:w-[106px] sm:h-[132px] shadow-[0_3px_0_#d8c8a6,0_6px_0_#bda982,0_14px_24px_rgba(0,0,0,0.45)]'
      }`}
    >
      {content}
    </div>
  );
};
