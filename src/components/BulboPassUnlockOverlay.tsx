import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Crown, Sparkles, Star } from 'lucide-react';
import type { BulboPassUnlockSummary } from '../hooks/usePlayerProfile';
import { CoinIcon } from './ProfileCosmetics';

interface BulboPassUnlockOverlayProps {
  summary: BulboPassUnlockSummary | null;
  onClose: () => void;
}

const PASS_PARTICLES = [
  { x: -240, y: -165, delay: 0.35, size: 'w-3.5 h-3.5', color: 'bg-[#ffe47a]' },
  { x: 240, y: -165, delay: 0.4, size: 'w-3 h-3', color: 'bg-[#6ef29e]' },
  { x: -280, y: 15, delay: 0.45, size: 'w-3.5 h-3.5', color: 'bg-[#fff6c4]' },
  { x: 280, y: 15, delay: 0.48, size: 'w-3 h-3', color: 'bg-[#ffd257]' },
  { x: -210, y: 190, delay: 0.52, size: 'w-3 h-3', color: 'bg-[#6ef29e]' },
  { x: 210, y: 190, delay: 0.56, size: 'w-3.5 h-3.5', color: 'bg-[#ffe47a]' },
  { x: 0, y: -245, delay: 0.38, size: 'w-4 h-4', color: 'bg-[#fff9d6]' },
  { x: 0, y: 235, delay: 0.6, size: 'w-3.5 h-3.5', color: 'bg-[#6ef29e]' },
  { x: -135, y: -220, delay: 0.42, size: 'w-2.5 h-2.5', color: 'bg-[#ffd257]' },
  { x: 135, y: -220, delay: 0.46, size: 'w-2.5 h-2.5', color: 'bg-[#6ef29e]' },
  { x: -140, y: 225, delay: 0.58, size: 'w-3 h-3', color: 'bg-[#ffe685]' },
  { x: 140, y: 225, delay: 0.62, size: 'w-2.5 h-2.5', color: 'bg-[#fff4be]' },
  { x: -255, y: -80, delay: 0.85, size: 'w-3 h-3', color: 'bg-[#9effbe]' },
  { x: 255, y: -80, delay: 0.88, size: 'w-3 h-3', color: 'bg-[#ffe47a]' },
  { x: -220, y: 110, delay: 0.92, size: 'w-2.5 h-2.5', color: 'bg-[#fff4be]' },
  { x: 220, y: 110, delay: 0.95, size: 'w-2.5 h-2.5', color: 'bg-[#6ef29e]' },
  { x: -75, y: -235, delay: 1.0, size: 'w-3 h-3', color: 'bg-[#ffd257]' },
  { x: 75, y: -235, delay: 1.04, size: 'w-3 h-3', color: 'bg-[#9effbe]' },
];

const SECOND_WAVE_EMBERS = [
  { x: -195, y: -135, delay: 1.35, color: 'bg-[#fff3b3]' },
  { x: 195, y: -135, delay: 1.38, color: 'bg-[#6ef2b4]' },
  { x: -225, y: 65, delay: 1.42, color: 'bg-[#ffd257]' },
  { x: 225, y: 65, delay: 1.45, color: 'bg-[#9effbe]' },
  { x: 0, y: -210, delay: 1.48, color: 'bg-[#ffe47a]' },
  { x: 0, y: 210, delay: 1.52, color: 'bg-[#6ef2b4]' },
];

export const BulboPassUnlockOverlay: React.FC<BulboPassUnlockOverlayProps> = ({
  summary,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [revealStage, setRevealStage] = useState<'awakening' | 'crest' | 'complete'>('awakening');

  useEffect(() => {
    if (!summary) {
      setRevealStage('awakening');
      return;
    }
    if (prefersReducedMotion) {
      setRevealStage('complete');
      return;
    }
    setRevealStage('awakening');
    const t1 = window.setTimeout(() => setRevealStage('crest'), 850);
    const t2 = window.setTimeout(() => setRevealStage('complete'), 2300);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [summary, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {summary && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Hai sbloccato il Pass del Bulbo!"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={() => {
            if (revealStage === 'complete') onClose();
          }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-black/92 backdrop-blur-md overflow-hidden"
        >
          {/* Container multi-tremore sismico (Fase 1 e Fase 2) */}
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    x: [0, -10, 10, -8, 8, -4, 4, 0, -12, 12, -9, 9, -5, 5, -2, 2, 0],
                    y: [0, 6, -6, 4, -4, 2, -2, 0, 8, -8, 5, -5, 3, -3, 1, -1, 0],
                  }
            }
            transition={{
              duration: 1.85,
              times: [
                0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.36, 0.48, 0.54, 0.6, 0.66, 0.74, 0.82, 0.9,
                0.95, 1,
              ],
              ease: 'easeOut',
            }}
            className="relative flex flex-col items-center justify-center w-full max-w-xl"
          >
            {/* Colonna verticale di luce imperiale in ascesa */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0.08, scaleY: 0, opacity: 0 }}
              animate={{
                scaleX: [0.1, 1.35, 0.7, 0],
                scaleY: [0.2, 1.3, 1.5, 1.8],
                opacity: [0, 0.9, 0.55, 0],
              }}
              transition={{ duration: 2.3, times: [0, 0.28, 0.7, 1], ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none fixed inset-y-0 w-44 sm:w-56 bg-gradient-to-b from-transparent via-[#ffe88c]/55 to-transparent blur-2xl"
            />

            {/* Doppio Flash iniziale + secondo impulso */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0.95, scale: 0.25 }}
              animate={{ opacity: [0.95, 0, 0.85, 0], scale: [0.35, 2.9, 0.6, 3.6] }}
              transition={{ duration: 1.75, times: [0, 0.42, 0.48, 1], ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(255,248,200,0.95)_0%,rgba(110,242,158,0.52)_50%,transparent_78%)] blur-xl"
            />

            {/* Bagliore botanico-dorato continuo */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.35, opacity: 0 }}
              animate={{ scale: [0.5, 1.35, 1.25], opacity: [0, 0.95, 0.85] }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute w-[560px] sm:w-[680px] h-[560px] sm:h-[680px] rounded-full bg-[radial-gradient(circle,rgba(255,214,92,0.4)_0%,rgba(110,242,158,0.24)_45%,transparent_75%)] blur-2xl"
            />

            {/* Doppi fasci di luce controrotanti */}
            <motion.div
              aria-hidden="true"
              initial={{ rotate: 0, scale: 0.45, opacity: 0 }}
              animate={{
                rotate: prefersReducedMotion ? 0 : 360,
                scale: 1.22,
                opacity: 0.78,
              }}
              transition={{
                rotate: { duration: 18, repeat: Infinity, ease: 'linear' },
                scale: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.7 },
              }}
              className="pointer-events-none absolute w-[620px] sm:w-[740px] h-[620px] sm:h-[740px] rounded-full"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgba(255,222,110,0.36) 0deg 8deg, transparent 8deg 24deg, rgba(110,242,158,0.26) 24deg 32deg, transparent 32deg 48deg)',
                maskImage: 'radial-gradient(circle, black 16%, transparent 69%)',
                WebkitMaskImage: 'radial-gradient(circle, black 16%, transparent 69%)',
              }}
            />
            <motion.div
              aria-hidden="true"
              initial={{ rotate: 0, scale: 0.4, opacity: 0 }}
              animate={{
                rotate: prefersReducedMotion ? 0 : -360,
                scale: 1.08,
                opacity: 0.5,
              }}
              transition={{
                rotate: { duration: 24, repeat: Infinity, ease: 'linear' },
                scale: { duration: 1.35, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.9, delay: 0.2 },
              }}
              className="pointer-events-none absolute w-[540px] h-[540px] rounded-full"
              style={{
                background:
                  'repeating-conic-gradient(from 15deg, rgba(255,244,184,0.28) 0deg 6deg, transparent 6deg 30deg)',
                maskImage: 'radial-gradient(circle, black 22%, transparent 68%)',
                WebkitMaskImage: 'radial-gradient(circle, black 22%, transparent 68%)',
              }}
            />

            {/* Quattro onde d'urto scaglionate */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.25, opacity: 1 }}
              animate={{ scale: 3.1, opacity: 0 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute w-56 h-56 rounded-full border-[3px] border-[#ffd65c]"
            />
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.2, opacity: 0.95 }}
              animate={{ scale: 3.6, opacity: 0 }}
              transition={{ duration: 1.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute w-56 h-56 rounded-full border-[3px] border-[#6ef29e]"
            />
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.2, opacity: 0.95 }}
              animate={{ scale: 4.1, opacity: 0 }}
              transition={{ duration: 1.8, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute w-56 h-56 rounded-full border-[3px] border-[#ffe894]"
            />
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.25, opacity: 0.88 }}
              animate={{ scale: 4.5, opacity: 0 }}
              transition={{ duration: 1.9, delay: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute w-56 h-56 rounded-full border-2 border-[#9effbe]"
            />

            {/* Particelle esplosive ondata 1 e ondata 2 */}
            {PASS_PARTICLES.map((p, idx) => (
              <motion.span
                key={`p1-${idx}`}
                aria-hidden="true"
                initial={{ x: 0, y: 0, scale: 0.1, opacity: 0 }}
                animate={{ x: p.x, y: p.y, scale: [0.6, 1.45, 0], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.65, delay: p.delay, ease: [0.22, 1, 0.36, 1] }}
                className={`pointer-events-none absolute rounded-full ${p.size} ${p.color} shadow-[0_0_14px_rgba(255,232,120,0.95)]`}
              />
            ))}

            {SECOND_WAVE_EMBERS.map((p, idx) => (
              <motion.span
                key={`p2-${idx}`}
                aria-hidden="true"
                initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                animate={{ x: p.x, y: p.y, scale: [0.5, 1.6, 0], opacity: [0, 1, 0] }}
                transition={{ duration: 1.6, delay: p.delay, ease: [0.22, 1, 0.36, 1] }}
                className={`pointer-events-none absolute w-3 h-3 rotate-45 ${p.color} shadow-[0_0_14px_rgba(110,242,180,0.9)]`}
              />
            ))}

            {/* Emblema / Card Imperiale Centrale */}
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.45, y: 60, opacity: 0, rotateX: 22 }}
              animate={{
                scale: [0.5, 1.07, 1],
                y: [50, -8, 0],
                opacity: [0, 1, 1],
                rotateX: [18, -3, 0],
              }}
              exit={{ scale: 0.88, y: 20, opacity: 0 }}
              transition={{ duration: 1.35, delay: 0.55, times: [0, 0.62, 1], ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full rounded-[24px] p-2 sm:p-2.5 bg-gradient-to-br from-[#ffe88c] via-[#6ef29e] to-[#f0b429] shadow-[0_28px_80px_rgba(0,0,0,0.92),0_0_52px_rgba(255,214,92,0.45)]"
            >
              <div className="relative overflow-hidden rounded-[17px] bg-gradient-to-b from-[#173323] via-[#11241a] to-[#1a150b] border border-[#ffd65c]/70 px-4 sm:px-7 py-6 sm:py-7 text-center flex flex-col items-center gap-4">
                {/* Riflesso metallico diagonale */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-140%', '220%'] }}
                    transition={{
                      duration: 2.2,
                      delay: 1.2,
                      repeat: Infinity,
                      repeatDelay: 2.6,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute inset-y-0 w-28 bg-gradient-to-r from-transparent via-white/18 to-transparent skew-x-[-20deg]"
                  />
                )}

                {/* Stemma rotante + Corona */}
                <div className="relative flex items-center justify-center">
                  <motion.div
                    aria-hidden="true"
                    animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                    transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                    className="absolute w-24 h-24 rounded-full border-2 border-dashed border-[#ffd65c]/55"
                  />
                  <motion.div
                    initial={{ scale: 0, rotate: -35 }}
                    animate={{ scale: [0, 1.22, 1], rotate: [-35, 6, 0] }}
                    transition={{
                      duration: 0.9,
                      delay: 0.85,
                      times: [0, 0.6, 1],
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative w-18 h-18 rounded-2xl bg-gradient-to-br from-[#ffe485] via-[#ffd65c] to-[#c98718] text-[#142419] border-2 border-[#fff9db] flex items-center justify-center shadow-[0_0_30px_rgba(255,214,92,0.68)]"
                  >
                    <Crown className="w-10 h-10" />
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 1.25 }}
                  className="space-y-2"
                >
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#244633] border border-[#6ef29e]/70 text-[#a8ffca] text-[11px] font-mono-num font-bold tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-[#ffd65c]" />
                    STAGIONE IMPERIALE · 30 LIVELLI
                  </div>
                  <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#ffeb9e] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] leading-tight">
                    Hai sbloccato il Pass del Bulbo!
                  </h2>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.75 }}
                  className="w-full"
                >
                  {summary.unlockedTiers.length > 0 ? (
                    <div className="w-full rounded-xl bg-[#0c1811]/90 border border-[#b8893f]/65 p-3.5 space-y-2.5 text-left">
                      <div className="flex items-center justify-between gap-2 text-xs font-display font-bold text-[#a8ffca]">
                        <span className="inline-flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 text-[#ffd65c] fill-current" />
                          Ricompense ottenute subito (Liv. 1–{summary.reachedLevel})
                        </span>
                        {summary.coinsAwarded > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#ffe47a] font-mono-num">
                            <CoinIcon className="w-3.5 h-3.5" />+{summary.coinsAwarded}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto botanical-scroll">
                        {summary.unlockedTiers.map((t, idx) => (
                          <motion.div
                            key={t.level}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 1.85 + Math.min(idx, 8) * 0.06 }}
                            className="flex items-center gap-2 rounded-lg bg-[#1a2f22] border border-[#6ef29e]/35 px-2.5 py-1.5 text-xs text-[#f2f7ec]"
                          >
                            <span className="font-mono-num font-bold text-[#ffd65c]">
                              Lv.{t.level}
                            </span>
                            <span className="truncate font-semibold">{t.title}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-[#d4e8d2] max-w-md mx-auto">
                      Tutti i 30 livelli imperiali sono ora attivi: ogni partita vinta o completata ti
                      porterà nuovi cosmetici e Semi d’Oro!
                    </p>
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 2.35 }}
                >
                  <motion.button
                    type="button"
                    onClick={onClose}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.96 }}
                    className="min-h-[48px] px-8 py-2.5 rounded-xl bg-gradient-to-r from-[#ffd65c] via-[#ffe685] to-[#6ef29e] text-[#112217] font-display font-bold text-base shadow-[0_12px_30px_rgba(255,214,92,0.5)] cursor-pointer"
                  >
                    Fantastico!
                  </motion.button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
