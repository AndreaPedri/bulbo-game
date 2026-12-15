import React, { useState } from 'react';
import { motion } from 'motion/react';
import type {
  AvatarId,
  CardBackId,
  FrameId,
  PlayerCosmetics,
  ProfileTitleId,
  ShopItem,
  TableItemId,
  TableThemeId,
} from '../data/shop';
import { CardBack } from './GameCard';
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

export const AdminBadgeIcon: React.FC<{ className?: string; showLabel?: boolean }> = ({
  className = 'w-4 h-4',
  showLabel = false,
}) => (
  <span
    className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-[#581687] via-[#7c1b6c] to-[#b5471c] border border-[#ffd873]/80 px-1.5 py-0.5 shadow-[0_0_12px_rgba(195,94,255,0.45)] shrink-0"
    title="Account Admin · Archive"
  >
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M3 17 L5 7 L10 12 L12 5 L14 12 L19 7 L21 17 Z"
        fill="#ffd866"
        stroke="#380b4f"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <rect x="4" y="18" width="16" height="2.6" rx="1.2" fill="#e7a6ff" />
      <circle cx="12" cy="5" r="1.4" fill="#fff7cc" />
    </svg>
    {showLabel && (
      <span className="text-[10px] font-display font-bold tracking-wide text-[#ffe899] leading-none">
        ADMIN
      </span>
    )}
  </span>
);

export function getTableThemeBackdropClass(themeId: TableThemeId): string {
  switch (themeId) {
    case 'noce_caldo':
      return 'bg-[radial-gradient(circle_at_50%_30%,#4a2f1a_0%,#2b1a0d_72%,#170d06_100%)]';
    case 'stagno_giada':
      return 'bg-[radial-gradient(circle_at_50%_30%,#1e423e_0%,#132a28_72%,#0a1817_100%)]';
    case 'serra_notturna':
      return 'bg-[radial-gradient(circle_at_50%_26%,#21314b_0%,#131d2d_72%,#0a1019_100%)]';
    case 'palazzo_oro':
      return 'bg-[radial-gradient(circle_at_50%_28%,#4c3818_0%,#271d0d_70%,#130d05_100%)]';
    case 'serra_imperiale':
      return 'bg-[radial-gradient(circle_at_50%_26%,#1a4a32_0%,#0f2c1e_68%,#081710_100%)]';
    case 'giardino_dorato':
      return 'bg-[radial-gradient(circle_at_50%_24%,#4a3c16_0%,#1c3624_52%,#0c1710_100%)]';
    case 'archive_cosmo':
      return 'bg-[radial-gradient(circle_at_50%_24%,#3f1169_0%,#1c0b33_56%,#090314_100%)]';
    default:
      return 'bg-[radial-gradient(circle_at_50%_30%,#233627_0%,#162119_70%,#101812_100%)]';
  }
}

export function getTableThemeSwatches(themeId: TableThemeId): {
  bg: string;
  accent: string;
  border: string;
} {
  switch (themeId) {
    case 'noce_caldo':
      return { bg: '#3b2413', accent: '#c98842', border: '#87572b' };
    case 'stagno_giada':
      return { bg: '#1a3834', accent: '#6ec4b4', border: '#4b8f84' };
    case 'serra_notturna':
      return { bg: '#1b293f', accent: '#9cc8f5', border: '#5579a8' };
    case 'palazzo_oro':
      return { bg: '#3b2b12', accent: '#ffd76b', border: '#d9a43b' };
    case 'serra_imperiale':
      return { bg: '#123826', accent: '#6ef29e', border: '#f0c050' };
    case 'giardino_dorato':
      return { bg: '#2c2911', accent: '#ffe47a', border: '#6ef29e' };
    case 'archive_cosmo':
      return { bg: '#260b45', accent: '#d988ff', border: '#ffd257' };
    default:
      return { bg: '#1c2c20', accent: '#7bc468', border: '#4f7a44' };
  }
}

export const TableThemeSwatch: React.FC<{ themeId: TableThemeId; compact?: boolean }> = ({
  themeId,
  compact = false,
}) => {
  const sw = getTableThemeSwatches(themeId);
  return (
    <div
      className={`rounded-xl border-2 flex items-center justify-center relative overflow-hidden shadow-inner ${
        compact ? 'w-11 h-11' : 'w-14 h-12'
      }`}
      style={{ backgroundColor: sw.bg, borderColor: sw.border }}
    >
      <div
        className="w-6 h-4 rounded-sm opacity-75 border"
        style={{ backgroundColor: sw.accent, borderColor: sw.border }}
      />
    </div>
  );
};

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
      case 'corona_ambra':
        return 'border-2 border-[#ffe37a] ring-2 ring-[#d9841c] bg-[#3d2509] shadow-[0_0_18px_rgba(255,204,77,0.5)]';
      case 'corolla_pass':
        return 'border-2 border-[#6ef29e] ring-2 ring-[#ffd257] bg-[#143020] shadow-[0_0_20px_rgba(110,242,158,0.5)]';
      case 'aura_imperiale':
        return 'border-2 border-[#ffe985] ring-2 ring-[#6ef29e] bg-[#1a2c16] shadow-[0_0_24px_rgba(255,230,102,0.65)]';
      case 'corona_admin':
        return 'border-2 border-[#e7a6ff] ring-2 ring-[#ffd257] bg-[#240a3d] shadow-[0_0_22px_rgba(215,112,255,0.65)]';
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
              fill={
                avatarId === 'bulbo_oro'
                  ? '#3a2a14'
                  : avatarId === 'spirito_giglio'
                  ? '#1a3536'
                  : avatarId === 'maestro_bulbo'
                  ? '#123020'
                  : avatarId === 'imperatore_gigli'
                  ? '#1b2614'
                  : avatarId === 'mario_archive'
                  ? '#1b0830'
                  : '#213624'
              }
            />
            {avatarId === 'mario_archive' ? (
              <>
                <circle cx="32" cy="34" r="26" fill="#9c2cff" opacity="0.28" />
                <path d="M12 29 Q32 8 52 29 L48 33 L16 33 Z" fill="#9e1948" stroke="#ffd86b" strokeWidth="1.6" />
                <circle cx="32" cy="22" r="5" fill="#1b0830" stroke="#ffd86b" strokeWidth="1.2" />
                <text x="32" y="25" textAnchor="middle" fill="#ffe680" fontSize="8" fontWeight="900" fontFamily="Fredoka, sans-serif">
                  A
                </text>
                <circle cx="32" cy="38" r="11" fill="#f5c69d" stroke="#2f0b47" strokeWidth="1.5" />
                <path d="M23 36 L29 38 M41 36 L35 38" stroke="#c84bff" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M18 56 Q32 45 46 56" fill="#631687" stroke="#ffd86b" strokeWidth="1.4" />
                <path d="M10 18 L15 24 M54 18 L49 24" stroke="#ffd86b" strokeWidth="1.8" strokeLinecap="round" />
              </>
            ) : avatarId === 'imperatore_gigli' ? (
              <>
                <circle cx="32" cy="34" r="23" fill="#ffd257" opacity="0.22" />
                <path d="M15 22 L21 10 L32 17 L43 10 L49 22 Z" fill="#ffe67a" stroke="#7d4a08" strokeWidth="1.5" />
                <path d="M32 20 C24 28, 22 39, 32 49 C42 39, 40 28, 32 20 Z" fill="#fff8d6" stroke="#c98e1e" strokeWidth="1.6" />
                <path d="M32 30 C20 27, 13 35, 18 44 C24 45, 29 38, 32 30 Z" fill="#6ef29e" stroke="#18472b" strokeWidth="1.3" />
                <path d="M32 30 C44 27, 51 35, 46 44 C40 45, 35 38, 32 30 Z" fill="#6ef29e" stroke="#18472b" strokeWidth="1.3" />
                <circle cx="32" cy="35" r="4.5" fill="#ffd257" />
              </>
            ) : avatarId === 'maestro_bulbo' ? (
              <>
                <circle cx="32" cy="34" r="21" fill="#6ef29e" opacity="0.18" />
                <path d="M18 22 L24 12 L32 18 L40 12 L46 22 Z" fill="#ffd257" stroke="#6e440c" strokeWidth="1.5" />
                <path
                  d="M32 22 C39 30, 44 38, 41 47 C38 52, 26 52, 23 47 C20 38, 25 30, 32 22 Z"
                  fill="#6ef29e"
                  stroke="#18472b"
                  strokeWidth="1.8"
                />
                <circle cx="32" cy="38" r="5.5" fill="#fff3b8" stroke="#c98e1e" strokeWidth="1.2" />
              </>
            ) : avatarId === 'bulbo_oro' ? (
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
            ) : avatarId === 'spirito_giglio' ? (
              <>
                <circle cx="32" cy="32" r="20" fill="#8ce8df" opacity="0.2" />
                <path
                  d="M32 14 C25 22, 24 32, 32 42 C40 32, 39 22, 32 14 Z"
                  fill="#fff7db"
                  stroke="#d6aa4e"
                  strokeWidth="1.6"
                />
                <path
                  d="M32 26 C21 24, 15 30, 19 38 C24 39, 29 34, 32 26 Z"
                  fill="#bff5ee"
                  stroke="#559e96"
                  strokeWidth="1.4"
                />
                <path
                  d="M32 26 C43 24, 49 30, 45 38 C40 39, 35 34, 32 26 Z"
                  fill="#bff5ee"
                  stroke="#559e96"
                  strokeWidth="1.4"
                />
                <circle cx="32" cy="46" r="4" fill="#ffd257" />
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
      {frameId === 'corona_ambra' && (
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)]"
        >
          <polygon points="24,0 26.5,5 24,7 21.5,5" fill="#ffd966" stroke="#8f530e" strokeWidth="0.9" />
          <circle cx="6" cy="24" r="2.2" fill="#ffbe42" stroke="#8f530e" strokeWidth="0.8" />
          <circle cx="42" cy="24" r="2.2" fill="#ffbe42" stroke="#8f530e" strokeWidth="0.8" />
          <circle cx="24" cy="45" r="2" fill="#ffe899" />
        </svg>
      )}
      {frameId === 'corolla_pass' && (
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)]"
        >
          <path d="M16 5 L20 0 L24 4 L28 0 L32 5 Z" fill="#ffd65c" stroke="#18472b" strokeWidth="0.9" />
          <circle cx="6" cy="24" r="2.3" fill="#6ef29e" stroke="#18472b" strokeWidth="0.8" />
          <circle cx="42" cy="24" r="2.3" fill="#6ef29e" stroke="#18472b" strokeWidth="0.8" />
          <circle cx="24" cy="45" r="2.1" fill="#ffe685" />
        </svg>
      )}
      {frameId === 'aura_imperiale' && (
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)]"
        >
          <path d="M14 5 L19 0 L24 4 L29 0 L34 5 Z" fill="#ffe875" stroke="#5e3a08" strokeWidth="0.9" />
          <polygon points="4,24 8,21 8,27" fill="#6ef29e" />
          <polygon points="44,24 40,21 40,27" fill="#6ef29e" />
          <circle cx="24" cy="45" r="2.5" fill="#6ef29e" stroke="#ffe875" strokeWidth="1" />
        </svg>
      )}
      {frameId === 'corona_admin' && (
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)]"
        >
          <path d="M13 5 L18 0 L24 4 L30 0 L35 5 Z" fill="#e7a6ff" stroke="#3b0c59" strokeWidth="1" />
          <polygon points="3,24 7,20 7,28" fill="#ffd257" />
          <polygon points="45,24 41,20 41,28" fill="#ffd257" />
          <circle cx="24" cy="45" r="2.4" fill="#d975ff" stroke="#ffd257" strokeWidth="1" />
        </svg>
      )}
    </div>
  );
};

export const ShopItemPreview: React.FC<{
  item: ShopItem;
  equipped: PlayerCosmetics;
}> = ({ item, equipped }) => {
  switch (item.category) {
    case 'frame':
      return (
        <ProfileAvatar avatarId={equipped.avatarId} frameId={item.id as FrameId} size="md" />
      );
    case 'avatar':
      return (
        <ProfileAvatar avatarId={item.id as AvatarId} frameId={equipped.frameId} size="md" />
      );
    case 'nameColor':
      return (
        <div
          className="w-12 h-12 rounded-xl bg-[#131d16] border-2 flex items-center justify-center shadow-inner"
          style={{ borderColor: item.hex }}
        >
          <span className="font-display font-bold text-base" style={{ color: item.hex }}>
            Aa
          </span>
        </div>
      );
    case 'tableItem':
      return item.id === 'none' ? (
        <div className="w-12 h-12 rounded-xl border border-dashed border-[#8a6843] bg-[#2a1a0e] flex items-center justify-center text-sm text-[#9e805b]">
          —
        </div>
      ) : (
        <TableCompanion itemId={item.id as TableItemId} compact />
      );
    case 'cardBack':
      return <CardBack compact backId={item.id as CardBackId} />;
    case 'tableTheme':
      return <TableThemeSwatch themeId={item.id as TableThemeId} compact />;
    case 'title':
      return (
        <div className="px-2.5 py-1.5 rounded-lg bg-[#2e2011] border border-[#d4a448]/70 text-[#ffe08a] font-display font-bold text-[11px] leading-tight text-center max-w-[125px]">
          {item.name}
        </div>
      );
  }
};

export const TitleBadge: React.FC<{ titleId: ProfileTitleId; compact?: boolean }> = ({
  titleId,
  compact = false,
}) => {
  const label =
    titleId === 'apprendista'
      ? 'Apprendista dei Bulbi'
      : titleId === 'custode_radici'
      ? 'Custode delle Radici'
      : titleId === 'alchimista_schiuma'
      ? 'Alchimista della Schiuma'
      : titleId === 'architetto_dasti'
      ? 'Stratega Dastyano'
      : titleId === 'signore_gigli'
      ? 'Signore dei Gigli'
      : titleId === 'custode_solstizio'
      ? 'Custode del Solstizio'
      : titleId === 'custode_pass'
      ? 'Custode del Pass'
      : titleId === 'sovrano_serra'
      ? 'Sovrano della Serra'
      : titleId === 'admin_archive'
      ? 'Admin · Archive'
      : 'Leggenda di Sintonia';

  const isAdminTitle = titleId === 'admin_archive';

  return (
    <span
      className={`inline-block rounded-md font-display font-semibold truncate ${
        isAdminTitle
          ? 'bg-gradient-to-r from-[#4b126e] to-[#7a195b] border border-[#e7a6ff]/70 text-[#ffe89e]'
          : 'bg-[#2c2112] border border-[#b8893f]/55 text-[#f7d88b]'
      } ${compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'}`}
    >
      {label}
    </span>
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

      {itemId === 'bonsai_oro' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <path d="M13 33 L35 33 L32 41 L16 41 Z" fill="#9c5e2b" stroke="#3d210b" strokeWidth="1.5" />
          <path d="M24 33 Q20 25 24 19 Q27 16 25 13" fill="none" stroke="#6e4422" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M23 24 Q16 21 15 18" fill="none" stroke="#6e4422" strokeWidth="2.2" strokeLinecap="round" />
          <motion.g
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '24px', originY: '16px' }}
          >
            <ellipse cx="15" cy="17" rx="6" ry="4" fill="#6ef29e" stroke="#1e5430" strokeWidth="1.2" />
            <ellipse cx="26" cy="12" rx="8" ry="5" fill="#ffe066" stroke="#8c5b14" strokeWidth="1.3" />
            <ellipse cx="32" cy="19" rx="5.5" ry="3.8" fill="#6ef29e" stroke="#1e5430" strokeWidth="1.2" />
          </motion.g>
        </svg>
      )}

      {itemId === 'fenice_botanica' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <circle cx="24" cy="24" r="17" fill="#ffe066" opacity="0.16" />
          <motion.g
            animate={{ y: [-1.5, 2, -1.5] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
          >
            <motion.path
              d="M22 22 C13 10, 6 15, 13 24 Z"
              fill="#6ef29e"
              stroke="#174728"
              strokeWidth="1.3"
              animate={{ rotate: [-6, 12, -6] }}
              transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
              style={{ originX: '22px', originY: '22px' }}
            />
            <path d="M18 29 Q24 20 33 21 Q29 31 19 32 Z" fill="#ffe270" stroke="#7d4a08" strokeWidth="1.4" />
            <circle cx="31" cy="20" r="4.5" fill="#ffe270" stroke="#7d4a08" strokeWidth="1.3" />
            <polygon points="35,19 42,20 35,22" fill="#6ef29e" stroke="#174728" strokeWidth="1" />
            <circle cx="32" cy="19" r="1.2" fill="#1c1309" />
          </motion.g>
        </svg>
      )}

      {itemId === 'sigillo_archive' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#b44cff" opacity="0.22" />
          <motion.g
            animate={{ y: [-2, 2, -2], rotate: [-3, 3, -3] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '24px', originY: '24px' }}
          >
            <polygon points="24,6 35,22 24,42 13,22" fill="#d484ff" stroke="#ffe17a" strokeWidth="1.6" />
            <polygon points="24,6 30,22 24,42 18,22" fill="#f0c8ff" opacity="0.55" />
            <circle cx="24" cy="22" r="3.4" fill="#ffd257" />
          </motion.g>
        </svg>
      )}
    </motion.button>
  );
};
