import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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

type FxArchetype =
  | 'beamStrike'
  | 'drillImpact'
  | 'bubbleBurst'
  | 'petalBloom'
  | 'shieldFortress'
  | 'prismArc';

const PARTICLE_VECTORS = [
  { x: -112, y: -78, scale: 1.2, rot: -35 },
  { x: 0, y: -128, scale: 1.35, rot: 12 },
  { x: 112, y: -78, scale: 1.2, rot: 40 },
  { x: 132, y: 18, scale: 1.05, rot: 85 },
  { x: 90, y: 98, scale: 1.15, rot: 125 },
  { x: -90, y: 98, scale: 1.05, rot: -120 },
  { x: -132, y: 18, scale: 1.05, rot: -80 },
  { x: 54, y: -110, scale: 0.95, rot: 25 },
  { x: -54, y: -110, scale: 0.95, rot: -25 },
  { x: 66, y: 58, scale: 0.85, rot: 55 },
  { x: -66, y: 58, scale: 0.85, rot: -55 },
];

const BUBBLE_VECTORS = [
  { x: -92, y: -140, size: 'w-5 h-5', delay: 0 },
  { x: -46, y: -165, size: 'w-3.5 h-3.5', delay: 0.04 },
  { x: 0, y: -180, size: 'w-6 h-6', delay: 0.02 },
  { x: 52, y: -155, size: 'w-4 h-4', delay: 0.06 },
  { x: 96, y: -130, size: 'w-5 h-5', delay: 0.08 },
  { x: -120, y: -80, size: 'w-3 h-3', delay: 0.05 },
  { x: 118, y: -85, size: 'w-3.5 h-3.5', delay: 0.07 },
  { x: -25, y: -110, size: 'w-4 h-4', delay: 0.09 },
  { x: 28, y: -122, size: 'w-3 h-3', delay: 0.03 },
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
    case 'cartongesso':
      return 'MURO! +2';
    case 'gradiente':
      return 'ARMONIA!';
    case 'trapano':
      return 'TRAPANO!';
    case 'edificio':
      return 'EDIFICIO! +3';
    case 'silicone':
      return 'SIGILLO! +2';
    case 'teorema_dasti':
      return 'TEOREMA DI DASTI! FURTO TOTALE!';
    case 'raggio':
      return 'RAGGIO SOLARE! +1';
    case 'crosta':
      return 'CROSTA! +2';
    case 'plug':
      return 'PLUG! +2';
    case 'seme_eterno':
      return 'IL SEME ETERNO! GENESI +9 PT!';
  }
}

function getFxArchetype(cardId: CardId): FxArchetype {
  switch (cardId) {
    case 'raggio':
      return 'beamStrike';
    case 'trapano':
      return 'drillImpact';
    case 'schiuma':
      return 'bubbleBurst';
    case 'bulbo':
    case 'radice':
    case 'germoglio':
    case 'giglio':
      return 'petalBloom';
    case 'membrana':
    case 'placca':
    case 'cartongesso':
    case 'edificio':
    case 'silicone':
    case 'crosta':
      return 'shieldFortress';
    default:
      return 'prismArc';
  }
}

function getFxPalette(cardId: CardId) {
  switch (cardId) {
    case 'bulbo':
    case 'radice':
      return {
        ring: 'border-[#f0c050]',
        particle: 'bg-[#f0c050]',
        glow: 'rgba(240,192,80,0.46)',
        text: 'text-[#ffe699]',
        doubleRing: cardId === 'radice',
      };
    case 'germoglio':
    case 'plug':
      return {
        ring: 'border-[#7ee072]',
        particle: 'bg-[#8bf07e]',
        glow: 'rgba(126,224,114,0.48)',
        text: 'text-[#c2f7b0]',
        doubleRing: true,
      };
    case 'giglio':
      return {
        ring: 'border-[#fff2b8]',
        particle: 'bg-[#fff5d6]',
        glow: 'rgba(255,235,150,0.62)',
        text: 'text-[#fff8db]',
        doubleRing: true,
      };
    case 'schiuma':
      return {
        ring: 'border-[#8be4dc]',
        particle: 'bg-[#bdfaf4]/45 border-2 border-[#a8f2eb]',
        glow: 'rgba(139,228,220,0.46)',
        text: 'text-[#bcf7f1]',
        doubleRing: true,
      };
    case 'membrana':
    case 'placca':
    case 'silicone':
      return {
        ring: 'border-[#93ede0]',
        particle: 'bg-[#b3f5ec]',
        glow: 'rgba(147,237,224,0.45)',
        text: 'text-[#c2f7f0]',
        doubleRing: true,
      };
    case 'piano_dastyano':
    case 'gradiente':
      return {
        ring: 'border-[#ffd269]',
        particle: 'bg-[#ffd269]',
        glow: 'rgba(255,210,105,0.54)',
        text: 'text-[#ffe7a3]',
        doubleRing: true,
      };
    case 'trapano':
    case 'raggio':
      return {
        ring: 'border-[#ff9b6a]',
        particle: 'bg-[#ffbd8a]',
        glow: 'rgba(255,155,106,0.55)',
        text: 'text-[#ffd7bf]',
        doubleRing: true,
      };
    case 'crosta':
      return {
        ring: 'border-[#e69a5c]',
        particle: 'bg-[#f0b47d]',
        glow: 'rgba(230,154,92,0.48)',
        text: 'text-[#ffd7b3]',
        doubleRing: true,
      };
    case 'cartongesso':
    case 'edificio':
      return {
        ring: 'border-[#d6e6b8]',
        particle: 'bg-[#f0e0b6]',
        glow: 'rgba(220,210,165,0.46)',
        text: 'text-[#fff0cb]',
        doubleRing: cardId === 'edificio',
      };
    default:
      return {
        ring: 'border-[#f0c050]',
        particle: 'bg-[#f5cf72]',
        glow: 'rgba(240,192,80,0.46)',
        text: 'text-[#ffe69e]',
        doubleRing: true,
      };
  }
}

const TEOREMA_EXTRA_VECTORS = [
  { x: -176, y: -102, scale: 1.35, rot: -45, color: 'bg-[#9af7e6]' },
  { x: 176, y: -102, scale: 1.35, rot: 45, color: 'bg-[#d8b4ff]' },
  { x: -195, y: 20, scale: 1.25, rot: -90, color: 'bg-[#ffe680]' },
  { x: 195, y: 20, scale: 1.25, rot: 90, color: 'bg-[#9af7e6]' },
  { x: -132, y: 142, scale: 1.3, rot: -135, color: 'bg-[#d8b4ff]' },
  { x: 132, y: 142, scale: 1.3, rot: 135, color: 'bg-[#ffe680]' },
  { x: 0, y: -175, scale: 1.45, rot: 0, color: 'bg-[#fff7c2]' },
  { x: 0, y: 165, scale: 1.35, rot: 180, color: 'bg-[#9af7e6]' },
];

const SEME_VECTORS = [
  { x: -190, y: -120, scale: 1.4, rot: -35, color: 'bg-[#ffe47a]' },
  { x: 190, y: -120, scale: 1.4, rot: 35, color: 'bg-[#6ef2b4]' },
  { x: -210, y: 12, scale: 1.3, rot: -85, color: 'bg-[#fff6c2]' },
  { x: 210, y: 12, scale: 1.3, rot: 85, color: 'bg-[#ffd257]' },
  { x: -150, y: 150, scale: 1.35, rot: -130, color: 'bg-[#6ef2b4]' },
  { x: 150, y: 150, scale: 1.35, rot: 130, color: 'bg-[#ffe47a]' },
  { x: 0, y: -190, scale: 1.5, rot: 0, color: 'bg-[#fffbe0]' },
  { x: 0, y: 175, scale: 1.35, rot: 180, color: 'bg-[#6ef2b4]' },
  { x: -95, y: -170, scale: 1.1, rot: -20, color: 'bg-[#ffd257]' },
  { x: 95, y: -170, scale: 1.1, rot: 20, color: 'bg-[#6ef2b4]' },
];

export const CardPlayFX: React.FC<CardPlayFXProps> = ({ fx }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
    >
      <AnimatePresence>
        {fx && (() => {
          const palette = getFxPalette(fx.cardId);
          const archetype = getFxArchetype(fx.cardId);
          const def = CARD_DEFINITIONS[fx.cardId];
          const label = getFxTag(fx.cardId);
          const isTeorema = fx.cardId === 'teorema_dasti';
          const isSemeEterno = fx.cardId === 'seme_eterno';

          if (isSemeEterno) {
            return (
              <motion.div
                key={fx.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.85, times: [0, 0.1, 0.82, 1], ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col items-center justify-center"
              >
                <motion.div
                  initial={{ scale: 0.25, opacity: 0 }}
                  animate={{ scale: [0.3, 2.3, 3.9], opacity: [0, 0.96, 0] }}
                  transition={{ duration: 1.75, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(255,235,130,0.88)_0%,rgba(110,242,180,0.54)_44%,rgba(255,192,48,0.3)_72%,transparent_100%)] blur-xl"
                />

                <motion.div
                  initial={{ scale: 0.3, rotate: 0, opacity: 0 }}
                  animate={{ scale: [0.4, 1.55, 2.15], rotate: prefersReducedMotion ? 0 : 145, opacity: [0, 0.95, 0] }}
                  transition={{ duration: 1.75, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-80 h-80 rounded-full"
                  style={{
                    background:
                      'repeating-conic-gradient(from 0deg, rgba(255,224,105,0.52) 0deg 10deg, transparent 10deg 26deg, rgba(110,242,180,0.38) 26deg 34deg, transparent 34deg 52deg)',
                    maskImage: 'radial-gradient(circle, black 18%, transparent 72%)',
                    WebkitMaskImage: 'radial-gradient(circle, black 18%, transparent 72%)',
                  }}
                />

                <motion.div
                  initial={{ scale: 0.3, opacity: 1 }}
                  animate={{ scale: 3.4, opacity: 0 }}
                  transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-48 h-48 rounded-full border-[3px] border-[#ffe169]"
                />
                <motion.div
                  initial={{ scale: 0.25, opacity: 0.95 }}
                  animate={{ scale: 4.0, opacity: 0 }}
                  transition={{ duration: 1.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-48 h-48 rounded-full border-[3px] border-[#6ef2b4]"
                />
                <motion.div
                  initial={{ scale: 0.2, opacity: 0.9 }}
                  animate={{ scale: 4.5, opacity: 0 }}
                  transition={{ duration: 1.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-48 h-48 rounded-full border-2 border-[#fff7c2]"
                />

                {SEME_VECTORS.map((v, i) => (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0.4, rotate: 0, opacity: 1 }}
                    animate={{
                      x: v.x,
                      y: v.y,
                      scale: [0.7, v.scale, 0],
                      rotate: v.rot,
                      opacity: [1, 1, 0],
                    }}
                    transition={{
                      duration: 1.45,
                      delay: i * 0.025,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`absolute w-3.5 h-2.5 rounded-full ${v.color} shadow-[0_0_12px_rgba(255,232,120,0.9)]`}
                  />
                ))}

                <motion.div
                  initial={{ y: 110, scale: 0.65, rotate: -6, opacity: 0 }}
                  animate={{
                    y: [85, -14, -26, -34],
                    scale: [0.72, 1.28, 1.22, 1.05],
                    rotate: [-5, 1.5, -1, 0],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    duration: 1.75,
                    times: [0, 0.22, 0.72, 1],
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mythic-card-frame rounded-[16px] p-1.5 w-[154px] sm:w-[162px] shadow-2xl border-2 border-[#fff6c2]"
                >
                  <div className="relative rounded-[10px] overflow-hidden border border-[#b57f1b] bg-[#fff8de]">
                    <div className="mythic-foil-sheen pointer-events-none absolute inset-0 z-10" />
                    <div className="aspect-[4/3] w-full">
                      <CardArtwork cardId={fx.cardId} />
                    </div>
                    <div className="px-2 py-1.5 text-center font-display font-bold text-xs text-[#172c1f] truncate bg-gradient-to-r from-[#fff3c2] via-[#e2f7eb] to-[#ffe699]">
                      {def.name}
                    </div>
                  </div>
                </motion.div>

                <motion.span
                  initial={{ opacity: 0, y: 16, scale: 0.85 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    scale: [0.88, 1.1, 1.04, 0.98],
                    y: [6, -16, -24, -32],
                  }}
                  transition={{ duration: 1.72, times: [0, 0.18, 0.78, 1], ease: [0.22, 1, 0.36, 1] }}
                  className="mt-2 px-4 sm:px-5 py-2 rounded-2xl bg-[#112419]/95 border-2 border-[#ffd65c] font-display font-bold text-base sm:text-2xl tracking-wide text-[#ffe685] drop-shadow-[0_6px_18px_rgba(0,0,0,0.95)] text-center max-w-[90vw]"
                >
                  {label}
                </motion.span>
              </motion.div>
            );
          }

          if (isTeorema) {
            return (
              <motion.div
                key={fx.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.68, times: [0, 0.1, 0.82, 1], ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col items-center justify-center"
              >
                <motion.div
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={{ scale: [0.35, 2.1, 3.6], opacity: [0, 0.92, 0] }}
                  transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-52 h-52 rounded-full bg-[radial-gradient(circle,rgba(255,243,180,0.78)_0%,rgba(145,247,232,0.55)_42%,rgba(208,162,255,0.3)_72%,transparent_100%)] blur-xl"
                />

                <motion.div
                  initial={{ scale: 0.35, rotate: 0, opacity: 0 }}
                  animate={{ scale: [0.45, 1.45, 2.0], rotate: prefersReducedMotion ? 0 : 140, opacity: [0, 0.9, 0] }}
                  transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-76 h-76 rounded-full"
                  style={{
                    background:
                      'repeating-conic-gradient(from 0deg, rgba(255,235,160,0.48) 0deg 10deg, transparent 10deg 28deg, rgba(135,247,232,0.38) 28deg 38deg, transparent 38deg 58deg)',
                    maskImage: 'radial-gradient(circle, black 20%, transparent 72%)',
                    WebkitMaskImage: 'radial-gradient(circle, black 20%, transparent 72%)',
                  }}
                />

                {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
                  const rad = (deg * Math.PI) / 180;
                  const sx = Math.cos(rad) * 210;
                  const sy = Math.sin(rad) * 140;
                  return (
                    <motion.span
                      key={`steal-${idx}`}
                      initial={{ x: sx, y: sy, scale: 1.2, opacity: 0 }}
                      animate={{
                        x: [sx, sx * 0.35, 0],
                        y: [sy, sy * 0.35, 0],
                        scale: [1.1, 1.4, 0.2],
                        opacity: [0, 0.95, 0],
                      }}
                      transition={{ duration: 0.85, delay: 0.06 + idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute w-3.5 h-3.5 rounded-full bg-[#9af7e6] shadow-[0_0_14px_rgba(154,247,230,0.95)]"
                    />
                  );
                })}

                <motion.div
                  initial={{ scale: 0.35, opacity: 1 }}
                  animate={{ scale: 3.2, opacity: 0 }}
                  transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-44 h-44 rounded-full border-[3px] border-[#9cf7ea]"
                />
                <motion.div
                  initial={{ scale: 0.3, opacity: 0.95 }}
                  animate={{ scale: 3.8, opacity: 0 }}
                  transition={{ duration: 1.42, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-44 h-44 rounded-full border-[3px] border-[#ffe37e]"
                />
                <motion.div
                  initial={{ scale: 0.25, opacity: 0.9 }}
                  animate={{ scale: 4.3, opacity: 0 }}
                  transition={{ duration: 1.56, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-44 h-44 rounded-full border-2 border-[#d4a6ff]"
                />

                {[...PARTICLE_VECTORS, ...TEOREMA_EXTRA_VECTORS].map((v, i) => (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0.5, rotate: 0, opacity: 0 }}
                    animate={{
                      x: v.x,
                      y: v.y,
                      scale: [0.6, v.scale * 0.85, 0],
                      rotate: v.rot,
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: 1.35,
                      delay: 0.12 + i * 0.02,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`absolute w-3.5 h-2.5 rounded-full ${
                      'color' in v ? v.color : 'bg-[#ffe885]'
                    } shadow-[0_0_10px_rgba(255,244,184,0.85)]`}
                  />
                ))}

                <motion.div
                  initial={{ y: 110, scale: 0.7, rotate: -7, opacity: 0 }}
                  animate={{
                    y: [85, -14, -26, -34],
                    scale: [0.78, 1.24, 1.18, 1.02],
                    rotate: [-4, 2, -1, 0],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    duration: 1.62,
                    times: [0, 0.22, 0.74, 1],
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="holo-card-frame rounded-[16px] p-1.5 w-[150px] sm:w-[158px] shadow-2xl border-2 border-[#fff4bd]"
                >
                  <div className="relative rounded-[10px] overflow-hidden border border-[#8e74b8] bg-[#fbf5df]">
                    <div className="holo-foil-sheen pointer-events-none absolute inset-0 z-10" />
                    <div className="aspect-[4/3] w-full">
                      <CardArtwork cardId={fx.cardId} />
                    </div>
                    <div className="px-2 py-1.5 text-center font-display font-bold text-xs text-[#211b33] truncate bg-gradient-to-r from-[#fff3cf] via-[#e4fbf6] to-[#f4e5ff]">
                      {def.name}
                    </div>
                  </div>
                </motion.div>

                <motion.span
                  initial={{ opacity: 0, y: 16, scale: 0.85 }}
                  animate={{ opacity: [0, 1, 1, 0], scale: [0.9, 1.1, 1.04, 0.98], y: [4, -14, -22, -30] }}
                  transition={{ duration: 1.58, times: [0, 0.18, 0.78, 1], ease: [0.22, 1, 0.36, 1] }}
                  className="mt-2 px-4 py-1.5 rounded-xl bg-[#1a1529]/92 border border-[#9cf7ea]/85 font-display font-bold text-base sm:text-2xl tracking-wide text-[#fff7d1] drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)] text-center max-w-[90vw]"
                >
                  {label}
                </motion.span>
              </motion.div>
            );
          }

          // Effetti specifici per archetipo di carta regolare
          return (
            <motion.div
              key={fx.id}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative flex flex-col items-center justify-center"
            >
              {/* 1. Colonna laser solare per Il Raggio */}
              {archetype === 'beamStrike' && (
                <>
                  <motion.div
                    initial={{ scaleY: 0, scaleX: 0.3, opacity: 0 }}
                    animate={{ scaleY: [0.2, 1.2, 1], scaleX: [0.35, 1.35, 0], opacity: [0, 0.95, 0] }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute -top-48 w-24 h-[480px] rounded-full bg-gradient-to-b from-transparent via-[#ffb366]/85 to-[#fff2a8]/15 blur-md"
                  />
                  <motion.div
                    initial={{ scaleX: 0.2, opacity: 0.95 }}
                    animate={{ scaleX: 3.4, opacity: 0 }}
                    transition={{ duration: 0.58, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute w-32 h-2 rounded-full bg-gradient-to-r from-transparent via-[#ffe08a] to-transparent blur-[2px]"
                  />
                </>
              )}

              {/* 2. Impatto cinetico a spirale per Il Trapano */}
              {archetype === 'drillImpact' && (
                <>
                  <motion.div
                    initial={{ rotate: 0, scale: 0.4, opacity: 0.95 }}
                    animate={{ rotate: prefersReducedMotion ? 0 : 220, scale: 2.35, opacity: 0 }}
                    transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute w-44 h-44 rounded-full border-[4px] border-dashed border-[#ffa25c]"
                  />
                  <motion.div
                    initial={{ scale: 0.3, opacity: 0.9 }}
                    animate={{ scale: [0.5, 2.5], opacity: [0.95, 0] }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="absolute w-36 h-36 rounded-full bg-[radial-gradient(circle,rgba(255,190,110,0.8)_0%,transparent_72%)] blur-md"
                  />
                </>
              )}

              {/* 3. Bolle iridescenti per La Schiuma */}
              {archetype === 'bubbleBurst' &&
                BUBBLE_VECTORS.map((b, idx) => (
                  <motion.span
                    key={`bbl-${idx}`}
                    initial={{ x: b.x * 0.25, y: 36, scale: 0.4, opacity: 0.95 }}
                    animate={{ x: b.x, y: b.y, scale: [0.6, 1.2, 0.2], opacity: [0.95, 0.85, 0] }}
                    transition={{ duration: 0.72, delay: b.delay, ease: [0.22, 1, 0.36, 1] }}
                    className={`absolute rounded-full ${b.size} bg-[#d8fffb]/35 border-2 border-[#9cf5ec] shadow-[inset_0_0_8px_rgba(255,255,255,0.6)]`}
                  />
                ))}

              {/* 4. Scudo geometrico rotante per difese & strutture */}
              {archetype === 'shieldFortress' && (
                <motion.div
                  initial={{ scale: 0.5, rotate: -15, opacity: 0.95 }}
                  animate={{ scale: 2.1, rotate: 15, opacity: 0 }}
                  transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute w-40 h-40 rounded-3xl border-[3px] ${palette.ring}`}
                />
              )}

              {/* 5. Aura floreale per Giglio e ciclo */}
              {archetype === 'petalBloom' && fx.cardId === 'giglio' && (
                <motion.div
                  initial={{ scale: 0.35, rotate: 0, opacity: 0 }}
                  animate={{ scale: [0.5, 1.8, 2.2], rotate: prefersReducedMotion ? 0 : 90, opacity: [0, 0.9, 0] }}
                  transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-64 h-64 rounded-full"
                  style={{
                    background:
                      'repeating-conic-gradient(from 0deg, rgba(255,235,148,0.45) 0deg 14deg, transparent 14deg 36deg)',
                    maskImage: 'radial-gradient(circle, black 22%, transparent 72%)',
                    WebkitMaskImage: 'radial-gradient(circle, black 22%, transparent 72%)',
                  }}
                />
              )}

              {/* Glow morbido centrale */}
              <motion.div
                initial={{ scale: 0.38, opacity: 0.92 }}
                animate={{ scale: 2.7, opacity: 0 }}
                transition={{ duration: 0.66, ease: [0.16, 1, 0.3, 1] }}
                style={{ backgroundColor: palette.glow }}
                className="absolute w-40 h-40 rounded-full blur-xl"
              />

              {/* Onde concentriche */}
              <motion.div
                initial={{ scale: 0.4, opacity: 0.95 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute w-40 h-40 rounded-full border-[3px] ${palette.ring}`}
              />

              {palette.doubleRing && (
                <motion.div
                  initial={{ scale: 0.28, opacity: 0.88 }}
                  animate={{ scale: 3.0, opacity: 0 }}
                  transition={{ duration: 0.74, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute w-40 h-40 rounded-full border-2 ${palette.ring}`}
                />
              )}

              {archetype !== 'bubbleBurst' &&
                PARTICLE_VECTORS.map((v, i) => (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0.55, rotate: 0, opacity: 1 }}
                    animate={{
                      x: v.x,
                      y: v.y,
                      scale: [0.7, v.scale * 0.75, 0],
                      rotate: v.rot,
                      opacity: [1, 0.9, 0],
                    }}
                    transition={{
                      duration: 0.68,
                      delay: i * 0.014,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`absolute ${
                      archetype === 'petalBloom'
                        ? 'w-3.5 h-2 rounded-full'
                        : archetype === 'drillImpact' || archetype === 'beamStrike'
                        ? 'w-3 h-1.5 rounded-sm'
                        : 'w-2.5 h-2.5 rounded-full'
                    } ${palette.particle} shadow-[0_0_8px_rgba(255,255,255,0.45)]`}
                  />
                ))}

              {/* Carta giocata con movimento elastico di lancio & micro-oscillazione */}
              <motion.div
                initial={
                  archetype === 'drillImpact' || fx.cardId === 'edificio'
                    ? { y: -70, scale: 1.15, rotate: 4, opacity: 0.98 }
                    : { y: 98, scale: 0.82, rotate: -7, opacity: 0.98 }
                }
                animate={{
                  y: [archetype === 'drillImpact' || fx.cardId === 'edificio' ? -10 : -16, -24, -32],
                  scale: [1.14, 1.06, 0.94],
                  rotate: [0, 1.5, -1],
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: 0.7,
                  times: [0, 0.52, 1],
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="rounded-[13px] bg-[#f4ebd6] p-1.5 w-[124px] sm:w-[132px] shadow-2xl border-2 border-[#d6c29b]"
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
                animate={{ opacity: [0, 1, 1, 0], scale: [0.9, 1.1, 1], y: [-12, -26, -34] }}
                transition={{ duration: 0.72, times: [0, 0.22, 0.74, 1], ease: [0.16, 1, 0.3, 1] }}
                className={`mt-1 px-3 py-1 rounded-xl bg-[#101812]/85 border border-white/15 font-display font-bold text-lg sm:text-2xl tracking-wide drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] ${palette.text}`}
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
