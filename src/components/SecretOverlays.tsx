import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Crown, Infinity as InfinityIcon, KeyRound, Sparkles, X, Zap } from 'lucide-react';
import { CoinIcon } from './ProfileCosmetics';

interface SecretCodeModalProps {
  isOpen: boolean;
  isLoggedIn: boolean;
  onClose: () => void;
  onRedeem: (code: string) => { ok: boolean; code?: 'bulbo' | 'admin67'; error?: string };
}

export const SecretCodeModal: React.FC<SecretCodeModalProps> = ({
  isOpen,
  isLoggedIn,
  onClose,
  onRedeem,
}) => {
  const [inputCode, setInputCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setInputCode('');
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onRedeem(inputCode);
    if (!res.ok) {
      setError(res.error || 'Codice non valido.');
      return;
    }
    setError(null);
    setInputCode('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-card-enter">
      <div className="wood-frame rounded-2xl p-1 max-w-md w-full shadow-2xl">
        <div className="parchment-surface rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#2c2112] via-[#3d2d18] to-[#2c2112] border-b border-[#b8893f]/45 text-[#fff4d1]">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#ffd257]" />
              <h2 className="font-display font-bold text-lg">Codici Segreti</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#24190d]/80 text-[#f5dfb3] hover:text-white cursor-pointer"
              aria-label="Chiudi finestra codici"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 text-[#2d2116]">
            <p className="text-xs sm:text-sm text-[#5c4630] leading-relaxed">
              Possiedi un codice segreto della Serra? Inseriscilo qui sotto per riscattare
              ricompense speciali sul tuo account.
            </p>

            {!isLoggedIn && (
              <div className="rounded-xl bg-amber-900/10 border border-amber-800/30 px-3 py-2 text-xs text-amber-950 font-semibold">
                Effettua prima l’accesso al tuo account per poter riscattare i codici.
              </div>
            )}

            <div>
              <label
                htmlFor="secret-code-input"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#6e5234] mb-1.5"
              >
                Codice
              </label>
              <input
                id="secret-code-input"
                type="text"
                value={inputCode}
                onChange={(e) => {
                  setInputCode(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Inserisci codice..."
                autoComplete="off"
                className="w-full rounded-xl bg-white/85 border-2 border-[#c2a472] px-3.5 py-2.5 text-sm font-bold text-[#2b1f14] placeholder:text-[#9c8462] focus:outline-none focus:border-[#9e6b20]"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-rose-900/12 border border-rose-700/35 px-3 py-2 text-xs font-bold text-rose-900">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#e3d2b0] hover:bg-[#d6c29a] text-[#4a3723] text-xs sm:text-sm font-bold cursor-pointer"
              >
                Annulla
              </button>
              <button
                type="submit"
                disabled={!isLoggedIn || !inputCode.trim()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#b87b1e] to-[#d99d34] hover:from-[#c78722] hover:to-[#e5aa3f] disabled:opacity-45 text-white text-xs sm:text-sm font-display font-bold shadow cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                Riscatta Codice
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

interface CodeRewardOverlayProps {
  unlockedCode: 'bulbo' | 'admin67' | null;
  onDismiss: () => void;
}

export const CodeRewardOverlay: React.FC<CodeRewardOverlayProps> = ({
  unlockedCode,
  onDismiss,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (!unlockedCode) return null;

  const isBulbo = unlockedCode === 'bulbo';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-hidden">
      {/* Radial burst backdrop */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1.08 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-none absolute inset-0 ${
          isBulbo
            ? 'bg-[radial-gradient(circle_at_50%_50%,rgba(255,214,82,0.34)_0%,rgba(148,96,18,0.16)_42%,transparent_75%)]'
            : 'bg-[radial-gradient(circle_at_50%_50%,rgba(216,112,255,0.4)_0%,rgba(130,22,120,0.2)_45%,transparent_78%)]'
        }`}
      />

      {/* Orbiting particles */}
      {!prefersReducedMotion &&
        Array.from({ length: 16 }).map((_, idx) => {
          const angle = (idx / 16) * Math.PI * 2;
          const dist = 140 + (idx % 3) * 55;
          return (
            <motion.div
              key={idx}
              initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
              animate={{
                x: Math.cos(angle) * dist,
                y: Math.sin(angle) * dist,
                scale: [0.3, 1.3, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 1.8,
                delay: (idx % 4) * 0.12,
                repeat: Infinity,
                repeatDelay: 0.4,
              }}
              className={`pointer-events-none absolute w-2.5 h-2.5 rounded-full ${
                isBulbo
                  ? idx % 2 === 0
                    ? 'bg-[#ffe066]'
                    : 'bg-[#7ef09c]'
                  : idx % 2 === 0
                  ? 'bg-[#e7a6ff]'
                  : 'bg-[#ffd257]'
              }`}
            />
          );
        })}

      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.68, y: 24 }}
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 1, scale: 1, y: 0, rotate: [0, -1.5, 1.5, 0] }
        }
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className={`relative z-10 max-w-md w-full rounded-3xl border-2 p-6 sm:p-8 text-center shadow-2xl ${
          isBulbo
            ? 'bg-gradient-to-b from-[#3d2911] via-[#281a0a] to-[#1a1106] border-[#ffd866] shadow-[0_0_60px_rgba(255,212,84,0.45)]'
            : 'bg-gradient-to-b from-[#360f5c] via-[#1f0738] to-[#120422] border-[#e7a6ff] shadow-[0_0_70px_rgba(206,96,255,0.55)]'
        }`}
      >
        <motion.div
          animate={prefersReducedMotion ? undefined : { scale: [1, 1.09, 1], rotate: [0, 4, -4, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className={`mx-auto mb-4 w-20 h-20 rounded-2xl border-2 flex items-center justify-center shadow-xl ${
            isBulbo
              ? 'bg-[#4f3412] border-[#ffe17a]'
              : 'bg-gradient-to-br from-[#621899] to-[#a62259] border-[#ffd257]'
          }`}
        >
          {isBulbo ? (
            <CoinIcon className="w-12 h-12" />
          ) : (
            <Crown className="w-11 h-11 text-[#ffe270]" />
          )}
        </motion.div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-display font-bold uppercase tracking-widest text-[#ffe89e] mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          {isBulbo ? 'Codice Riscattato' : 'Ascensione Admin'}
        </div>

        <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mb-2">
          {isBulbo ? '+3.000 Semi d’Oro!' : 'Account Admin · Archive'}
        </h2>

        {isBulbo ? (
          <p className="text-sm text-[#f4dfba] leading-relaxed mb-6">
            Il codice segreto <span className="font-bold text-[#ffd866]">bulbo</span> ha
            sprigionato un tesoro botanico: 3.000 Semi d’Oro sono stati aggiunti al tuo saldo!
          </p>
        ) : (
          <div className="space-y-2.5 text-left bg-black/30 border border-[#e7a6ff]/30 rounded-2xl p-3.5 mb-6 text-xs sm:text-sm text-[#f6e6ff]">
            <div className="flex items-center gap-2 font-semibold">
              <InfinityIcon className="w-4 h-4 text-[#ffd257] shrink-0" />
              <span>Monete infinite (∞) in Shop, Pass, Casse e Regali</span>
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <Crown className="w-4 h-4 text-[#e7a6ff] shrink-0" />
              <span>Icone, Avatar «Mario Archive» e Aspetto esclusivi sbloccati</span>
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <Zap className="w-4 h-4 text-[#ff82d6] shrink-0" />
              <span>Tasto speciale «Troll» sempre disponibile in partita!</span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onDismiss}
          className={`w-full py-3 rounded-xl font-display font-bold text-base shadow-lg cursor-pointer transition-transform active:scale-95 ${
            isBulbo
              ? 'bg-gradient-to-r from-[#e09d2c] to-[#f7ca4d] text-[#241604]'
              : 'bg-gradient-to-r from-[#b547ff] via-[#e2499a] to-[#ffd257] text-[#1d052e]'
          }`}
        >
          {isBulbo ? 'Fantastico!' : 'Entra come Admin'}
        </button>
      </motion.div>
    </div>
  );
};

interface AnimeTrollOverlayProps {
  visible: boolean;
  initiatorName: string;
  initiatorIsSelf: boolean;
  onComplete: () => void;
}

export const AnimeTrollOverlay: React.FC<AnimeTrollOverlayProps> = ({
  visible,
  initiatorName,
  initiatorIsSelf,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'charge' | 'transform' | 'climax'>('charge');
  const [canSkip, setCanSkip] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setPhase('charge');
    setCanSkip(false);
    const t1 = setTimeout(() => setPhase('transform'), 1250);
    const t2 = setTimeout(() => setPhase('climax'), 2300);
    const tSkip = setTimeout(() => setCanSkip(true), 2100);
    const tEnd = setTimeout(onComplete, 5800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(tSkip);
      clearTimeout(tEnd);
    };
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : phase === 'transform'
          ? {
              opacity: 1,
              x: [0, -14, 14, -10, 10, -5, 4, 0],
              y: [0, 8, -10, 7, -6, 3, 0],
            }
          : { opacity: 1, x: 0, y: 0 }
      }
      transition={{ duration: phase === 'transform' ? 0.55 : 0.35 }}
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center overflow-hidden bg-[#0a0214] p-4 select-none"
    >
      {/* Anime radial speedlines */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { rotate: [0, 360] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute -inset-40 opacity-50"
        style={{
          backgroundImage:
            'repeating-conic-gradient(from 0deg, rgba(215,96,255,0.28) 0deg 2deg, transparent 2deg 9deg, rgba(255,214,84,0.2) 9deg 10.5deg, transparent 10.5deg 18deg)',
        }}
      />

      {/* Crimson / Violet cosmic energy burst */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scale: phase === 'charge' ? [0.8, 1.05, 0.9] : [1, 1.35, 1.15],
                opacity: phase === 'charge' ? 0.6 : 0.9,
              }
        }
        transition={{ duration: 0.9, repeat: Infinity, repeatType: 'reverse' }}
        className="pointer-events-none absolute w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(235,98,255,0.52)_0%,rgba(145,24,185,0.34)_40%,transparent_72%)] blur-xl"
      />

      {/* White anime flash frame on transformation impact */}
      {phase === 'transform' && !prefersReducedMotion && (
        <motion.div
          initial={{ opacity: 0.95 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 bg-white z-30"
        />
      )}

      {/* Slanted Anime Katana / Energy Slashes */}
      {!prefersReducedMotion && phase !== 'charge' && (
        <>
          <motion.div
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: [0, 1.2, 1], opacity: [0, 1, 0.35] }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none absolute w-[130vw] h-1.5 bg-gradient-to-r from-transparent via-[#ffe270] to-transparent -rotate-12 shadow-[0_0_24px_#ffd257]"
          />
          <motion.div
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: [0, 1.2, 1], opacity: [0, 1, 0.35] }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="pointer-events-none absolute w-[130vw] h-1 bg-gradient-to-r from-transparent via-[#e782ff] to-transparent rotate-6 shadow-[0_0_24px_#d86eff]"
          />
        </>
      )}

      {/* Mario -> Mario Archive Anime Centerpiece SVG */}
      <div className="relative z-10 flex flex-col items-center max-w-2xl w-full">
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : phase === 'charge'
              ? { scale: [0.92, 1.02, 0.95], y: [0, -6, 0] }
              : { scale: [1.18, 1, 1.03, 1], y: [0, -8, 0] }
          }
          transition={{
            duration: phase === 'charge' ? 0.9 : 2.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative w-44 h-44 sm:w-56 sm:h-56 mb-4"
        >
          {/* Spiked anime aura SVG */}
          <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_0_30px_rgba(218,108,255,0.75)]" aria-hidden="true">
            <defs>
              <radialGradient id="archiveAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffe47a" />
                <stop offset="50%" stopColor="#d14eff" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>

            {/* Jagged Anime Aura Flame */}
            <path
              d="M110 8 L130 42 L172 22 L162 64 L206 78 L176 112 L208 148 L164 156 L170 198 L128 182 L110 212 L92 182 L50 198 L56 156 L12 148 L44 112 L14 78 L58 64 L48 22 L90 42 Z"
              fill="url(#archiveAura)"
              opacity={phase === 'charge' ? 0.45 : 0.92}
            />

            {/* Character Body / Cloak */}
            <path
              d="M64 190 Q110 144 156 190 Z"
              fill={phase === 'charge' ? '#2c4ca8' : '#5f0f7a'}
              stroke={phase === 'charge' ? '#f5d27a' : '#ffd86b'}
              strokeWidth="3"
            />
            <path d="M90 156 L110 178 L130 156" fill="none" stroke="#ffd86b" strokeWidth="3" />

            {/* Mario Head */}
            <circle
              cx="110"
              cy="112"
              r="40"
              fill="#f4c49c"
              stroke={phase === 'charge' ? '#3d1f0d' : '#2a0542'}
              strokeWidth="3"
            />

            {/* Iconic Cap transforming from Red -> Archive Crimson/Violet + Gold Sigil */}
            <path
              d="M64 96 Q110 42 156 96 L150 105 L70 105 Z"
              fill={phase === 'charge' ? '#d93025' : '#9c164b'}
              stroke="#ffd86b"
              strokeWidth="2.5"
            />
            <path
              d="M66 98 Q110 88 154 98"
              fill="none"
              stroke="#2a0a1e"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle
              cx="110"
              cy="75"
              r="14"
              fill={phase === 'charge' ? '#ffffff' : '#1b052b'}
              stroke="#ffd86b"
              strokeWidth="2"
            />
            <text
              x="110"
              y="81"
              textAnchor="middle"
              fill={phase === 'charge' ? '#d93025' : '#ffe47a'}
              fontSize="16"
              fontWeight="900"
              fontFamily="Fredoka, sans-serif"
            >
              {phase === 'charge' ? 'M' : 'A'}
            </text>

            {/* Mustache */}
            <path
              d="M84 128 Q97 120 110 126 Q123 120 136 128 Q125 138 110 133 Q95 138 84 128 Z"
              fill="#2c170d"
            />

            {/* Nose */}
            <ellipse cx="110" cy="117" rx="9" ry="7" fill="#ebb085" stroke="#945937" strokeWidth="1.5" />

            {/* Eyes: intense anime Archive glowing eyes after transform */}
            {phase === 'charge' ? (
              <>
                <circle cx="94" cy="105" r="4.5" fill="#1e2b4d" />
                <circle cx="126" cy="105" r="4.5" fill="#1e2b4d" />
              </>
            ) : (
              <>
                <path d="M84 102 L101 107 L87 111 Z" fill="#ffe67a" />
                <path d="M136 102 L119 107 L133 111 Z" fill="#ffe67a" />
                <circle cx="94" cy="106" r="2.2" fill="#ffffff" />
                <circle cx="126" cy="106" r="2.2" fill="#ffffff" />
                {/* Lightning streaks from eyes */}
                <path d="M78 96 L52 80 M142 96 L168 80" stroke="#e7a6ff" strokeWidth="3" strokeLinecap="round" />
              </>
            )}
          </svg>
        </motion.div>

        {/* Heavily animated Japanese-anime style banner text */}
        <motion.div
          key={phase}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-2.5 px-3"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-[#360d54]/90 border border-[#ffd86b]/65 px-3.5 py-1 text-[11px] font-display font-bold uppercase tracking-[0.2em] text-[#ffe58f]">
            <Zap className="w-3.5 h-3.5 text-[#e7a6ff]" />
            {initiatorName} · Potere Archive
          </div>

          {phase === 'charge' ? (
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#ffd86b] drop-shadow-[0_4px_20px_rgba(255,212,84,0.55)]">
              Risveglio di Mario in corso...
            </h2>
          ) : (
            <motion.h2
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      scale: [1.06, 1, 1.03, 1],
                      textShadow: [
                        '0 0 24px rgba(231,166,255,0.9)',
                        '0 0 42px rgba(255,210,87,0.95)',
                        '0 0 24px rgba(231,166,255,0.9)',
                      ],
                    }
              }
              transition={{ duration: 1.4, repeat: Infinity }}
              className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl uppercase tracking-wide bg-gradient-to-r from-[#fff6cf] via-[#e7a6ff] to-[#ffd257] bg-clip-text text-transparent drop-shadow-[0_6px_28px_rgba(190,74,255,0.75)] leading-tight"
            >
              mario si è trasformato in archive
            </motion.h2>
          )}

          {phase === 'climax' && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs sm:text-base font-bold text-[#f5dbff] bg-black/55 border border-[#d58cff]/45 rounded-2xl px-4 py-2.5 inline-block shadow-xl"
            >
              {initiatorIsSelf
                ? 'Tutte le carte avversarie diventano Bulbi Inutili · Hai ottenuto La Galassia Bulbonica!'
                : 'Tutte le tue carte in mano si sono trasformate in Bulbi Inutili!'}
            </motion.p>
          )}
        </motion.div>
      </div>

      {canSkip && (
        <button
          type="button"
          onClick={onComplete}
          className="absolute top-4 right-4 z-40 px-3.5 py-1.5 rounded-xl bg-black/65 hover:bg-black/85 border border-white/25 text-xs font-bold text-[#f5dbff] cursor-pointer"
        >
          Salta ›
        </button>
      )}
    </motion.div>
  );
};

interface GalassiaVictoryOverlayProps {
  visible: boolean;
  winnerName: string;
  winnerIsSelf: boolean;
  onComplete: () => void;
}

export const GalassiaVictoryOverlay: React.FC<GalassiaVictoryOverlayProps> = ({
  visible,
  winnerName,
  winnerIsSelf,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [canContinue, setCanContinue] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setCanContinue(false);
    const tSkip = setTimeout(() => setCanContinue(true), 1800);
    const tEnd = setTimeout(onComplete, 4800);
    return () => {
      clearTimeout(tSkip);
      clearTimeout(tEnd);
    };
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-[96] flex flex-col items-center justify-center overflow-hidden bg-[#060112] p-4 select-none"
    >
      {/* Full-viewport cosmic spiral galaxy */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { rotate: 360, scale: [1, 1.08, 1] }}
        transition={{
          rotate: { duration: 24, repeat: Infinity, ease: 'linear' },
          scale: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <svg viewBox="0 0 600 600" className="w-[140vmax] h-[140vmax] opacity-85" aria-hidden="true">
          <defs>
            <radialGradient id="fullGalaxCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff8d6" />
              <stop offset="22%" stopColor="#ffd257" />
              <stop offset="48%" stopColor="#a238ff" />
              <stop offset="78%" stopColor="#2e0a5e" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          <circle cx="300" cy="300" r="290" fill="url(#fullGalaxCore)" opacity="0.65" />
          <ellipse cx="300" cy="300" rx="250" ry="96" transform="rotate(-22 300 300)" fill="none" stroke="#e49cff" strokeWidth="9" opacity="0.4" />
          <ellipse cx="300" cy="300" rx="210" ry="74" transform="rotate(18 300 300)" fill="none" stroke="#ffd86b" strokeWidth="7" opacity="0.48" />
          <ellipse cx="300" cy="300" rx="270" ry="125" transform="rotate(42 300 300)" fill="none" stroke="#7de8ff" strokeWidth="4" strokeDasharray="10 14" opacity="0.45" />
        </svg>
      </motion.div>

      {/* Twinkling starfield */}
      {!prefersReducedMotion &&
        Array.from({ length: 24 }).map((_, i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.4, 0.8] }}
            transition={{ duration: 1.6 + (i % 4) * 0.4, repeat: Infinity, delay: (i % 5) * 0.2 }}
            className="pointer-events-none absolute w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#fff]"
            style={{
              left: `${(i * 37 + 11) % 94}%`,
              top: `${(i * 53 + 7) % 92}%`,
            }}
          />
        ))}

      {/* Central Cosmic Bulbonic Core */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center max-w-2xl"
      >
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -10, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="w-36 h-36 sm:w-44 sm:h-44 mb-4"
        >
          <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-[0_0_40px_rgba(255,214,87,0.85)]" aria-hidden="true">
            <circle cx="90" cy="90" r="76" fill="#a238ff" opacity="0.28" />
            <circle cx="90" cy="90" r="56" fill="none" stroke="#ffd257" strokeWidth="2.5" strokeDasharray="6 6" />
            <path
              d="M90 34 C112 62, 128 92, 114 126 C104 142, 76 142, 66 126 C52 92, 68 62, 90 34 Z"
              fill="#ffd966"
              stroke="#fffbe0"
              strokeWidth="2.5"
            />
            <path d="M90 42 C80 74, 82 106, 90 132" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.8" />
            <path d="M90 36 Q70 14 56 26 Q75 30 90 42 Z" fill="#e7a6ff" stroke="#fff6d1" strokeWidth="1.4" />
            <path d="M90 36 Q110 14 124 26 Q105 30 90 42 Z" fill="#e7a6ff" stroke="#fff6d1" strokeWidth="1.4" />
          </svg>
        </motion.div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#350d60]/90 border border-[#ffd86b]/70 px-4 py-1 text-xs font-display font-bold uppercase tracking-[0.22em] text-[#ffe99e] mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Carta Suprema Evocata
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl bg-gradient-to-r from-[#fff8d6] via-[#e7a6ff] to-[#ffd257] bg-clip-text text-transparent drop-shadow-[0_4px_28px_rgba(182,72,255,0.8)] mb-3 leading-tight">
          LA GALASSIA BULBONICA
        </h1>

        <p className="text-sm sm:text-lg font-bold text-[#f7e8ff] bg-black/50 border border-[#e7a6ff]/40 rounded-2xl px-5 py-2.5 shadow-2xl">
          {winnerIsSelf
            ? 'Tutto il giardino è ora Galassia Bulbonica: hai vinto istantaneamente!'
            : `${winnerName} ha trasformato la serra nella Galassia Bulbonica!`}
        </p>
      </motion.div>

      {canContinue && (
        <button
          type="button"
          onClick={onComplete}
          className="absolute top-4 right-4 z-40 px-4 py-1.5 rounded-xl bg-black/65 hover:bg-black/85 border border-white/25 text-xs font-bold text-[#ffe899] cursor-pointer"
        >
          Continua ›
        </button>
      )}
    </motion.div>
  );
};
