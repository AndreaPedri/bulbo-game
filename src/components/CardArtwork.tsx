import React, { useState } from 'react';
import { CARD_DEFINITIONS } from '../data/cards';
import { CardId } from '../types/game';

interface CardArtworkProps {
  cardId: CardId;
  className?: string;
}

const SvgFallbackOrArt: React.FC<{ cardId: CardId }> = ({ cardId }) => {
  switch (cardId) {
    case 'bulbo':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bulboGlow" cx="50%" cy="48%" r="45%">
              <stop offset="0%" stopColor="#fff4bf" />
              <stop offset="55%" stopColor="#e9b84b" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f5ebd4" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bulboBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff3c4" />
              <stop offset="45%" stopColor="#e5aa3e" />
              <stop offset="100%" stopColor="#9c621d" />
            </linearGradient>
            <linearGradient id="soilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#5a3b24" />
              <stop offset="100%" stopColor="#2e1d11" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="#f3ead3" />
          <circle cx="120" cy="84" r="76" fill="url(#bulboGlow)" />
          {/* Soil */}
          <path d="M0 124 Q60 112 120 122 T240 118 L240 180 L0 180 Z" fill="url(#soilGrad)" />
          <path d="M0 124 Q60 112 120 122 T240 118" fill="none" stroke="#809c5a" strokeWidth="4" />
          {/* Tiny roots below */}
          <path d="M112 132 C108 148, 96 156, 88 166 M120 134 C120 150, 123 160, 121 172 M128 132 C134 148, 146 154, 154 166" stroke="#c89e54" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          {/* Bulb */}
          <path d="M120 34 C126 52, 156 74, 152 104 C149 125, 134 134, 120 134 C106 134, 91 125, 88 104 C84 74, 114 52, 120 34 Z" fill="url(#bulboBody)" stroke="#4c3015" strokeWidth="2.2" />
          <path d="M120 38 C117 68, 108 98, 112 128 M120 38 C124 68, 132 98, 128 128" stroke="#7c4e1b" strokeWidth="1.4" fill="none" opacity="0.65" />
          {/* Crown shoot hint */}
          <path d="M116 38 C113 24, 120 18, 120 18 C120 18, 127 24, 124 38" fill="#6f9c4b" stroke="#364f24" strokeWidth="1.5" />
          {/* Moss pebbles */}
          <ellipse cx="48" cy="144" rx="14" ry="7" fill="#412a18" />
          <ellipse cx="188" cy="148" rx="18" ry="8" fill="#412a18" />
          <circle cx="72" cy="64" r="2.5" fill="#d99b26" opacity="0.7" />
          <circle cx="172" cy="56" r="3" fill="#d99b26" opacity="0.6" />
        </svg>
      );

    case 'radice':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="earthDeep" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6a492b" />
              <stop offset="50%" stopColor="#452b18" />
              <stop offset="100%" stopColor="#26160b" />
            </linearGradient>
            <linearGradient id="rootGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f3cf7a" />
              <stop offset="100%" stopColor="#a7722b" />
            </linearGradient>
          </defs>
          <rect width="240" height="44" fill="#d8e0c2" />
          <path d="M0 38 Q60 30 120 39 T240 35 L240 180 L0 180 Z" fill="url(#earthDeep)" />
          <path d="M0 38 Q60 30 120 39 T240 35" fill="none" stroke="#5b8242" strokeWidth="5" />
          {/* Protective subtle dome */}
          <ellipse cx="120" cy="106" rx="82" ry="52" fill="#e5b85c" opacity="0.09" stroke="#e5b85c" strokeOpacity="0.3" strokeDasharray="5 4" />
          {/* Top bulb base */}
          <path d="M120 14 C132 22, 138 34, 134 44 L106 44 C102 34, 108 22, 120 14 Z" fill="#e6b148" stroke="#422913" strokeWidth="1.8" />
          {/* Intricate golden roots */}
          <path d="M112 44 C106 68, 72 86, 54 128 M54 128 C48 142, 40 156, 34 166 M78 96 C70 116, 76 138, 68 162" stroke="url(#rootGold)" strokeWidth="4.2" fill="none" strokeLinecap="round" />
          <path d="M120 44 C118 76, 114 106, 120 158 M118 96 C102 114, 96 136, 98 164" stroke="url(#rootGold)" strokeWidth="4.8" fill="none" strokeLinecap="round" />
          <path d="M128 44 C138 72, 168 88, 186 132 M186 132 C194 146, 200 158, 206 168 M160 94 C166 116, 158 142, 164 164" stroke="url(#rootGold)" strokeWidth="4.2" fill="none" strokeLinecap="round" />
          <path d="M98 110 C112 122, 134 120, 146 110" stroke="#f7dd94" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {/* Stones */}
          <ellipse cx="44" cy="84" rx="11" ry="6" fill="#321f11" />
          <ellipse cx="196" cy="96" rx="13" ry="7" fill="#321f11" />
        </svg>
      );

    case 'germoglio':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="sunWarm" cx="50%" cy="22%" r="60%">
              <stop offset="0%" stopColor="#fff7cc" />
              <stop offset="60%" stopColor="#e8f0d8" />
              <stop offset="100%" stopColor="#cfe0bc" />
            </radialGradient>
            <linearGradient id="leafGreen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#89bf5b" />
              <stop offset="100%" stopColor="#356632" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#sunWarm)" />
          <path d="M0 146 Q120 134 240 146 L240 180 L0 180 Z" fill="#4f3620" />
          {/* Bulb base peeking */}
          <path d="M98 152 C98 134, 110 124, 120 124 C130 124, 142 134, 142 152 Z" fill="#dfaa43" stroke="#472d13" strokeWidth="2" />
          {/* Stem */}
          <path d="M120 128 C119 96, 121 72, 120 46" stroke="#3c7036" strokeWidth="6" strokeLinecap="round" fill="none" />
          {/* Left leaf */}
          <path d="M120 88 C94 84, 64 68, 56 46 C78 44, 108 58, 120 88 Z" fill="url(#leafGreen)" stroke="#244720" strokeWidth="2" />
          <path d="M116 84 C96 72, 78 60, 62 50" stroke="#c8e39f" strokeWidth="1.5" fill="none" />
          {/* Right leaf */}
          <path d="M120 74 C148 66, 178 48, 188 28 C162 28, 134 44, 120 74 Z" fill="url(#leafGreen)" stroke="#244720" strokeWidth="2" />
          <path d="M124 70 C144 58, 166 44, 182 32" stroke="#c8e39f" strokeWidth="1.5" fill="none" />
          {/* Top bud */}
          <path d="M120 50 C110 36, 115 22, 120 16 C125 22, 130 36, 120 50 Z" fill="#a5d46a" stroke="#244720" strokeWidth="1.8" />
          {/* Dew drops */}
          <circle cx="84" cy="60" r="3" fill="#ffffff" opacity="0.85" />
          <circle cx="158" cy="44" r="2.5" fill="#ffffff" opacity="0.85" />
        </svg>
      );

    case 'schiuma':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="foamBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d9ece8" />
              <stop offset="55%" stopColor="#b9dad8" />
              <stop offset="100%" stopColor="#94bfb8" />
            </linearGradient>
            <radialGradient id="bubble" cx="35%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#d6f4f7" stopOpacity="0.5" />
              <stop offset="85%" stopColor="#f3d6ea" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#6fa9ab" stopOpacity="0.85" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="url(#foamBg)" />
          {/* Gentle botanical wave */}
          <path d="M0 138 Q60 116 120 132 T240 124 L240 180 L0 180 Z" fill="#5e968f" opacity="0.35" />
          <path d="M0 152 Q70 136 140 150 T240 144 L240 180 L0 180 Z" fill="#467c76" opacity="0.45" />
          {/* Iridescent bubbles */}
          <circle cx="118" cy="86" r="42" fill="url(#bubble)" stroke="#ffffff" strokeWidth="1.8" />
          <ellipse cx="102" cy="68" rx="11" ry="6" transform="rotate(-25 102 68)" fill="#ffffff" opacity="0.8" />
          <circle cx="64" cy="110" r="24" fill="url(#bubble)" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="56" cy="100" r="5" fill="#ffffff" opacity="0.8" />
          <circle cx="172" cy="70" r="27" fill="url(#bubble)" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="163" cy="59" r="6" fill="#ffffff" opacity="0.8" />
          <circle cx="162" cy="126" r="17" fill="url(#bubble)" stroke="#ffffff" strokeWidth="1.2" />
          <circle cx="88" cy="42" r="14" fill="url(#bubble)" stroke="#ffffff" strokeWidth="1.2" />
          <circle cx="196" cy="116" r="10" fill="url(#bubble)" stroke="#ffffff" strokeWidth="1" />
          <circle cx="42" cy="64" r="9" fill="url(#bubble)" stroke="#ffffff" strokeWidth="1" />
        </svg>
      );

    case 'membrana':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="domeGrad" cx="50%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="60%" stopColor="#a7dfd1" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#569e8e" stopOpacity="0.7" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="#e6eee0" />
          <path d="M0 144 Q120 132 240 144 L240 180 L0 180 Z" fill="#4f3722" />
          {/* Sprout inside */}
          <path d="M120 140 L120 74" stroke="#3c6e37" strokeWidth="5" strokeLinecap="round" />
          <path d="M120 104 C98 98, 84 82, 82 68 C100 70, 114 84, 120 104 Z" fill="#6ca853" stroke="#2c4e24" strokeWidth="1.6" />
          <path d="M120 92 C142 84, 156 68, 160 54 C140 58, 126 72, 120 92 Z" fill="#6ca853" stroke="#2c4e24" strokeWidth="1.6" />
          {/* Protective Membrane Dome */}
          <path d="M50 144 C50 62, 84 26, 120 26 C156 26, 190 62, 190 144 Z" fill="url(#domeGrad)" stroke="#3b7d70" strokeWidth="2.4" />
          <path d="M62 138 C64 74, 90 38, 120 38 C150 38, 176 74, 178 138" fill="none" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.75" strokeDasharray="10 6" />
          <ellipse cx="94" cy="58" rx="14" ry="7" transform="rotate(-32 94 58)" fill="#ffffff" opacity="0.65" />
        </svg>
      );

    case 'cadei_dasti':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#efe4c9" />
          {/* Intertwined ribbons & botanical ring */}
          <circle cx="94" cy="90" r="46" fill="#dfebd3" stroke="#487544" strokeWidth="2.5" />
          <circle cx="146" cy="90" r="46" fill="#f7e5c4" stroke="#b37a2b" strokeWidth="2.5" fillOpacity="0.8" />
          {/* Left: Wildflower fern for Cadei */}
          <path d="M84 126 C78 96, 86 68, 98 52" stroke="#396634" strokeWidth="3" fill="none" />
          <circle cx="84" cy="68" r="8" fill="#d9756c" stroke="#5c2822" strokeWidth="1.4" />
          <circle cx="84" cy="68" r="3" fill="#f5d061" />
          <circle cx="72" cy="92" r="7" fill="#6c8ec9" stroke="#2d3e5e" strokeWidth="1.4" />
          <circle cx="72" cy="92" r="2.5" fill="#fff5cc" />
          {/* Right: Brass compass & lily for Dasti */}
          <circle cx="154" cy="86" r="22" fill="none" stroke="#a66f22" strokeWidth="2.4" />
          <path d="M154 64 L158 86 L154 108 L150 86 Z" fill="#c98e32" stroke="#593a11" strokeWidth="1.2" />
          <path d="M132 86 L154 82 L176 86 L154 90 Z" fill="#e5b85c" stroke="#593a11" strokeWidth="1.2" />
          {/* Exchange arrows in center */}
          <path d="M106 72 Q120 60 134 72" fill="none" stroke="#4e3418" strokeWidth="2.2" markerEnd="url(#arrow)" />
          <path d="M134 108 Q120 120 106 108" fill="none" stroke="#4e3418" strokeWidth="2.2" />
          <polygon points="136,74 128,74 134,67" fill="#4e3418" />
          <polygon points="104,106 112,106 106,113" fill="#4e3418" />
        </svg>
      );

    case 'mario_dasti':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bondGlow" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#fff8d6" />
              <stop offset="65%" stopColor="#f2d48f" />
              <stop offset="100%" stopColor="#dfc082" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="url(#bondGlow)" />
          {/* Wreath */}
          <circle cx="120" cy="90" r="64" fill="none" stroke="#4f7c43" strokeWidth="3" strokeDasharray="6 4" />
          {/* Glowing Bulb on left */}
          <path d="M84 62 C90 76, 108 90, 104 114 C102 128, 92 134, 84 134 C76 134, 66 128, 64 114 C60 90, 78 76, 84 62 Z" fill="#e8b045" stroke="#4f3314" strokeWidth="2" />
          {/* Radiant Lily on right */}
          <path d="M156 132 L156 84" stroke="#3c6e37" strokeWidth="4" />
          <path d="M156 88 C138 80, 134 56, 148 48 C154 62, 158 76, 156 88 Z" fill="#fffdf5" stroke="#664b22" strokeWidth="1.6" />
          <path d="M156 88 C174 80, 178 56, 164 48 C158 62, 154 76, 156 88 Z" fill="#fffdf5" stroke="#664b22" strokeWidth="1.6" />
          <path d="M156 84 C148 64, 152 44, 156 38 C160 44, 164 64, 156 84 Z" fill="#fff3c9" stroke="#664b22" strokeWidth="1.6" />
          {/* Intertwined golden stem connecting both */}
          <path d="M84 134 Q120 156 156 132" fill="none" stroke="#9e6d21" strokeWidth="3" />
          <circle cx="120" cy="144" r="5" fill="#f7cb52" stroke="#593a11" strokeWidth="1.5" />
        </svg>
      );

    case 'placca':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="stoneBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8d9186" />
              <stop offset="100%" stopColor="#5c6157" />
            </linearGradient>
            <linearGradient id="bronzePlate" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e5b869" />
              <stop offset="50%" stopColor="#b87e34" />
              <stop offset="100%" stopColor="#7a4c18" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#stoneBg)" />
          {/* Moss patches */}
          <path d="M0 0 L76 0 Q44 38 0 48 Z" fill="#4e7540" opacity="0.85" />
          <path d="M240 180 L156 180 Q192 140 240 132 Z" fill="#4e7540" opacity="0.85" />
          {/* Bronze Plaque */}
          <rect x="28" y="34" width="184" height="112" rx="10" fill="url(#bronzePlate)" stroke="#472a0b" strokeWidth="3" />
          <rect x="36" y="42" width="168" height="96" rx="6" fill="none" stroke="#f7dca1" strokeWidth="1.4" opacity="0.65" />
          {/* Rivets */}
          <circle cx="44" cy="50" r="3.5" fill="#4a2c0d" />
          <circle cx="196" cy="50" r="3.5" fill="#4a2c0d" />
          <circle cx="44" cy="130" r="3.5" fill="#4a2c0d" />
          <circle cx="196" cy="130" r="3.5" fill="#4a2c0d" />
          {/* Engraved Text */}
          <text x="120" y="84" textAnchor="middle" fontFamily="Cinzel, Georgia, serif" fontWeight="700" fontSize="15" fill="#2d1905" letterSpacing="1.2">
            SINTONIA
          </text>
          <text x="120" y="106" textAnchor="middle" fontFamily="Cinzel, Georgia, serif" fontWeight="700" fontSize="14" fill="#2d1905" letterSpacing="1.5">
            E TERRA
          </text>
          <path d="M78 118 L162 118" stroke="#3b2209" strokeWidth="1.5" />
        </svg>
      );

    case 'bilancia':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#efe6cf" />
          {/* Stand */}
          <rect x="76" y="148" width="88" height="12" rx="4" fill="#7a5321" stroke="#3b250b" strokeWidth="1.8" />
          <rect x="116" y="36" width="8" height="114" fill="#9c6c2d" stroke="#3b250b" strokeWidth="1.8" />
          {/* Beam */}
          <path d="M44 50 L196 50" stroke="#7a5321" strokeWidth="5" strokeLinecap="round" />
          <circle cx="120" cy="50" r="7" fill="#e5b85c" stroke="#3b250b" strokeWidth="2" />
          {/* Left Pan + Bulb */}
          <path d="M52 52 L34 106 M52 52 L70 106" stroke="#66451a" strokeWidth="1.5" />
          <path d="M30 106 Q52 124 74 106 Z" fill="#c89242" stroke="#3b250b" strokeWidth="1.6" />
          <path d="M52 80 C58 88, 64 98, 60 106 L44 106 C40 98, 46 88, 52 80 Z" fill="#e8b045" stroke="#4f3314" strokeWidth="1.4" />
          {/* Right Pan + Lily */}
          <path d="M188 52 L170 106 M188 52 L206 106" stroke="#66451a" strokeWidth="1.5" />
          <path d="M166 106 Q188 124 210 106 Z" fill="#c89242" stroke="#3b250b" strokeWidth="1.6" />
          <path d="M188 106 L188 86" stroke="#3c6e37" strokeWidth="2.5" />
          <path d="M188 90 C176 84, 174 70, 184 66 C188 74, 188 82, 188 90 Z" fill="#fffdf4" stroke="#664b22" strokeWidth="1.3" />
          <path d="M188 90 C200 84, 202 70, 192 66 C188 74, 188 82, 188 90 Z" fill="#fffdf4" stroke="#664b22" strokeWidth="1.3" />
        </svg>
      );

    default:
      return null;
  }
};

export const CardArtwork: React.FC<CardArtworkProps> = ({ cardId, className = '' }) => {
  const def = CARD_DEFINITIONS[cardId];
  const [imgFailed, setImgFailed] = useState(false);

  if (def.imagePath && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#efe4cc] ${className}`}>
        <img
          src={def.imagePath}
          alt={def.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2a1d10]/20 via-transparent to-[#fff6df]/10 ring-1 ring-inset ring-amber-950/20" />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#efe4cc] ${className}`}>
      <SvgFallbackOrArt cardId={cardId} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_58%,rgba(58,38,20,0.14)_100%)]" />
    </div>
  );
};
