import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CARD_DEFINITIONS } from '../data/cards';
import type { CardId } from '../types/game';
import { CardArtwork } from './CardArtwork';

export interface PlayFxPayload {
  id: number;
  cardId: CardId;
}

interface CardPlayFXProps {
  fx: PlayFxPayload | null;
}

const PARTICLE_VECTORS = [
  { x: -104, y: -74, scale: 1.15, rot: -35 },
  { x: 0, y: -118, scale: 1.3, rot: 12 },
  { x: 104, y: -74, scale: 1.15, rot: 40 },
  { x: 122, y: 18, scale: 1.0, rot: 85 },
  { x: 84, y: 92, scale: 1.1, rot: 125 },
  { x: -84, y: 92, scale: 1.0, rot: -120 },
  { x: -122, y: 18, scale: 1.0, rot: -80 },
  { x: 48, y: -102, scale: 0.9, rot: 25 },
  { x: -48, y: -102, scale: 0.9, rot: -25 },
];

function getFxTag(cardId: CardId): string {
  switch (cardId) {
    case 'bulbo':
      return 'BULBO! +1';
    case 'radice':
      return 'RADICE! +1';
    case 'germoglio':
      return 'GERMOGLIO! +2';
    case 'giglio':
      return 'FIORITURA! +5';
    case 'schiuma':
      return 'SCHIUMA!';
    case 'membrana':
      return 'MEMBRANA!';
    case 'piano_dastyano':
      return 'PIANO ×2!';
    case 'mario':
      return 'MARIO! +1';
    case 'dasti':
      return 'DASTI! +1';
    case 'cadei':
      return 'CADEI! +1';
    case 'mario_dasti':
      return 'GIGLI ×2!';
    case 'cadei_dasti':
      return 'COLPO DOPPIO!';
    case 'placca':
      return 'SCUDO! +2';
    case 'bilancia':
      return 'EQUILIBRIO!';
  }
}

function getFxPalette(cardId: CardId) {
  switch (cardId) {
    case 'bulbo':
    case 'radice':
      return {
        ring: 'border-[#f0c050]',
        particle: 'bg-[#f0c050]',
        glow: 'rgba(240,192,80,0.42)',
        text: 'text-[#ffe699]',
        bubble: false,
        doubleRing: false,
      };
    case 'germoglio':
      return {
        ring: 'border-[#7ec866]',
        particle: 'bg-[#7ec866]',
        glow: 'rgba(126,200,102,0.42)',
        text: 'text-[#b7f2a5]',
        bubble: false,
        doubleRing: false,
      };
    case 'giglio':
      return {
        ring: 'border-[#fff2b8]',
        particle: 'bg-[#fff3cf]',
        glow: 'rgba(255,240,180,0.55)',
        text: 'text-[#fff7d6]',
        bubble: false,
        doubleRing: true,
      };
    case 'schiuma':
      return {
        ring: 'border-[#8be4dc]',
        particle: 'bg-transparent border-2 border-[#a8f2eb]',
        glow: 'rgba(139,228,220,0.42)',
        text: 'text-[#bcf7f1]',
        bubble: true,
        doubleRing: false,
      };
    case 'membrana':
    case 'placca':
      return {
        ring: 'border-[#93ede0]',
        particle: 'bg-[#b3f5ec]',
        glow: 'rgba(147,237,224,0.38)',
        text: 'text-[#c2f7f0]',
        bubble: false,
        doubleRing: true,
      };
    case 'piano_dastyano':
      return {
        ring: 'border-[#ffd269]',
        particle: 'bg-[#ffd269]',
        glow: 'rgba(255,210,105,0.5)',
        text: 'text-[#ffe7a3]',
        bubble: false,
        doubleRing: true,
      };
    default:
      return {
        ring: 'border-[#e6b34d]',
        particle: 'bg-[#f5cf72]',
        glow: 'rgba(230,179,77,0.38)',
        text: 'text-[#f7dca1]',
        bubble: false,
        doubleRing: false,
      };
  }
}

export const CardPlayFX: React.FC<CardPlayFXProps> = ({ fx }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
    >
      <AnimatePresence>
        {fx && (() => {
          const palette = getFxPalette(fx.cardId);
          const def = CARD_DEFINITIONS[fx.cardId];
          const label = getFxTag(fx.cardId);

          return (
            <motion.div
              key={fx.id}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative flex flex-col items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0.4, opacity: 0.9 }}
                animate={{ scale: 2.5, opacity: 0 }}
                transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                style={{ backgroundColor: palette.glow }}
                className="absolute w-40 h-40 rounded-full blur-xl"
              />

              <motion.div
                initial={{ scale: 0.42, opacity: 0.95 }}
                animate={{ scale: 2.25, opacity: 0 }}
                transition={{ duration: 0.54, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute w-40 h-40 rounded-full border-[3px] ${palette.ring}`}
              />

              {palette.doubleRing && (
                <motion.div
                  initial={{ scale: 0.3, opacity: 0.88 }}
                  animate={{ scale: 2.8, opacity: 0 }}
                  transition={{ duration: 0.66, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute w-40 h-40 rounded-full border-2 ${palette.ring}`}
                />
              )}

              {PARTICLE_VECTORS.map((v, i) => (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, scale: 0.5, rotate: 0, opacity: 1 }}
                  animate={{
                    x: v.x,
                    y: v.y,
                    scale: v.scale * 0.55,
                    rotate: v.rot,
                    opacity: 0,
                  }}
                  transition={{
                    duration: 0.58,
                    delay: i * 0.014,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`absolute ${
                    palette.bubble
                      ? 'w-4 h-4 rounded-full'
                      : 'w-3 h-2 rounded-full'
                  } ${palette.particle}`}
                />
              ))}

              <motion.div
                initial={{ y: 92, scale: 0.85, rotate: -6, opacity: 0.98 }}
                animate={{
                  y: [-14, -28],
                  scale: [1.1, 0.96],
                  rotate: [0, 2],
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: 0.58,
                  times: [0, 0.45, 1],
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="rounded-[13px] bg-[#f4ebd6] p-1.5 w-[124px] shadow-2xl border-2 border-[#d6c29b]"
              >
                <div className="rounded-[8px] overflow-hidden border border-[#7d5b2e]/55 bg-[#faf4e6]">
                  <div className="aspect-[4/3] w-full">
                    <CardArtwork cardId={fx.cardId} />
                  </div>
                  <div className="px-1.5 py-1 text-center font-display font-bold text-xs text-[#2a1d12] truncate bg-[#f4ead4]">
                    {def.name}
                  </div>
                </div>
              </motion.div>

              <motion.span
                initial={{ opacity: 0, y: 14, scale: 0.85 }}
                animate={{ opacity: [0, 1, 1, 0], scale: [0.9, 1.08, 1], y: [-12, -28, -36] }}
                transition={{ duration: 0.64, times: [0, 0.25, 0.72, 1], ease: [0.16, 1, 0.3, 1] }}
                className={`mt-1 font-display font-bold text-xl sm:text-2xl tracking-wide drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] ${palette.text}`}
              >
                {label}
              </motion.span>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};
