import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Crown, Hexagon, Sparkles } from 'lucide-react';
import { GameCard } from './GameCard';

export type RareCardRevealId = 'teorema_dasti' | 'seme_eterno' | 'token_dasti';

interface TeoremaDrawOverlayProps {
  cardId: RareCardRevealId | null;
  onClose: () => void;
}

const BURST_PARTICLES = [
  { x: -165, y: -115, delay: 0.05, size: 'w-3 h-3', holo: 'bg-[#fff2a6]', mythic: 'bg-[#ffe47a]', token: 'bg-[#42e8ff]' },
  { x: 165, y: -115, delay: 0.08, size: 'w-2.5 h-2.5', holo: 'bg-[#8bf7e8]', mythic: 'bg-[#6ef2b4]', token: 'bg-[#ffe169]' },
  { x: -195, y: 15, delay: 0.11, size: 'w-3 h-3', holo: 'bg-[#d9b2ff]', mythic: 'bg-[#fff4c2]', token: 'bg-[#42e8ff]' },
  { x: 195, y: 15, delay: 0.13, size: 'w-3 h-3', holo: 'bg-[#ffe078]', mythic: 'bg-[#6ef2b4]', token: 'bg-[#ffe169]' },
  { x: -145, y: 145, delay: 0.16, size: 'w-2.5 h-2.5', holo: 'bg-[#8bf7e8]', mythic: 'bg-[#ffd257]', token: 'bg-[#ffe169]' },
  { x: 145, y: 145, delay: 0.18, size: 'w-3 h-3', holo: 'bg-[#d9b2ff]', mythic: 'bg-[#6ef2b4]', token: 'bg-[#42e8ff]' },
  { x: 0, y: -185, delay: 0.04, size: 'w-3.5 h-3.5', holo: 'bg-[#fff4c2]', mythic: 'bg-[#fffbe0]', token: 'bg-[#fffbe0]' },
  { x: -85, y: -165, delay: 0.09, size: 'w-2 h-2', holo: 'bg-[#a6fff1]', mythic: 'bg-[#7cf7b8]', token: 'bg-[#42e8ff]' },
  { x: 85, y: -165, delay: 0.12, size: 'w-2 h-2', holo: 'bg-[#ffd76b]', mythic: 'bg-[#ffe078]', token: 'bg-[#ffe169]' },
  { x: -95, y: 175, delay: 0.14, size: 'w-2.5 h-2.5', holo: 'bg-[#ffe699]', mythic: 'bg-[#ffe699]', token: 'bg-[#42e8ff]' },
  { x: 95, y: 175, delay: 0.17, size: 'w-2.5 h-2.5', holo: 'bg-[#a6fff1]', mythic: 'bg-[#6ef2b4]', token: 'bg-[#ffe169]' },
  { x: 0, y: 185, delay: 0.15, size: 'w-3 h-3', holo: 'bg-[#8bf7e8]', mythic: 'bg-[#ffd257]', token: 'bg-[#42e8ff]' },
];

export const TeoremaDrawOverlay: React.FC<TeoremaDrawOverlayProps> = ({ cardId, onClose }) => {
  const isMythic = cardId === 'seme_eterno';
  const isToken = cardId === 'token_dasti';

  return (
    <AnimatePresence>
      {cardId && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={
            isToken
              ? 'Ritrovamento Carta Mitica Suprema Il Token del Dasti'
              : isMythic
              ? 'Ritrovamento Carta Mitica Suprema Il Seme Eterno'
              : 'Ritrovamento Carta Rara Il Teorema di Dasti'
          }
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/86 backdrop-blur-md overflow-hidden"
        >
          {/* Tremore all'apparizione della carta rara */}
          <motion.div
            animate={
              isToken || isMythic
                ? { x: [0, -7, 7, -4, 4, -2, 2, 0], y: [0, 4, -4, 2, -2, 0] }
                : { x: [0, -4, 4, -2, 2, 0], y: [0, 2, -2, 0] }
            }
            transition={{ duration: isToken || isMythic ? 0.52 : 0.38, ease: 'easeOut' }}
            className="relative flex items-center justify-center w-full"
          >
            {/* Ambient radial aura */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.35, opacity: 0 }}
              animate={{ scale: isToken || isMythic ? 1.42 : 1.25, opacity: 0.92 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-none absolute w-[560px] h-[560px] rounded-full blur-2xl ${
                isToken
                  ? 'bg-[radial-gradient(circle,rgba(66,232,255,0.42)_0%,rgba(255,222,92,0.34)_44%,rgba(20,184,166,0.18)_68%,transparent_78%)]'
                  : isMythic
                  ? 'bg-[radial-gradient(circle,rgba(255,226,105,0.44)_0%,rgba(110,242,180,0.28)_42%,rgba(255,180,45,0.16)_68%,transparent_78%)]'
                  : 'bg-[radial-gradient(circle,rgba(166,255,241,0.34)_0%,rgba(255,222,120,0.22)_38%,rgba(212,168,255,0.16)_64%,transparent_76%)]'
              }`}
            />

            {/* Slow rotating rays */}
            <motion.div
              aria-hidden="true"
              initial={{ rotate: 0, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 360, scale: isToken || isMythic ? 1.24 : 1.1, opacity: isToken || isMythic ? 0.7 : 0.55 }}
              transition={{
                rotate: { duration: isToken || isMythic ? 14 : 18, repeat: Infinity, ease: 'linear' },
                scale: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
                opacity: { duration: 0.5 },
              }}
              className="pointer-events-none absolute w-[600px] h-[600px] rounded-full"
              style={{
                background: isToken
                  ? 'repeating-conic-gradient(from 0deg, rgba(66,232,255,0.36) 0deg 9deg, transparent 9deg 24deg, rgba(255,225,105,0.28) 24deg 32deg, transparent 32deg 48deg)'
                  : isMythic
                  ? 'repeating-conic-gradient(from 0deg, rgba(255,226,112,0.34) 0deg 9deg, transparent 9deg 24deg, rgba(110,242,180,0.26) 24deg 32deg, transparent 32deg 48deg)'
                  : 'repeating-conic-gradient(from 0deg, rgba(255,235,160,0.26) 0deg 10deg, transparent 10deg 26deg, rgba(135,247,232,0.2) 26deg 34deg, transparent 34deg 52deg)',
                maskImage: 'radial-gradient(circle, black 18%, transparent 68%)',
                WebkitMaskImage: 'radial-gradient(circle, black 18%, transparent 68%)',
              }}
            />

            {/* Expanding shockwave rings */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.3, opacity: 0.95 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{ duration: 1.65, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-none absolute w-56 h-56 rounded-full border-2 ${
                isToken ? 'border-[#42e8ff]' : isMythic ? 'border-[#ffd65c]' : 'border-[#a6fff1]'
              }`}
            />
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.25, opacity: 0.9 }}
              animate={{ scale: 3.4, opacity: 0 }}
              transition={{ duration: 1.88, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-none absolute w-56 h-56 rounded-full border-2 ${
                isToken ? 'border-[#ffe169]' : isMythic ? 'border-[#6ef2b4]' : 'border-[#ffe28a]'
              }`}
            />
            {(isMythic || isToken) && (
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.2, opacity: 0.85 }}
                animate={{ scale: 4.0, opacity: 0 }}
                transition={{ duration: 2.1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute w-56 h-56 rounded-full border-2 border-[#fff7c2]"
              />
            )}

            {/* Burst particles */}
            {BURST_PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
                animate={{
                  x: isToken || isMythic ? p.x * 1.2 : p.x * 1.05,
                  y: isToken || isMythic ? p.y * 1.2 : p.y * 1.05,
                  scale: [0.65, 1.4, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 1.65, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
                className={`pointer-events-none absolute rounded-full ${p.size} ${
                  isToken ? p.token : isMythic ? p.mythic : p.holo
                } shadow-[0_0_12px_rgba(255,240,180,0.9)]`}
              />
            ))}

            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 42, scale: 0.68, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 24, scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="relative z-10 flex flex-col items-center gap-3.5 max-w-md w-full text-center"
            >
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-mono-num font-bold tracking-wider shadow-lg border ${
                  isToken
                    ? 'bg-[#091b22]/95 border-[#42e8ff] text-[#ffe169]'
                    : isMythic
                    ? 'bg-[#13261b]/95 border-[#ffd65c] text-[#ffe685]'
                    : 'bg-[#211b33]/95 border-[#9af7e6]/80 text-[#a6fff1]'
                }`}
              >
                {isToken ? (
                  <Hexagon className="w-3.5 h-3.5 text-[#42e8ff]" />
                ) : isMythic ? (
                  <Crown className="w-3.5 h-3.5 text-[#6ef2b4]" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#ffe68a]" />
                )}
                {isToken
                  ? 'TOKEN SUPREMO · RARO 1 SU 137 MILA'
                  : isMythic
                  ? 'CARTA MITICA SUPREMA · 1 SU 100 PESCATE'
                  : 'CARTA OLOGRAFICA RARA · 1 SU 40 PESCATE'}
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.16 }}
                className={`font-display font-bold text-2xl sm:text-3xl drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)] ${
                  isToken ? 'text-[#7cf6ff]' : isMythic ? 'text-[#ffe685]' : 'text-[#fff6d6]'
                }`}
              >
                {isToken
                  ? 'Il Token del Dasti!'
                  : isMythic
                  ? 'Il Seme Eterno!'
                  : 'Il Teorema di Dasti!'}
              </motion.h2>

              <motion.div
                initial={{ rotateY: -22, scale: 0.86 }}
                animate={{
                  rotateY: [-10, 6, 0],
                  y: [0, -7, 0],
                  scale: 1,
                }}
                transition={{
                  rotateY: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
                  scale: { duration: 0.55 },
                }}
                className="scale-[0.88] sm:scale-100"
              >
                <GameCard cardId={cardId} variant="full" />
              </motion.div>

              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className={`min-h-[46px] px-7 py-2.5 rounded-xl font-display font-bold text-base cursor-pointer ${
                  isToken
                    ? 'bg-gradient-to-r from-[#ffe169] via-[#42e8ff] to-[#ffd247] text-[#081a21] shadow-[0_10px_28px_rgba(66,232,255,0.45)]'
                    : isMythic
                    ? 'bg-gradient-to-r from-[#ffd65c] via-[#7cf7b8] to-[#ffc247] text-[#112217] shadow-[0_10px_28px_rgba(255,214,92,0.45)]'
                    : 'bg-gradient-to-r from-[#ffe082] via-[#a8f5e7] to-[#ffd269] text-[#1c1324] shadow-[0_8px_24px_rgba(166,255,241,0.35)]'
                }`}
              >
                Custodisci in Mano
              </motion.button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
