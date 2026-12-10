import React, { useState } from 'react';
import { motion } from 'motion/react';
import type { AvatarId, FrameId, TableItemId } from '../data/shop';
import { soundFX } from '../utils/sound';

const PORTRAIT_MAP: Partial<Record<AvatarId, { src: string; alt: string }>> = {
  mario: {
    src: '/src/assets/images/card_mario_portrait_1796918928483.jpg',
    alt: 'Ritratto di Mario',
  },
  dasti: {
    src: '/src/assets/images/card_dasti_portrait_1796918929099.jpg',
    alt: 'Ritratto di Dasti',
  },
  cadei: {
    src: '/src/assets/images/card_cadei_portrait_1796918929196.jpg',
    alt: 'Ritratto di Cadei',
  },
  giglio_puro: {
    src: '/src/assets/images/card_giglio_bloom_1796918929825.jpg',
    alt: 'Giglio in Fiore',
  },
};

export const CoinIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#e5a938" stroke="#8c5b14" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="7.2" fill="#f7cf62" stroke="#b87e1e" strokeWidth="1" />
    <path
      d="M12 7.5 C14 9.5, 14.5 12, 12 16.5 C9.5 12, 10 9.5, 12 7.5 Z"
      fill="#8c5b14"
      opacity="0.85"
    />
  </svg>
);

interface ProfileAvatarProps {
  avatarId: AvatarId;
  frameId: FrameId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  avatarId,
  frameId,
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClass =
    size === 'xs'
      ? 'w-7 h-7'
      : size === 'sm'
      ? 'w-9 h-9'
      : size === 'lg'
      ? 'w-16 h-16'
      : 'w-11 h-11';

  const frameStyle = (() => {
    switch (frameId) {
      case 'muschio':
        return 'border-2 border-[#74a85d] ring-2 ring-[#2f4d26] bg-[#213524]';
      case 'oro_botanico':
        return 'border-2 border-[#f2be54] ring-2 ring-[#9c6718] bg-[#362411] shadow-[0_0_12px_rgba(242,190,84,0.3)]';
      case 'serra_antica':
        return 'border-2 border-[#cf9452] ring-2 ring-[#452e18] bg-[#2a1d11] shadow-[0_0_10px_rgba(207,148,82,0.22)]';
      case 'giglio_reale':
        return 'border-2 border-[#fff0bd] ring-2 ring-[#e6b34d] bg-[#382714] shadow-[0_0_16px_rgba(255,240,189,0.4)]';
      default:
        return 'border-2 border-[#7d5b2e] bg-[#261b10]';
    }
  })();

  const portrait = PORTRAIT_MAP[avatarId];

  return (
    <div className={`relative inline-flex shrink-0 ${sizeClass}`}>
      <div className={`w-full h-full rounded-full overflow-hidden ${frameStyle}`}>
        {portrait && !imgFailed ? (
          <img
            src={portrait.src}
            alt={portrait.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
            <rect
              width="64"
              height="64"
              fill={avatarId === 'bulbo_oro' ? '#3a2a14' : '#213624'}
            />
            {avatarId === 'bulbo_oro' ? (
              <>
                <circle cx="32" cy="34" r="16" fill="#f7cf62" opacity="0.22" />
                <path
                  d="M32 16 C37 25, 45 31, 43 42 C41 49, 23 49, 21 42 C19 31, 27 25, 32 16 Z"
                  fill="#e5a938"
                  stroke="#5e3b14"
                  strokeWidth="2"
                />
                <path d="M32 16 Q35 10 38 12" fill="none" stroke="#85bd68" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="32" cy="34" r="17" fill="#7ec866" opacity="0.16" />
                <line x1="32" y1="48" x2="32" y2="24" stroke="#6db35b" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M32 30 C22 28, 19 20, 26 18 C31 20, 32 26, 32 30 Z" fill="#8bd174" />
                <path d="M32 27 C42 25, 45 17, 38 15 C33 17, 32 23, 32 27 Z" fill="#a2de8a" />
              </>
            )}
          </svg>
        )}
      </div>

      {/* Dettagli botanici delle cornici speciali */}
      {frameId === 'muschio' && (
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)]"
        >
          <path d="M7 14 C3 10, 7 5, 12 8 C10 11, 9 13, 7 14 Z" fill="#7fc765" stroke="#2c4722" strokeWidth="1" />
          <path d="M40 34 C44 38, 40 43, 35 40 C37 37, 38 35, 40 34 Z" fill="#7fc765" stroke="#2c4722" strokeWidth="1" />
        </svg>
      )}
      {frameId === 'oro_botanico' && (
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)]"
        >
          <circle cx="24" cy="3.5" r="2.2" fill="#ffe18c" />
          <circle cx="24" cy="44.5" r="2.2" fill="#ffe18c" />
        </svg>
      )}
      {frameId === 'serra_antica' && (
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)]"
        >
          <path d="M18 4 L24 1 L30 4" fill="none" stroke="#e3b16b" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="8" cy="38" r="2" fill="#e3b16b" />
          <circle cx="40" cy="38" r="2" fill="#e3b16b" />
        </svg>
      )}
      {frameId === 'giglio_reale' && (
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)]"
        >
          <path d="M24 1 C21 5, 22 8, 24 8 C26 8, 27 5, 24 1 Z" fill="#fff9de" stroke="#c99332" strokeWidth="1" />
          <path d="M16 4 C16 8, 19 9, 21 8 C19 6, 18 4, 16 4 Z" fill="#fff3c4" stroke="#c99332" strokeWidth="1" />
          <path d="M32 4 C32 8, 29 9, 27 8 C29 6, 30 4, 32 4 Z" fill="#fff3c4" stroke="#c99332" strokeWidth="1" />
        </svg>
      )}
    </div>
  );
};

interface TableCompanionProps {
  itemId: TableItemId;
  compact?: boolean;
  label?: string;
}

export const TableCompanion: React.FC<TableCompanionProps> = ({
  itemId,
  compact = false,
  label,
}) => {
  const [hopCount, setHopCount] = useState(0);

  if (itemId === 'none') return null;

  const handleInteract = () => {
    setHopCount((c) => c + 1);
    if (itemId === 'annaffiatoio') soundFX.play('foam');
    else if (itemId === 'lanterna') soundFX.play('coin');
    else if (itemId === 'farfalla') soundFX.play('bloom');
    else soundFX.play('sprout');
  };

  const sizeCls = compact ? 'w-11 h-11' : 'w-14 h-14';

  return (
    <motion.button
      type="button"
      onClick={handleInteract}
      title={label || 'Compagno del tuo giardino'}
      aria-label={label || 'Interagisci con la decorazione sul tavolo'}
      key={`${itemId}-${hopCount > 0 ? 'active' : 'idle'}`}
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.92 }}
      animate={
        hopCount > 0
          ? { y: [0, -10, 0], rotate: [0, -4, 4, 0] }
          : { y: [0, -2, 0] }
      }
      transition={
        hopCount > 0
          ? { duration: 0.36, ease: [0.16, 1, 0.3, 1] }
          : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
      }
      className={`relative inline-flex items-center justify-center rounded-xl bg-[#1a2b1e]/85 border border-[#b89b6c]/45 p-1.5 shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050] shrink-0 ${sizeCls}`}
    >
      {itemId === 'coccinella' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <ellipse cx="24" cy="36" rx="16" ry="7" fill="#4f8545" stroke="#284722" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="10" fill="#d94436" stroke="#2c1714" strokeWidth="1.6" />
          <path d="M18 17 Q24 11 30 17 Z" fill="#2b211f" />
          <line x1="24" y1="17" x2="24" y2="34" stroke="#2b211f" strokeWidth="1.6" />
          <circle cx="20" cy="23" r="1.7" fill="#2b211f" />
          <circle cx="28" cy="24" r="1.7" fill="#2b211f" />
          <circle cx="21" cy="29" r="1.4" fill="#2b211f" />
          <circle cx="27" cy="29" r="1.4" fill="#2b211f" />
          <motion.g
            animate={{ rotate: [-5, 6, -5] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '24px', originY: '14px' }}
          >
            <path d="M21 14 L17 9 M27 14 L31 9" stroke="#2b211f" strokeWidth="1.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      )}

      {itemId === 'annaffiatoio' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <path d="M16 20 L30 20 L32 36 L14 36 Z" fill="#c97a4b" stroke="#522c16" strokeWidth="1.6" />
          <path d="M30 23 C36 22, 37 32, 31 33" fill="none" stroke="#9e5a33" strokeWidth="2.4" />
          <path d="M15 29 L7 21 L9 18 L16 25" fill="#c97a4b" stroke="#522c16" strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="7" cy="19" rx="2.2" ry="3.2" transform="rotate(-35 7 19)" fill="#ebb142" stroke="#522c16" strokeWidth="1.2" />
          <motion.circle
            cx="5"
            cy="26"
            r="2"
            fill="#8ce8df"
            animate={{ y: [0, 7, 0], opacity: [0.9, 0.2, 0.9] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      )}

      {itemId === 'ranocchio' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <ellipse cx="24" cy="36" rx="17" ry="6.5" fill="#528a49" stroke="#274722" strokeWidth="1.5" />
          <ellipse cx="24" cy="27" rx="11" ry="9" fill="#6db55b" stroke="#274722" strokeWidth="1.6" />
          <ellipse cx="24" cy="30" rx="7" ry="4.5" fill="#d9edc2" />
          <circle cx="18" cy="18" r="3.8" fill="#6db55b" stroke="#274722" strokeWidth="1.5" />
          <circle cx="30" cy="18" r="3.8" fill="#6db55b" stroke="#274722" strokeWidth="1.5" />
          <motion.g
            animate={{ scaleY: [1, 1, 0.15, 1] }}
            transition={{ duration: 4.5, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
            style={{ originY: '18px' }}
          >
            <circle cx="18" cy="18" r="1.7" fill="#1e291b" />
            <circle cx="30" cy="18" r="1.7" fill="#1e291b" />
          </motion.g>
          <path d="M19 25 Q24 28 29 25" fill="none" stroke="#274722" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}

      {itemId === 'lanterna' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <path d="M19 13 Q24 7 29 13" fill="none" stroke="#c99332" strokeWidth="2" />
          <rect x="15" y="13" width="18" height="4" rx="2" fill="#8c5b1c" stroke="#3b250b" strokeWidth="1.4" />
          <rect x="17" y="17" width="14" height="19" rx="2" fill="#2c2416" stroke="#c99332" strokeWidth="1.6" />
          <motion.ellipse
            cx="24"
            cy="27"
            rx="4.2"
            ry="6.5"
            fill="#ffd05b"
            animate={{ scaleY: [1, 1.15, 0.92, 1], opacity: [0.88, 1, 0.85, 0.88] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originY: '32px' }}
          />
          <rect x="14" y="36" width="20" height="4" rx="2" fill="#8c5b1c" stroke="#3b250b" strokeWidth="1.4" />
        </svg>
      )}

      {itemId === 'uccellino' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <line x1="8" y1="36" x2="40" y2="33" stroke="#6e4a27" strokeWidth="3" strokeLinecap="round" />
          <motion.g
            animate={{ rotate: [0, 4, 0, -3, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '24px', originY: '33px' }}
          >
            <path d="M14 27 L8 22 L12 31 Z" fill="#6b4e38" stroke="#2c1d11" strokeWidth="1.3" />
            <ellipse cx="24" cy="26" rx="10" ry="8.5" fill="#8a654a" stroke="#2c1d11" strokeWidth="1.6" />
            <ellipse cx="27" cy="27" rx="5.5" ry="5" fill="#e06e44" />
            <circle cx="30" cy="18" r="6" fill="#8a654a" stroke="#2c1d11" strokeWidth="1.5" />
            <polygon points="35,17 41,19 35,21" fill="#e6b34d" stroke="#2c1d11" strokeWidth="1" />
            <circle cx="31.5" cy="17" r="1.4" fill="#1e150e" />
          </motion.g>
        </svg>
      )}

      {itemId === 'farfalla' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <motion.g
            animate={{ scaleX: [1, 0.55, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '24px' }}
          >
            <path d="M23 23 C14 10, 6 14, 10 24 C7 31, 16 34, 23 27 Z" fill="#f7cf62" stroke="#6e4715" strokeWidth="1.5" />
            <path d="M25 23 C34 10, 42 14, 38 24 C41 31, 32 34, 25 27 Z" fill="#fff0bd" stroke="#6e4715" strokeWidth="1.5" />
            <circle cx="15" cy="20" r="2.2" fill="#fff8de" opacity="0.85" />
            <circle cx="33" cy="20" r="2.2" fill="#e5a938" opacity="0.85" />
          </motion.g>
          <rect x="22.8" y="16" width="2.4" height="16" rx="1.2" fill="#3a2614" />
          <path d="M23 16 Q20 11 18 12 M25 16 Q28 11 30 12" fill="none" stroke="#3a2614" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )}
    </motion.button>
  );
};
