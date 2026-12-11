import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Crown, Lock, LogIn, Play, ShoppingBag, User, Users } from 'lucide-react';
import { getNameColorHex, getTitleLabel, type PlayerCosmetics } from '../data/shop';
import { soundFX } from '../utils/sound';
import { CardArtwork } from './CardArtwork';
import { CoinIcon, ProfileAvatar, TableCompanion } from './ProfileCosmetics';

interface StartSceneProps {
  coins: number;
  playerName: string;
  bio: string;
  equipped: PlayerCosmetics;
  isLoggedIn: boolean;
  onlineCount: number;
  socialUnreadCount: number;
  bulboPassLevel: number;
  bulboPassUnlocked: boolean;
  passUnclaimedCount: number;
  notice: string | null;
  onPlaySolo: () => void;
  onOpenMultiplayer: () => void;
  onOpenSocial: () => void;
  onOpenShop: () => void;
  onOpenBulboPass: () => void;
  onOpenProfile: () => void;
  onOpenAccounts: () => void;
  onOpenRules: () => void;
  onOpenGallery: () => void;
}

const DIALOGUE_LINES: Array<{ speaker: 'mario' | 'dasti'; text: string }> = [
  { speaker: 'mario', text: 'Questo Bulbo oggi fiorisce!' },
  { speaker: 'dasti', text: 'Prima radice salda, poi Giglio.' },
  { speaker: 'mario', text: 'E se arriva Cadei?' },
  { speaker: 'dasti', text: 'Pronti con La Placca!' },
  { speaker: 'mario', text: 'Voglio il pettirosso in serra!' },
  { speaker: 'dasti', text: 'Bastano 20 punti per la Sintonia.' },
];

const POLLEN_MOTES = [
  { id: 1, left: '12%', top: '24%', delay: 0, dur: 6.5, size: 6 },
  { id: 2, left: '25%', top: '58%', delay: 1.2, dur: 7.2, size: 5 },
  { id: 3, left: '46%', top: '16%', delay: 0.7, dur: 5.8, size: 7 },
  { id: 4, left: '72%', top: '30%', delay: 1.8, dur: 6.8, size: 5 },
  { id: 5, left: '86%', top: '56%', delay: 0.4, dur: 7.4, size: 6 },
  { id: 6, left: '34%', top: '74%', delay: 2.1, dur: 6.2, size: 5 },
  { id: 7, left: '61%', top: '70%', delay: 0.9, dur: 6.9, size: 6 },
  { id: 8, left: '19%', top: '42%', delay: 2.5, dur: 7.6, size: 4 },
];

const DRIFTING_PETALS = [
  { id: 'p1', left: '18%', delay: 0.5, dur: 9.5, drift: 26 },
  { id: 'p2', left: '44%', delay: 3.1, dur: 11.2, drift: -22 },
  { id: 'p3', left: '68%', delay: 1.8, dur: 10.4, drift: 20 },
  { id: 'p4', left: '83%', delay: 4.4, dur: 9.8, drift: -28 },
];

export const StartScene: React.FC<StartSceneProps> = ({
  coins,
  playerName,
  bio,
  equipped,
  isLoggedIn,
  onlineCount,
  socialUnreadCount,
  bulboPassLevel,
  bulboPassUnlocked,
  passUnclaimedCount,
  notice,
  onPlaySolo,
  onOpenMultiplayer,
  onOpenSocial,
  onOpenShop,
  onOpenBulboPass,
  onOpenProfile,
  onOpenAccounts,
  onOpenRules,
  onOpenGallery,
}) => {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLineIndex((i) => (i + 1) % DIALOGUE_LINES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  const currentLine = DIALOGUE_LINES[lineIndex];
  const marioSpeaking = currentLine.speaker === 'mario';
  const dastiSpeaking = currentLine.speaker === 'dasti';

  const handleCharacterTap = (who: 'mario' | 'dasti') => {
    soundFX.play(who === 'mario' ? 'sprout' : 'bloom');
    setLineIndex((i) => (i + 1) % DIALOGUE_LINES.length);
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center p-4 sm:p-6 bg-[radial-gradient(circle_at_50%_32%,#2b4430_0%,#162219_68%,#0c140f_100%)] text-[#f6efe0]">
      {/* BARRA SUPERIORE: ACCEDI / PROFILO + AMICI + MONETE */}
      <div className="absolute top-0 inset-x-0 z-20 max-w-6xl mx-auto px-2.5 sm:px-8 py-2.5 sm:py-4 flex items-center justify-between gap-1.5 sm:gap-3">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          {!isLoggedIn ? (
            <motion.button
              type="button"
              onClick={onOpenAccounts}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[42px] sm:min-h-[44px] rounded-xl bg-gradient-to-r from-[#d99b26] to-[#ebb142] text-[#1c1309] border border-[#ffe599] font-display font-bold text-xs sm:text-sm shadow-[0_6px_18px_rgba(217,155,38,0.34)] hover:brightness-105 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>Accedi / Registrati</span>
            </motion.button>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenProfile}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 min-h-[42px] sm:min-h-[44px] rounded-xl bg-[#18241b]/90 border border-[#b89b6c]/40 hover:border-[#e6b34d]/80 transition-colors cursor-pointer min-w-0"
                title="Profilo e cosmetici"
              >
                <ProfileAvatar
                  avatarId={equipped.avatarId}
                  frameId={equipped.frameId}
                  size="sm"
                />
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-display font-bold text-xs sm:text-sm truncate max-w-[92px] sm:max-w-[180px]"
                      style={{ color: getNameColorHex(equipped.nameColorId) }}
                    >
                      {playerName.trim() || 'Giardiniere'}
                    </span>
                    <span className="hidden md:inline-block px-1.5 py-0.5 rounded bg-[#2c2112] border border-[#b8893f]/45 text-[#f7d88b] text-[10px] font-semibold">
                      {getTitleLabel(equipped.titleId)}
                    </span>
                  </div>
                  {bio && (
                    <div className="hidden sm:block text-[11px] text-[#b4c7ad] truncate max-w-[200px]">
                      {bio}
                    </div>
                  )}
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenAccounts}
                aria-label="Gestisci account"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[42px] sm:min-h-[44px] rounded-xl bg-[#1a281e]/90 border border-[#b89b6c]/35 hover:border-[#e6b34d]/80 text-[#f3e3bf] text-xs font-display font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-4 h-4 text-[#e6b34d]" />
                <span className="hidden sm:inline">Account</span>
              </button>
            </>
          )}
          {isLoggedIn && equipped.tableItemId !== 'none' && (
            <div className="hidden md:block">
              <TableCompanion itemId={equipped.tableItemId} compact />
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <motion.button
            type="button"
            onClick={onOpenSocial}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="relative inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 min-h-[42px] sm:min-h-[44px] rounded-xl bg-[#1a2b1e]/92 border border-[#78a363]/55 hover:border-[#a2de8a] text-[#e9f5e6] text-xs font-display font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md"
          >
            <Users className="w-4 h-4 text-[#8cd173]" />
            <span>Amici</span>
            {socialUnreadCount > 0 && (
              <span className="px-1.5 rounded-full bg-[#d94436] text-white text-[10px] font-mono-num font-bold shadow-sm">
                {socialUnreadCount}
              </span>
            )}
          </motion.button>

          <button
            type="button"
            onClick={onOpenShop}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 min-h-[42px] sm:min-h-[44px] rounded-xl bg-[#241a10]/90 border border-[#b8893f]/55 hover:border-[#f0c050] text-[#ffe08a] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md"
          >
            <CoinIcon className="w-4 h-4" />
            <span className="font-mono-num text-xs sm:text-sm font-bold">{coins}</span>
          </button>
        </div>
      </div>

      {/* Archi serra minimal & fasci di luce animati */}
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-30"
      >
        <defs>
          <linearGradient id="sunBeam" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe599" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ffe599" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="centerGlow" cx="50%" cy="42%" r="38%">
            <stop offset="0%" stopColor="#ffd770" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#ffd770" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="600" cy="295" r="280" fill="url(#centerGlow)" />
        <motion.polygon
          points="340,0 540,0 820,700 470,700"
          fill="url(#sunBeam)"
          animate={{ opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.polygon
          points="650,0 790,0 1080,700 890,700"
          fill="url(#sunBeam)"
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 8.5, delay: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <path
          d="M120 700 L120 260 Q300 80 600 80 Q900 80 1080 260 L1080 700"
          fill="none"
          stroke="#d6aa4e"
          strokeWidth="2"
        />
        <path
          d="M260 700 L260 280 Q400 140 600 140 Q800 140 940 280 L940 700"
          fill="none"
          stroke="#7fa668"
          strokeWidth="1.5"
        />
        <line x1="600" y1="80" x2="600" y2="700" stroke="#7fa668" strokeWidth="1" opacity="0.45" />
      </svg>

      {/* Tralci pendenti dagli angoli superiori */}
      <motion.svg
        viewBox="0 0 180 150"
        aria-hidden="true"
        animate={{ rotate: [-1.8, 1.8, -1.8] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '0px', originY: '0px' }}
        className="pointer-events-none fixed top-0 left-0 w-28 sm:w-40 opacity-25"
      >
        <path d="M12 0 Q38 56 18 118" fill="none" stroke="#6f9c56" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M26 36 Q8 42 12 58 Q28 52 26 36 Z" fill="#82b366" />
        <path d="M29 68 Q48 70 42 86 Q26 84 29 68 Z" fill="#6f9c56" />
        <path d="M22 98 Q4 106 10 120 Q26 114 22 98 Z" fill="#82b366" />
      </motion.svg>
      <motion.svg
        viewBox="0 0 180 150"
        aria-hidden="true"
        animate={{ rotate: [1.8, -1.8, 1.8] }}
        transition={{ duration: 7.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '180px', originY: '0px' }}
        className="pointer-events-none fixed top-0 right-0 w-28 sm:w-40 opacity-25"
      >
        <path d="M168 0 Q142 56 162 118" fill="none" stroke="#6f9c56" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M154 36 Q172 42 168 58 Q152 52 154 36 Z" fill="#82b366" />
        <path d="M151 68 Q132 70 138 86 Q154 84 151 68 Z" fill="#6f9c56" />
        <path d="M158 98 Q176 106 170 120 Q154 114 158 98 Z" fill="#82b366" />
      </motion.svg>

      {/* Felci agli angoli inferiori */}
      <motion.svg
        viewBox="0 0 180 140"
        aria-hidden="true"
        animate={{ rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '0px', originY: '140px' }}
        className="pointer-events-none fixed bottom-0 left-0 w-32 sm:w-44 opacity-25"
      >
        <path d="M0 140 Q40 80 110 40" fill="none" stroke="#6f9c56" strokeWidth="3" strokeLinecap="round" />
        <path d="M26 112 Q10 92 22 76 Q38 92 26 112 Z" fill="#6f9c56" />
        <path d="M52 88 Q42 64 58 52 Q70 70 52 88 Z" fill="#82b366" />
        <path d="M80 64 Q76 40 94 34 Q98 52 80 64 Z" fill="#6f9c56" />
      </motion.svg>
      <motion.svg
        viewBox="0 0 180 140"
        aria-hidden="true"
        animate={{ rotate: [1.5, -1.5, 1.5] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '180px', originY: '140px' }}
        className="pointer-events-none fixed bottom-0 right-0 w-32 sm:w-44 opacity-25"
      >
        <path d="M180 140 Q140 80 70 40" fill="none" stroke="#6f9c56" strokeWidth="3" strokeLinecap="round" />
        <path d="M154 112 Q170 92 158 76 Q142 92 154 112 Z" fill="#6f9c56" />
        <path d="M128 88 Q138 64 122 52 Q110 70 128 88 Z" fill="#82b366" />
        <path d="M100 64 Q104 40 86 34 Q82 52 100 64 Z" fill="#6f9c56" />
      </motion.svg>

      {/* Pulviscolo dorato & petali leggeri */}
      {POLLEN_MOTES.map((mote) => (
        <motion.span
          key={mote.id}
          aria-hidden="true"
          style={{ left: mote.left, top: mote.top, width: mote.size, height: mote.size }}
          animate={{ y: [-12, 14, -12], opacity: [0.16, 0.58, 0.16] }}
          transition={{ duration: mote.dur, delay: mote.delay, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute rounded-full bg-[#f5cf72]"
        />
      ))}

      {DRIFTING_PETALS.map((petal) => (
        <motion.span
          key={petal.id}
          aria-hidden="true"
          style={{ left: petal.left, top: '-24px' }}
          animate={{
            y: ['0vh', '106vh'],
            x: [0, petal.drift, -petal.drift * 0.5, 0],
            rotate: [0, 140, 290],
            opacity: [0, 0.42, 0.35, 0],
          }}
          transition={{
            duration: petal.dur,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="pointer-events-none fixed w-2.5 h-1.5 rounded-full bg-[#fff1c4]"
        />
      ))}

      {/* Bordo inferiore naturale della serra */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#09100b] via-[#131e15]/80 to-transparent border-t border-[#7fa668]/15"
      />

      {/* PERSONAGGI 2D ANIMATI AI LATI: MARIO (SINISTRA) & DASTI (DESTRA) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 max-w-6xl mx-auto h-[175px] sm:h-[420px] flex items-end justify-between px-1.5 sm:px-10 opacity-85 sm:opacity-95">
        {/* MARIO */}
        <div className="relative flex flex-col items-start pointer-events-auto">
          <AnimatePresence mode="wait">
            {marioSpeaking && (
              <motion.div
                key={`mario-msg-${lineIndex}`}
                initial={{ opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.94 }}
                transition={{ duration: 0.25 }}
                className="hidden sm:block mb-3 ml-6 max-w-[235px] rounded-2xl rounded-bl-sm bg-[#faf2e0]/95 text-[#2b1e12] px-3 py-2 text-[13px] leading-snug shadow-lg border border-[#b88b4a]/60 pointer-events-none"
              >
                <span className="font-display font-bold text-[#7a4b14] block text-[10.5px] mb-0.5">
                  Mario
                </span>
                {currentLine.text}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.svg
            viewBox="0 0 220 260"
            onClick={() => handleCharacterTap('mario')}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="w-[82px] sm:w-[205px] h-auto cursor-pointer"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            aria-label="Mario animato"
          >
            <ellipse cx="108" cy="250" rx="58" ry="8" fill="#0b120d" opacity="0.45" />
            <path d="M62 252 L68 154 Q108 138 148 154 L154 252 Z" fill="#e9dec7" stroke="#3a2818" strokeWidth="2.4" />
            <path d="M74 252 L78 164 L138 164 L142 252 Z" fill="#527544" stroke="#2c3e24" strokeWidth="2.2" />
            <line x1="86" y1="148" x2="86" y2="166" stroke="#3e5933" strokeWidth="4" />
            <line x1="130" y1="148" x2="130" y2="166" stroke="#3e5933" strokeWidth="4" />
            <motion.g
              animate={marioSpeaking ? { rotate: [0, 2.5, -1, 1.5, 0] } : { rotate: [0, 1, 0] }}
              transition={{ duration: marioSpeaking ? 1.4 : 4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ originX: '108px', originY: '132px' }}
            >
              <rect x="98" y="128" width="20" height="22" rx="6" fill="#f0c7a4" stroke="#3a2818" strokeWidth="2" />
              <ellipse cx="108" cy="100" rx="30" ry="33" fill="#f4cfb0" stroke="#3a2818" strokeWidth="2.2" />
              <path
                d="M75 94 C72 64, 98 50, 122 56 C142 60, 146 82, 138 96 C132 78, 120 74, 108 75 C94 75, 82 82, 75 94 Z"
                fill="#5e3e26"
                stroke="#301e10"
                strokeWidth="2.2"
              />
              <motion.g
                animate={{ scaleY: [1, 1, 0.1, 1] }}
                transition={{ duration: 4.2, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
                style={{ originY: '98px' }}
              >
                <circle cx="98" cy="98" r="2.8" fill="#2c1d11" />
                <circle cx="120" cy="98" r="2.8" fill="#2c1d11" />
              </motion.g>
              <motion.ellipse
                cx="109"
                cy="114"
                rx="5"
                animate={marioSpeaking ? { ry: [1.5, 3.8, 1.8, 3.2, 1.5] } : { ry: 1.5 }}
                transition={{ duration: 0.55, repeat: marioSpeaking ? Infinity : 0 }}
                fill="#7d3b2b"
              />
            </motion.g>
            <motion.g
              animate={marioSpeaking ? { y: [-3, 3, -3] } : { y: [0, -2, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path d="M138 174 Q166 184 166 164" fill="none" stroke="#e9dec7" strokeWidth="14" strokeLinecap="round" />
              <motion.circle
                cx="168"
                cy="158"
                r="20"
                fill="#f7cf62"
                animate={{ scale: [0.9, 1.18, 0.9], opacity: [0.18, 0.42, 0.18] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />
              <path
                d="M168 138 C172 148, 182 156, 180 168 C178 176, 160 176, 158 168 C156 156, 164 148, 168 138 Z"
                fill="#e5aa3e"
                stroke="#4c3015"
                strokeWidth="2"
              />
              <circle cx="166" cy="166" r="8" fill="#f4cfb0" stroke="#3a2818" strokeWidth="1.8" />
            </motion.g>
          </motion.svg>
        </div>

        {/* DASTI */}
        <div className="relative flex flex-col items-end pointer-events-auto">
          <AnimatePresence mode="wait">
            {dastiSpeaking && (
              <motion.div
                key={`dasti-msg-${lineIndex}`}
                initial={{ opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.94 }}
                transition={{ duration: 0.25 }}
                className="hidden sm:block mb-3 mr-6 max-w-[235px] rounded-2xl rounded-br-sm bg-[#faf2e0]/95 text-[#2b1e12] px-3 py-2 text-[13px] leading-snug shadow-lg border border-[#b88b4a]/60 pointer-events-none"
              >
                <span className="font-display font-bold text-[#7a4b14] block text-[10.5px] mb-0.5">
                  Dasti
                </span>
                {currentLine.text}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.svg
            viewBox="0 0 220 270"
            onClick={() => handleCharacterTap('dasti')}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="w-[84px] sm:w-[210px] h-auto cursor-pointer"
            animate={{ y: [0, -3.5, 0] }}
            transition={{ duration: 4.1, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
            aria-label="Dasti animato"
          >
            <ellipse cx="112" cy="260" rx="60" ry="8" fill="#0b120d" opacity="0.45" />
            <path d="M64 262 L70 156 Q112 140 154 156 L160 262 Z" fill="#f3ebd9" stroke="#3a2818" strokeWidth="2.4" />
            <path d="M74 262 L78 158 L104 176 L104 262 Z" fill="#9a6b34" stroke="#452d12" strokeWidth="2.2" />
            <path d="M150 262 L146 158 L120 176 L120 262 Z" fill="#9a6b34" stroke="#452d12" strokeWidth="2.2" />
            <motion.g
              animate={dastiSpeaking ? { rotate: [0, -2, 1.2, -1.5, 0] } : { rotate: [0, -0.8, 0] }}
              transition={{ duration: dastiSpeaking ? 1.5 : 4.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ originX: '112px', originY: '132px' }}
            >
              <rect x="102" y="128" width="20" height="22" rx="6" fill="#efc39d" stroke="#3a2818" strokeWidth="2" />
              <ellipse cx="112" cy="96" rx="29" ry="34" fill="#f2c9a6" stroke="#3a2818" strokeWidth="2.2" />
              <path
                d="M84 102 C86 124, 100 132, 112 132 C124 132, 138 124, 140 102 C134 112, 124 114, 112 114 C100 114, 90 112, 84 102 Z"
                fill="#523620"
                stroke="#2c1c0f"
                strokeWidth="1.8"
              />
              <path
                d="M82 90 C80 60, 104 48, 128 54 C144 60, 144 82, 140 92 C132 74, 118 70, 102 72 C90 74, 84 80, 82 90 Z"
                fill="#5a3c24"
                stroke="#2c1c0f"
                strokeWidth="2.2"
              />
              <motion.g
                animate={{ scaleY: [1, 1, 0.1, 1] }}
                transition={{ duration: 4.8, delay: 0.7, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
                style={{ originY: '94px' }}
              >
                <circle cx="101" cy="94" r="2.7" fill="#2c1d11" />
                <circle cx="121" cy="94" r="2.7" fill="#2c1d11" />
              </motion.g>
              <motion.ellipse
                cx="111"
                cy="114"
                rx="4.5"
                animate={dastiSpeaking ? { ry: [1.2, 3.4, 1.6, 3.0, 1.2] } : { ry: 1.2 }}
                transition={{ duration: 0.58, repeat: dastiSpeaking ? Infinity : 0 }}
                fill="#804030"
              />
            </motion.g>
            <motion.g
              animate={dastiSpeaking ? { y: [-2, 3, -2] } : { y: [0, -2, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path d="M80 178 Q54 188 54 166" fill="none" stroke="#f3ebd9" strokeWidth="14" strokeLinecap="round" />
              <motion.circle
                cx="54"
                cy="115"
                r="18"
                fill="#fff2c4"
                animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.15, 0.35, 0.15] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <line x1="54" y1="168" x2="54" y2="128" stroke="#477a40" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M54 134 C38 126, 36 108, 48 104 C53 114, 55 124, 54 134 Z" fill="#fffdf3" stroke="#6d4c1d" strokeWidth="1.6" />
              <path d="M54 134 C70 126, 72 108, 60 104 C55 114, 53 124, 54 134 Z" fill="#fffdf3" stroke="#6d4c1d" strokeWidth="1.6" />
              <path d="M54 130 C48 112, 51 98, 54 92 C57 98, 60 112, 54 130 Z" fill="#fff2c4" stroke="#6d4c1d" strokeWidth="1.6" />
              <circle cx="54" cy="166" r="8" fill="#f2c9a6" stroke="#3a2818" strokeWidth="1.8" />
            </motion.g>
          </motion.svg>
        </div>
      </div>

      {/* CONTENUTO CENTRALE CON VENTAGLIO DI CARTE ANIMATO */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center max-w-lg w-full gap-3.5 sm:gap-6 mt-14 sm:mt-0 mb-20 sm:mb-12"
      >
        {/* Ventaglio 3 carte rappresentative del ciclo */}
        <div className="relative flex items-center justify-center h-28 sm:h-36 w-56 sm:w-64 scale-[0.86] sm:scale-100">
          <motion.div
            animate={{ y: [0, -4, 0], rotate: [-11, -9, -11] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-3 wood-frame rounded-[14px] p-1.5 w-28 h-24 opacity-85 shadow-xl"
          >
            <div className="w-full h-full rounded-[9px] overflow-hidden border border-[#6e4a27]">
              <CardArtwork cardId="bulbo" />
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, -4, 0], rotate: [11, 9, 11] }}
            transition={{ duration: 5.1, delay: 0.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-3 wood-frame rounded-[14px] p-1.5 w-28 h-24 opacity-85 shadow-xl"
          >
            <div className="w-full h-full rounded-[9px] overflow-hidden border border-[#6e4a27]">
              <CardArtwork cardId="radice" />
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            whileHover={{ scale: 1.05, y: -8 }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="relative z-10 wood-frame rounded-[18px] p-2 w-40 h-32 shadow-[0_18px_40px_rgba(0,0,0,0.6)]"
          >
            <div className="w-full h-full rounded-[11px] overflow-hidden border border-[#6e4a27]">
              <CardArtwork cardId="giglio" />
            </div>
          </motion.div>
        </div>

        <div className="space-y-0.5 sm:space-y-1">
          <h1 className="font-display font-bold text-3xl sm:text-6xl text-[#ffe39c] tracking-wide text-balance drop-shadow-sm">
            Gioco dei Bulbi
          </h1>
          <p className="font-display font-semibold text-sm sm:text-xl text-[#d6e2cf]">
            Sintonia e Terra
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 sm:gap-3 w-full max-w-sm sm:max-w-lg">
          <motion.button
            type="button"
            onClick={onPlaySolo}
            whileHover={{ scale: 1.05, y: -3 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className="col-span-2 relative overflow-hidden w-full sm:w-auto min-h-[50px] inline-flex items-center justify-center gap-2.5 px-8 sm:px-10 py-3 rounded-2xl bg-[#d99b26] text-[#1c1309] font-display font-bold text-xl tracking-wide hover:bg-[#ebb142] shadow-[0_12px_30px_rgba(217,155,38,0.38)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a] whitespace-nowrap shrink-0"
          >
            <motion.span
              aria-hidden="true"
              animate={{ x: ['-120%', '220%'] }}
              transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg]"
            />
            <Play className="w-6 h-6 fill-current" />
            Gioca
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenMultiplayer}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            className="min-h-[46px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-3 rounded-2xl bg-[#24422c]/95 text-[#f5ecd9] border-2 border-[#78a363]/75 font-display font-bold text-xs sm:text-base hover:bg-[#2f5539] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a] whitespace-nowrap shrink-0"
          >
            <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Giocatori{onlineCount > 0 ? ` (${onlineCount})` : ''}</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenShop}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            className="min-h-[46px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-3 rounded-2xl bg-[#342313]/95 text-[#f7dca1] border-2 border-[#b8893f]/70 font-display font-bold text-xs sm:text-base hover:bg-[#46301b] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a] whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Bottega</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenBulboPass}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            className={`col-span-2 sm:w-auto relative min-h-[46px] sm:min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border-2 font-display font-bold text-sm sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a] whitespace-nowrap shrink-0 transition-colors ${
              bulboPassUnlocked
                ? 'bg-gradient-to-r from-[#2c4b2f] via-[#375c3a] to-[#4f421a] text-[#fff0c4] border-[#e8bc55] shadow-[0_8px_22px_rgba(232,188,85,0.22)] hover:brightness-110'
                : 'bg-[#222a23]/95 text-[#d9e4d5] border-[#8b9e84]/60 hover:border-[#e6b34d]/80 hover:text-[#ffe49e]'
            }`}
          >
            <Crown className={`w-5 h-5 ${bulboPassUnlocked ? 'text-[#ffd76b]' : 'text-[#c9b37c]'}`} />
            <span>Bulbo Pass</span>
            <span className="px-1.5 py-0.5 rounded-md bg-black/30 font-mono-num text-xs text-[#ffe39c]">
              Lv.{bulboPassLevel}/30
            </span>
            {!bulboPassUnlocked && (
              <Lock className="w-3.5 h-3.5 text-[#a4b29f]" />
            )}
            {passUnclaimedCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#3eb563] text-[#09180d] text-[10px] font-mono-num font-extrabold">
                {passUnclaimedCount}
              </span>
            )}
          </motion.button>
        </div>

        {notice && (
          <p className="text-xs text-[#f3cf88] bg-[#281e13]/95 px-3.5 py-2 rounded-lg border border-[#b8893f]/40">
            {notice}
          </p>
        )}

        <div className="flex items-center gap-6 text-sm text-[#c8d4be]">
          <button
            type="button"
            onClick={onOpenRules}
            className="min-h-[44px] px-2 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors cursor-pointer"
          >
            Regole
          </button>
          <button
            type="button"
            onClick={onOpenGallery}
            className="min-h-[44px] px-2 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors cursor-pointer"
          >
            Carte
          </button>
        </div>
      </motion.div>
    </div>
  );
};
