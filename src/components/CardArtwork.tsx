import React, { useState } from 'react';
import { CARD_DEFINITIONS } from '../data/cards';
import { CardId } from '../types/game';

interface CardArtworkProps {
  cardId: CardId;
  className?: string;
  mysteryMode?: boolean;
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

    case 'cartongesso':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="gypsumBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#efe8d8" />
              <stop offset="100%" stopColor="#d8ccb4" />
            </linearGradient>
            <linearGradient id="gypsumBoard" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#faf6ec" />
              <stop offset="100%" stopColor="#ded2ba" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#gypsumBg)" />
          <path d="M0 144 Q120 132 240 142 L240 180 L0 180 Z" fill="#526b42" opacity="0.38" />
          {/* Back layered panel */}
          <rect x="46" y="28" width="154" height="114" rx="5" fill="#c7b89c" stroke="#5e472c" strokeWidth="2" />
          {/* Main Gypsum drywall board */}
          <rect x="34" y="38" width="156" height="114" rx="5" fill="url(#gypsumBoard)" stroke="#4f3921" strokeWidth="2.4" />
          <line x1="36" y1="48" x2="188" y2="48" stroke="#99b389" strokeWidth="5" opacity="0.6" />
          <line x1="36" y1="142" x2="188" y2="142" stroke="#99b389" strokeWidth="5" opacity="0.6" />
          {/* Joint tape & plaster marks */}
          <rect x="98" y="42" width="28" height="106" fill="#e8dec7" stroke="#b9a684" strokeWidth="1" strokeDasharray="3 3" />
          {/* Screws */}
          <circle cx="50" cy="58" r="3" fill="#6b563c" />
          <circle cx="50" cy="132" r="3" fill="#6b563c" />
          <circle cx="174" cy="58" r="3" fill="#6b563c" />
          <circle cx="174" cy="132" r="3" fill="#6b563c" />
          {/* Botanical sprig tucked beside the wall */}
          <path d="M188 150 C190 120, 200 100, 214 82" stroke="#3c6e37" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M196 122 C210 118, 222 106, 224 94 C210 96, 198 108, 196 122 Z" fill="#73a959" stroke="#2d4c25" strokeWidth="1.4" />
        </svg>
      );

    case 'gradiente':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="gardenGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6c4927" />
              <stop offset="35%" stopColor="#d99d36" />
              <stop offset="70%" stopColor="#75b55c" />
              <stop offset="100%" stopColor="#fff4c4" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#gardenGradient)" />
          {/* Soft harmonic terraces */}
          <path d="M0 132 Q80 112 160 126 T240 116 L240 180 L0 180 Z" fill="#3a5f32" opacity="0.45" />
          <path d="M0 150 Q110 134 240 148 L240 180 L0 180 Z" fill="#432c19" opacity="0.6" />
          {/* 3-stage progression silhouettes: Bulbo -> Germoglio -> Giglio */}
          <path d="M56 120 C60 130, 72 138, 70 150 C68 158, 62 162, 56 162 C50 162, 44 158, 42 150 C40 138, 52 130, 56 120 Z" fill="#f3c664" stroke="#472d13" strokeWidth="1.8" />
          <path d="M120 148 L120 100" stroke="#2e5c2a" strokeWidth="4" strokeLinecap="round" />
          <path d="M120 120 C104 114, 96 102, 94 92 C108 94, 116 106, 120 120 Z" fill="#9cd46e" stroke="#254720" strokeWidth="1.5" />
          <path d="M120 112 C136 104, 146 92, 148 82 C134 86, 124 96, 120 112 Z" fill="#9cd46e" stroke="#254720" strokeWidth="1.5" />
          <path d="M184 146 L184 78" stroke="#2e5c2a" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M184 82 C164 74, 160 50, 174 42 C180 56, 184 70, 184 82 Z" fill="#fffdf4" stroke="#5e431c" strokeWidth="1.6" />
          <path d="M184 82 C204 74, 208 50, 194 42 C188 56, 184 70, 184 82 Z" fill="#fffdf4" stroke="#5e431c" strokeWidth="1.6" />
          <path d="M184 78 C176 58, 180 38, 184 30 C188 38, 192 58, 184 78 Z" fill="#fff1bf" stroke="#5e431c" strokeWidth="1.6" />
        </svg>
      );

    case 'trapano':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="workshopBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ede0c6" />
              <stop offset="100%" stopColor="#cfba95" />
            </linearGradient>
            <linearGradient id="drillSteel" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d9e0e3" />
              <stop offset="50%" stopColor="#8d999e" />
              <stop offset="100%" stopColor="#586369" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#workshopBg)" />
          {/* Impact sparks */}
          <path d="M184 68 L206 54 M192 84 L216 84 M184 100 L204 114" stroke="#d99426" strokeWidth="3" strokeLinecap="round" />
          {/* Handle */}
          <path d="M62 88 L46 144 C44 150, 50 156, 58 156 L72 156 C78 156, 82 150, 84 142 L94 94 Z" fill="#5e3a1e" stroke="#2c190b" strokeWidth="2.2" />
          {/* Trigger */}
          <path d="M88 102 L98 118 L84 120 Z" fill="#3a2614" />
          {/* Drill body (botanical brass & moss casing) */}
          <rect x="44" y="54" width="84" height="44" rx="12" fill="#345c3c" stroke="#1c3321" strokeWidth="2.4" />
          <rect x="54" y="64" width="44" height="10" rx="4" fill="#d9a03b" opacity="0.85" />
          {/* Chuck */}
          <polygon points="128,62 148,68 148,84 128,90" fill="#4f585c" stroke="#24292b" strokeWidth="2" />
          {/* Spiral drill bit */}
          <polygon points="148,72 204,76 148,80" fill="url(#drillSteel)" stroke="#2e3538" strokeWidth="1.6" />
          <path d="M156 72 L162 80 M168 73 L174 79 M180 74 L186 78" stroke="#2e3538" strokeWidth="1.5" />
          {/* Cracked plaster chips */}
          <polygon points="196,126 212,120 206,136" fill="#faf5e8" stroke="#6d563c" strokeWidth="1.2" />
          <polygon points="172,138 184,132 182,146" fill="#faf5e8" stroke="#6d563c" strokeWidth="1.2" />
        </svg>
      );

    case 'edificio':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="skyWarm" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#dfeadc" />
              <stop offset="100%" stopColor="#f3e6ca" />
            </linearGradient>
            <linearGradient id="stoneTower" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d9c8aa" />
              <stop offset="100%" stopColor="#9e8765" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#skyWarm)" />
          {/* Ground & terrace */}
          <path d="M0 146 Q120 134 240 144 L240 180 L0 180 Z" fill="#486e41" />
          {/* Conservatory / Building facade */}
          <rect x="44" y="54" width="152" height="96" rx="4" fill="url(#stoneTower)" stroke="#4c351d" strokeWidth="2.4" />
          {/* Triangular pediment / greenhouse glass roof */}
          <polygon points="34,56 120,18 206,56" fill="#82b8a8" stroke="#365c52" strokeWidth="2.4" />
          <line x1="120" y1="18" x2="120" y2="56" stroke="#edf7f4" strokeWidth="1.6" />
          <line x1="78" y1="38" x2="78" y2="56" stroke="#edf7f4" strokeWidth="1.4" />
          <line x1="162" y1="38" x2="162" y2="56" stroke="#edf7f4" strokeWidth="1.4" />
          {/* Arched windows & central door */}
          <rect x="60" y="72" width="26" height="40" rx="13" fill="#b4dfd3" stroke="#42301a" strokeWidth="2" />
          <rect x="154" y="72" width="26" height="40" rx="13" fill="#b4dfd3" stroke="#42301a" strokeWidth="2" />
          <path d="M102 150 L102 92 C102 78, 138 78, 138 92 L138 150 Z" fill="#684323" stroke="#3b2410" strokeWidth="2" />
          {/* Hanging ivy */}
          <path d="M44 62 Q58 76 50 96 M196 62 Q182 78 190 98" stroke="#3c6e37" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'silicone':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="siliconeAura" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#bceee6" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#65b8ab" stopOpacity="0.25" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="#e5f1ec" />
          <path d="M0 144 Q120 132 240 144 L240 180 L0 180 Z" fill="#4f3722" />
          {/* Sealed plant glow */}
          <circle cx="120" cy="90" r="64" fill="url(#siliconeAura)" stroke="#4d998d" strokeWidth="2" />
          {/* Protected sprout/bulb */}
          <path d="M104 146 C104 128, 112 118, 120 118 C128 118, 136 128, 136 146 Z" fill="#e2ac43" stroke="#4a3014" strokeWidth="1.8" />
          <path d="M120 120 L120 74" stroke="#3c6e37" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M120 96 C98 90, 88 74, 86 62 C102 64, 114 78, 120 96 Z" fill="#73b357" stroke="#2c4e24" strokeWidth="1.5" />
          <path d="M120 88 C142 80, 152 66, 154 54 C138 58, 126 70, 120 88 Z" fill="#73b357" stroke="#2c4e24" strokeWidth="1.5" />
          {/* Translucent silicone bead / shield rim */}
          <path d="M74 144 C70 80, 92 40, 120 40 C148 40, 170 80, 166 144" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
          <path d="M74 144 C70 80, 92 40, 120 40 C148 40, 170 80, 166 144" fill="none" stroke="#3c8a7e" strokeWidth="2" strokeLinecap="round" />
          {/* Shine droplets */}
          <ellipse cx="96" cy="56" rx="10" ry="4.5" transform="rotate(-28 96 56)" fill="#ffffff" />
          <circle cx="152" cy="116" r="4" fill="#ffffff" opacity="0.9" />
        </svg>
      );

    case 'teorema_dasti':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="teoremaBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1b2c2e" />
              <stop offset="45%" stopColor="#2c243d" />
              <stop offset="100%" stopColor="#17241a" />
            </linearGradient>
            <radialGradient id="teoremaPrism" cx="50%" cy="48%" r="52%">
              <stop offset="0%" stopColor="#fff9d6" stopOpacity="0.95" />
              <stop offset="38%" stopColor="#84f5e4" stopOpacity="0.45" />
              <stop offset="70%" stopColor="#d49eff" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#1b2c2e" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="teoremaGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff3b0" />
              <stop offset="45%" stopColor="#9af7e6" />
              <stop offset="100%" stopColor="#f5c252" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#teoremaBg)" />
          <circle cx="120" cy="90" r="82" fill="url(#teoremaPrism)" />
          {/* Prismatic theorem geometry */}
          <circle cx="120" cy="90" r="56" fill="none" stroke="url(#teoremaGold)" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.85" />
          <circle cx="120" cy="90" r="40" fill="none" stroke="#a6fff1" strokeWidth="1.2" opacity="0.65" />
          <polygon points="120,24 180,128 60,128" fill="none" stroke="url(#teoremaGold)" strokeWidth="2.2" />
          <polygon points="120,152 174,58 66,58" fill="none" stroke="#d8b4ff" strokeWidth="1.4" opacity="0.7" />
          {/* Faceted holographic lily crown in center */}
          <path d="M120 132 L120 84" stroke="#8ff2b3" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M120 92 C96 84, 88 54, 108 42 C116 58, 120 76, 120 92 Z" fill="#b8fff4" stroke="#f7dca1" strokeWidth="1.5" />
          <path d="M120 92 C144 84, 152 54, 132 42 C124 58, 120 76, 120 92 Z" fill="#f3d6ff" stroke="#f7dca1" strokeWidth="1.5" />
          <path d="M120 88 C108 64, 114 38, 120 30 C126 38, 132 64, 120 88 Z" fill="#fff9d6" stroke="#f5c252" strokeWidth="1.8" />
          {/* Orbiting theorem stars */}
          <circle cx="60" cy="48" r="3" fill="#fff4b8" />
          <circle cx="184" cy="46" r="2.8" fill="#8df7ea" />
          <circle cx="48" cy="128" r="2.4" fill="#d9a6ff" />
          <circle cx="192" cy="130" r="3" fill="#ffd973" />
        </svg>
      );

    case 'raggio':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="raySky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fdf1c7" />
              <stop offset="55%" stopColor="#f2d28b" />
              <stop offset="100%" stopColor="#b87634" />
            </linearGradient>
            <linearGradient id="sunBeam" x1="15%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
              <stop offset="50%" stopColor="#ffe57f" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#ff9436" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#raySky)" />
          <path d="M0 144 Q120 132 240 144 L240 180 L0 180 Z" fill="#4f3319" />
          {/* Sun prism orb */}
          <circle cx="52" cy="34" r="24" fill="#fff7cc" stroke="#e09a2b" strokeWidth="2.5" />
          <circle cx="52" cy="34" r="14" fill="#ffffff" />
          {/* Concentrated solar beam */}
          <polygon points="48,34 80,22 184,136 122,148" fill="url(#sunBeam)" />
          <line x1="60" y1="30" x2="154" y2="140" stroke="#ffffff" strokeWidth="3.5" opacity="0.85" />
          {/* Scorched stem impact */}
          <ellipse cx="152" cy="142" rx="28" ry="8" fill="#ffb142" opacity="0.7" />
          <path d="M152 142 C142 126, 146 112, 154 102 C160 112, 162 126, 152 142 Z" fill="#e56c24" stroke="#6b270b" strokeWidth="1.6" />
          {/* Glowing embers */}
          <circle cx="122" cy="112" r="3" fill="#fff5b8" />
          <circle cx="176" cy="110" r="3.5" fill="#ffd15c" />
          <circle cx="188" cy="128" r="2.5" fill="#ff8f36" />
        </svg>
      );

    case 'crosta':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="crustBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#efe0c2" />
              <stop offset="100%" stopColor="#d1b588" />
            </linearGradient>
            <linearGradient id="terracotta" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c97e49" />
              <stop offset="55%" stopColor="#9c5527" />
              <stop offset="100%" stopColor="#633214" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#crustBg)" />
          <path d="M0 144 Q120 132 240 144 L240 180 L0 180 Z" fill="#4f3620" />
          {/* Armored mineral crust dome */}
          <path d="M62 144 C58 92, 82 54, 120 50 C158 54, 182 92, 178 144 Z" fill="url(#terracotta)" stroke="#3d1e0b" strokeWidth="2.8" />
          {/* Plate seams */}
          <path d="M74 108 Q120 96 166 108" fill="none" stroke="#f0c892" strokeWidth="2" opacity="0.6" />
          <path d="M120 50 L114 98 L126 144" fill="none" stroke="#3d1e0b" strokeWidth="2" />
          {/* Sprout emerging freely through top opening */}
          <path d="M120 74 L120 34" stroke="#3e7538" strokeWidth="5" strokeLinecap="round" />
          <path d="M120 52 C98 46, 86 32, 84 20 C102 22, 114 36, 120 52 Z" fill="#7ec25d" stroke="#254720" strokeWidth="1.6" />
          <path d="M120 46 C142 38, 154 24, 156 14 C138 18, 126 30, 120 46 Z" fill="#7ec25d" stroke="#254720" strokeWidth="1.6" />
          {/* Pebble rivets */}
          <circle cx="88" cy="126" r="4" fill="#d99a62" stroke="#47240d" strokeWidth="1.2" />
          <circle cx="152" cy="124" r="4" fill="#d99a62" stroke="#47240d" strokeWidth="1.2" />
        </svg>
      );

    case 'plug':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="plugBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e4eedc" />
              <stop offset="100%" stopColor="#c7d9b8" />
            </linearGradient>
            <linearGradient id="brassPlug" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5d27a" />
              <stop offset="55%" stopColor="#c98e32" />
              <stop offset="100%" stopColor="#7a5014" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#plugBg)" />
          <path d="M0 144 Q120 134 240 144 L240 180 L0 180 Z" fill="#415e38" />
          {/* Brass socket base */}
          <rect x="86" y="114" width="68" height="32" rx="8" fill="url(#brassPlug)" stroke="#3d270a" strokeWidth="2.4" />
          <circle cx="120" cy="130" r="6" fill="#fff0b3" />
          {/* Botanical plug prongs & peat core */}
          <rect x="104" y="90" width="8" height="26" rx="3" fill="#e8c36b" stroke="#3d270a" strokeWidth="1.8" />
          <rect x="128" y="90" width="8" height="26" rx="3" fill="#e8c36b" stroke="#3d270a" strokeWidth="1.8" />
          <path d="M90 66 L150 66 L142 92 L98 92 Z" fill="#593a20" stroke="#2c1b0c" strokeWidth="2.2" />
          {/* Vibrant sprout on top of the peat plug */}
          <path d="M120 66 L120 34" stroke="#376e33" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M120 50 C98 44, 88 30, 86 20 C102 22, 114 34, 120 50 Z" fill="#7fc25f" stroke="#22421e" strokeWidth="1.6" />
          <path d="M120 44 C142 36, 152 24, 154 14 C138 18, 126 30, 120 44 Z" fill="#7fc25f" stroke="#22421e" strokeWidth="1.6" />
          {/* Energy pulse arcs */}
          <path d="M62 126 Q74 114 82 126" fill="none" stroke="#e6a832" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M158 126 Q166 114 178 126" fill="none" stroke="#e6a832" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'seme_eterno':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="mythicSky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f2219" />
              <stop offset="50%" stopColor="#193827" />
              <stop offset="100%" stopColor="#2a1d0b" />
            </linearGradient>
            <radialGradient id="mythicCore" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#fffbe0" stopOpacity="0.98" />
              <stop offset="28%" stopColor="#ffd764" stopOpacity="0.6" />
              <stop offset="58%" stopColor="#5deaa5" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0f2219" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="amberSeed" x1="25%" y1="0%" x2="75%" y2="100%">
              <stop offset="0%" stopColor="#fff3b0" />
              <stop offset="45%" stopColor="#f2aa2c" />
              <stop offset="100%" stopColor="#8c4c0c" />
            </linearGradient>
            <linearGradient id="eternalPetal" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="65%" stopColor="#ffe794" />
              <stop offset="100%" stopColor="#7cf2b4" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#mythicSky)" />
          <circle cx="120" cy="86" r="88" fill="url(#mythicCore)" />

          {/* Imperial Sunburst Rays */}
          <g opacity="0.32" stroke="#ffe17d" strokeWidth="1.4">
            <line x1="120" y1="8" x2="120" y2="164" />
            <line x1="42" y1="86" x2="198" y2="86" />
            <line x1="65" y1="31" x2="175" y2="141" />
            <line x1="175" y1="31" x2="65" y2="141" />
          </g>

          {/* Sacred Concentric Rings */}
          <circle cx="120" cy="86" r="64" fill="none" stroke="#ffd257" strokeWidth="1.5" strokeDasharray="3 5" opacity="0.8" />
          <circle cx="120" cy="86" r="48" fill="none" stroke="#6ef2b4" strokeWidth="1.2" opacity="0.7" />
          <polygon points="120,18 178,86 120,154 62,86" fill="none" stroke="#ffe899" strokeWidth="1.3" opacity="0.6" />

          {/* Fertile Golden Soil Mound */}
          <path d="M0 152 Q120 134 240 152 L240 180 L0 180 Z" fill="#1d2f1f" />
          <path d="M40 154 Q120 138 200 154" fill="none" stroke="#d9a63c" strokeWidth="1.8" opacity="0.7" />

          {/* Radiant Golden Roots */}
          <path d="M120 134 Q104 148 82 158" fill="none" stroke="#f5c249" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M120 134 Q136 148 158 158" fill="none" stroke="#f5c249" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M120 136 L120 164" fill="none" stroke="#ffe899" strokeWidth="2.2" strokeLinecap="round" />

          {/* Primordial Amber Seed */}
          <path
            d="M120 82 C136 96, 142 118, 134 134 C126 142, 114 142, 106 134 C98 118, 104 96, 120 82 Z"
            fill="url(#amberSeed)"
            stroke="#fff3b5"
            strokeWidth="1.8"
          />
          <path d="M120 86 L120 136" stroke="#fffbe0" strokeWidth="1.5" opacity="0.85" />

          {/* Emerging Eternal Emerald-Gold Lily Crown */}
          <path d="M120 86 C96 76, 86 52, 104 38 C114 54, 118 70, 120 86 Z" fill="url(#eternalPetal)" stroke="#c98e1e" strokeWidth="1.4" />
          <path d="M120 86 C144 76, 154 52, 136 38 C126 54, 122 70, 120 86 Z" fill="url(#eternalPetal)" stroke="#c98e1e" strokeWidth="1.4" />
          <path d="M120 84 C108 58, 112 32, 120 22 C128 32, 132 58, 120 84 Z" fill="#fffdf0" stroke="#e6a92e" strokeWidth="1.6" />

          {/* Crown Halo */}
          <path d="M98 28 L106 18 L120 24 L134 18 L142 28" fill="none" stroke="#ffe169" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Orbiting Mythic Sparkles */}
          <circle cx="56" cy="52" r="3.2" fill="#fff4b8" />
          <circle cx="184" cy="52" r="3.2" fill="#6ef2b4" />
          <circle cx="48" cy="116" r="2.6" fill="#ffd257" />
          <circle cx="192" cy="116" r="2.6" fill="#fff3b0" />
          <circle cx="120" cy="12" r="2.8" fill="#ffffff" />
        </svg>
      );

    case 'bulbo_inutile':
      return (
        <svg viewBox="0 0 240 176" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="dryBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d8d1c2" />
              <stop offset="100%" stopColor="#b0a695" />
            </linearGradient>
          </defs>
          <rect width="240" height="176" fill="url(#dryBg)" />
          <path d="M0 144 Q120 135 240 144 L240 176 L0 176 Z" fill="#6b6154" />
          <path d="M55 152 L82 158 M168 150 L142 159" stroke="#453e35" strokeWidth="1.5" strokeLinecap="round" />
          {/* Wilted tiny drab bulb */}
          <path
            d="M120 76 C133 89, 138 110, 132 128 C126 136, 114 136, 108 128 C102 110, 107 89, 120 76 Z"
            fill="#8c8273"
            stroke="#4a4339"
            strokeWidth="2.5"
          />
          <path
            d="M120 76 Q104 62 93 84"
            fill="none"
            stroke="#737d5c"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <ellipse cx="91" cy="86" rx="8" ry="4" transform="rotate(-35 91 86)" fill="#848f6b" stroke="#454a37" strokeWidth="1.2" />
          <path d="M113 108 Q120 103 127 108" fill="none" stroke="#4a4339" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="114" cy="99" r="1.8" fill="#4a4339" />
          <circle cx="126" cy="99" r="1.8" fill="#4a4339" />
          <text x="120" y="42" textAnchor="middle" fill="#635a4e" fontSize="18" fontWeight="800" fontFamily="Fredoka, sans-serif">
            0 PT · ...
          </text>
        </svg>
      );

    case 'galassia_bulbonica':
      return (
        <svg viewBox="0 0 240 176" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="galaxyVoid" cx="50%" cy="48%" r="72%">
              <stop offset="0%" stopColor="#6b28cc" />
              <stop offset="38%" stopColor="#260c54" />
              <stop offset="100%" stopColor="#090316" />
            </radialGradient>
            <radialGradient id="galaxyCore" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#fff8d6" />
              <stop offset="45%" stopColor="#ffd35c" />
              <stop offset="100%" stopColor="#b048ff" />
            </radialGradient>
          </defs>
          <rect width="240" height="176" fill="url(#galaxyVoid)" />
          {/* Cosmic Nebula Arms */}
          <ellipse cx="120" cy="88" rx="92" ry="38" transform="rotate(-18 120 88)" fill="none" stroke="#c878ff" strokeWidth="5" opacity="0.28" />
          <ellipse cx="120" cy="88" rx="76" ry="26" transform="rotate(14 120 88)" fill="none" stroke="#ffd257" strokeWidth="3.5" opacity="0.34" />
          <ellipse cx="120" cy="88" rx="105" ry="52" transform="rotate(-8 120 88)" fill="none" stroke="#6ce0ff" strokeWidth="1.8" strokeDasharray="5 6" opacity="0.4" />
          <circle cx="120" cy="88" r="46" fill="#9a42ff" opacity="0.22" />
          {/* Stars */}
          <circle cx="32" cy="28" r="1.8" fill="#fff6d1" />
          <circle cx="64" cy="142" r="2.1" fill="#a8e8ff" />
          <circle cx="198" cy="36" r="2.2" fill="#ffe17a" />
          <circle cx="212" cy="128" r="1.8" fill="#f3a8ff" />
          <circle cx="48" cy="96" r="1.4" fill="#ffffff" />
          <circle cx="188" cy="82" r="1.5" fill="#ffffff" />
          <circle cx="152" cy="22" r="1.6" fill="#ffd257" />
          <circle cx="88" cy="26" r="1.5" fill="#e2a8ff" />
          {/* Galactic Cosmic Bulb */}
          <path
            d="M120 40 C138 62, 150 84, 140 112 C132 126, 108 126, 100 112 C90 84, 102 62, 120 40 Z"
            fill="url(#galaxyCore)"
            stroke="#fff7d6"
            strokeWidth="2"
          />
          <path d="M120 46 C112 72, 114 96, 120 118" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.7" />
          <path d="M120 42 Q105 26 95 34 Q109 38 120 46 Z" fill="#ffd86b" stroke="#fff3c4" strokeWidth="1.1" />
          <path d="M120 42 Q135 26 145 34 Q131 38 120 46 Z" fill="#ffd86b" stroke="#fff3c4" strokeWidth="1.1" />
          <path d="M120 120 Q106 138 92 148 M120 120 Q134 138 148 148 M120 122 L120 156" fill="none" stroke="#ffd257" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'pedana_dasti':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="pedanaBg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#dfead9" />
              <stop offset="100%" stopColor="#c7d6b8" />
            </linearGradient>
            <linearGradient id="pedanaWood" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d99f54" />
              <stop offset="50%" stopColor="#9c6528" />
              <stop offset="100%" stopColor="#5e3a14" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#pedanaBg)" />
          <path d="M0 144 Q120 134 240 144 L240 180 L0 180 Z" fill="#3c5e34" />
          {/* Raised wooden & brass botanical podium */}
          <polygon points="36,136 204,136 184,108 56,108" fill="url(#pedanaWood)" stroke="#3b230b" strokeWidth="2.4" />
          <rect x="36" y="136" width="168" height="18" rx="4" fill="#6b421a" stroke="#3b230b" strokeWidth="2.2" />
          <rect x="46" y="141" width="148" height="5" rx="2" fill="#f0c050" opacity="0.85" />
          {/* Flanking brass posts */}
          <rect x="52" y="96" width="8" height="16" rx="2" fill="#e6b34d" stroke="#472d0b" strokeWidth="1.4" />
          <rect x="180" y="96" width="8" height="16" rx="2" fill="#e6b34d" stroke="#472d0b" strokeWidth="1.4" />
          {/* Radiant Lily standing proudly on the Pedana */}
          <path d="M120 118 L120 66" stroke="#336930" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M120 74 C98 66, 92 40, 108 32 C116 48, 120 62, 120 74 Z" fill="#fffdf2" stroke="#7a5622" strokeWidth="1.6" />
          <path d="M120 74 C142 66, 148 40, 132 32 C124 48, 120 62, 120 74 Z" fill="#fffdf2" stroke="#7a5622" strokeWidth="1.6" />
          <path d="M120 70 C110 48, 114 26, 120 18 C126 26, 130 48, 120 70 Z" fill="#fff2b5" stroke="#8c5f1e" strokeWidth="1.6" />
          <circle cx="82" cy="48" r="2.8" fill="#f0c050" />
          <circle cx="158" cy="46" r="2.8" fill="#f0c050" />
        </svg>
      );

    case 'marmitta_dasti':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="marmittaBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#28231e" />
              <stop offset="100%" stopColor="#4a3822" />
            </linearGradient>
            <linearGradient id="chromePipe" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff6db" />
              <stop offset="45%" stopColor="#c9a86a" />
              <stop offset="100%" stopColor="#6b5028" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#marmittaBg)" />
          {/* Speed streak lines */}
          <path d="M16 48 L88 48 M28 134 L104 134" stroke="#f0c050" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
          {/* Exhaust pipe + muffler canister */}
          <path d="M24 112 L74 112 C84 112, 88 94, 98 94 L116 94" fill="none" stroke="url(#chromePipe)" strokeWidth="14" strokeLinecap="round" />
          <rect x="92" y="66" width="96" height="48" rx="18" fill="url(#chromePipe)" stroke="#2e1f0d" strokeWidth="2.6" />
          <rect x="110" y="72" width="16" height="36" rx="4" fill="#d98926" opacity="0.85" />
          {/* Twin outlet */}
          <path d="M186 78 L212 72 L212 104 L186 100 Z" fill="#9c7a44" stroke="#2e1f0d" strokeWidth="2" />
          {/* Botanical turbo flames & leaves */}
          <path d="M206 88 C222 76, 232 82, 236 90 C228 98, 218 100, 206 88 Z" fill="#6ef2a4" stroke="#1d5935" strokeWidth="1.5" />
          <circle cx="218" cy="64" r="6" fill="#ffe078" opacity="0.85" />
          <circle cx="228" cy="112" r="5" fill="#8df5d2" opacity="0.8" />
          <text x="140" y="96" textAnchor="middle" fill="#2d1a07" fontSize="13" fontWeight="800" fontFamily="Fredoka, sans-serif">
            +1 AZIONE
          </text>
        </svg>
      );

    case 'galleria_dasti':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="galleriaBg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1b2b36" />
              <stop offset="100%" stopColor="#2b3d2b" />
            </linearGradient>
            <radialGradient id="galleryGlow" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#fff3bd" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#d99f42" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#1b2b36" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="url(#galleriaBg)" />
          <circle cx="120" cy="84" r="78" fill="url(#galleryGlow)" />
          {/* Stone and brass botanical arch gallery */}
          <path d="M24 156 L24 72 C24 28, 216 28, 216 72 L216 156 Z" fill="#3a291a" stroke="#e6b34d" strokeWidth="3" />
          <path d="M48 156 L48 78 C48 46, 192 46, 192 78 L192 156 Z" fill="#1e3124" stroke="#8fd1a6" strokeWidth="2" />
          {/* Perspective arches */}
          <path d="M72 156 L72 86 C72 62, 168 62, 168 86 L168 156" fill="none" stroke="#f0c050" strokeWidth="1.8" opacity="0.6" />
          <path d="M94 156 L94 94 C94 76, 146 76, 146 94 L146 156" fill="none" stroke="#9be6b8" strokeWidth="1.4" opacity="0.5" />
          {/* Framed glowing golden bulb inside gallery */}
          <rect x="100" y="94" width="40" height="48" rx="6" fill="#2c1d10" stroke="#ffe085" strokeWidth="2" />
          <path d="M120 102 C125 110, 132 118, 130 128 C128 134, 124 136, 120 136 C116 136, 112 134, 110 128 C108 118, 115 110, 120 102 Z" fill="#f5c049" />
          {/* Hanging ivy */}
          <path d="M38 48 Q58 68 48 92 M202 48 Q182 68 192 92" stroke="#6cc26e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'token_dasti':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="tokenBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0b1f2e" />
              <stop offset="50%" stopColor="#132d33" />
              <stop offset="100%" stopColor="#291d08" />
            </linearGradient>
            <radialGradient id="tokenAura" cx="50%" cy="48%" r="56%">
              <stop offset="0%" stopColor="#fffbe0" stopOpacity="0.98" />
              <stop offset="32%" stopColor="#42e8ff" stopOpacity="0.52" />
              <stop offset="68%" stopColor="#ffb82b" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#0b1f2e" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="tokenGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff5b8" />
              <stop offset="45%" stopColor="#ffd047" />
              <stop offset="100%" stopColor="#b87010" />
            </linearGradient>
            <linearGradient id="tokenPrism" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#b8ffff" />
              <stop offset="50%" stopColor="#2ce6ff" />
              <stop offset="100%" stopColor="#14b89c" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#tokenBg)" />
          <circle cx="120" cy="88" r="88" fill="url(#tokenAura)" />
          {/* Victory Medallion Starburst */}
          <g opacity="0.4" stroke="#42e8ff" strokeWidth="1.5">
            <line x1="120" y1="6" x2="120" y2="170" />
            <line x1="36" y1="88" x2="204" y2="88" />
            <line x1="60" y1="28" x2="180" y2="148" />
            <line x1="180" y1="28" x2="60" y2="148" />
          </g>
          {/* Side winged laurels (Fortnite medallion silhouette) */}
          <path d="M58 94 L32 70 L46 94 L28 106 L58 112 Z" fill="url(#tokenGold)" stroke="#472a04" strokeWidth="1.6" />
          <path d="M182 94 L208 70 L194 94 L212 106 L182 112 Z" fill="url(#tokenGold)" stroke="#472a04" strokeWidth="1.6" />
          {/* Outer Octagonal Victory Token Coin */}
          <polygon
            points="120,24 166,44 184,88 166,132 120,152 74,132 56,88 74,44"
            fill="url(#tokenGold)"
            stroke="#fff7c7"
            strokeWidth="2.6"
          />
          <polygon
            points="120,34 158,50 173,88 158,126 120,142 82,126 67,88 82,50"
            fill="#142930"
            stroke="#ffdf70"
            strokeWidth="2"
          />
          {/* Inner glowing cyan prism core + golden botanical emblem */}
          <polygon
            points="120,46 150,88 120,130 90,88"
            fill="url(#tokenPrism)"
            stroke="#ffffff"
            strokeWidth="1.8"
          />
          <path d="M120 112 L120 74" stroke="#0d262b" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M120 88 C104 82, 100 66, 112 60 C118 70, 120 80, 120 88 Z" fill="#fff7c2" stroke="#0d262b" strokeWidth="1.2" />
          <path d="M120 88 C136 82, 140 66, 128 60 C122 70, 120 80, 120 88 Z" fill="#fff7c2" stroke="#0d262b" strokeWidth="1.2" />
          {/* Orbiting mythic sparkles */}
          <circle cx="52" cy="40" r="3" fill="#42e8ff" />
          <circle cx="188" cy="40" r="3" fill="#ffe169" />
          <circle cx="48" cy="138" r="2.8" fill="#ffe169" />
          <circle cx="192" cy="138" r="2.8" fill="#42e8ff" />
        </svg>
      );

    default:
      return null;
  }
};

export const CardArtwork: React.FC<CardArtworkProps> = ({
  cardId,
  className = '',
  mysteryMode = false,
}) => {
  const def = CARD_DEFINITIONS[cardId];
  const [imgFailed, setImgFailed] = useState(false);

  if (mysteryMode) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#170c29] ${className}`}>
        <svg viewBox="0 0 240 176" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="mysteryGlow" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#4f2288" />
              <stop offset="60%" stopColor="#1e0b38" />
              <stop offset="100%" stopColor="#0d051a" />
            </radialGradient>
          </defs>
          <rect width="240" height="176" fill="url(#mysteryGlow)" />
          <circle cx="120" cy="88" r="56" fill="none" stroke="#d594ff" strokeWidth="1.4" strokeDasharray="4 6" opacity="0.55" />
          <circle cx="120" cy="88" r="38" fill="none" stroke="#ffd257" strokeWidth="1.2" opacity="0.45" />
          <text
            x="120"
            y="100"
            textAnchor="middle"
            fill="#f7e2ff"
            fontSize="40"
            fontWeight="800"
            fontFamily="Fredoka, sans-serif"
            letterSpacing="4"
          >
            ???
          </text>
        </svg>
      </div>
    );
  }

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
