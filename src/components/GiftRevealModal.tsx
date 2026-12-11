import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Gift, Sparkles } from 'lucide-react';
import {
  DEFAULT_COSMETICS,
  getShopItemByKey,
  getShopItemKey,
  type PlayerCosmetics,
} from '../data/shop';
import type { GiftRecord } from '../types/social';
import { soundFX } from '../utils/sound';
import { CoinIcon, ShopItemPreview } from './ProfileCosmetics';

interface GiftRevealModalProps {
  gift: GiftRecord;
  equipped: PlayerCosmetics;
  onClaim: (giftId: string) => void;
}

const GIFT_SPARKLES = [
  { id: 1, x: -115, y: -92, delay: 0.04, color: '#ffe58f' },
  { id: 2, x: 112, y: -88, delay: 0.08, color: '#a8ebb8' },
  { id: 3, x: -136, y: 12, delay: 0.1, color: '#ffd166' },
  { id: 4, x: 138, y: 18, delay: 0.14, color: '#ffe899' },
  { id: 5, x: -72, y: -138, delay: 0.07, color: '#fff3c4' },
  { id: 6, x: 76, y: -134, delay: 0.12, color: '#9ee8df' },
  { id: 7, x: -84, y: 108, delay: 0.16, color: '#ffd166' },
  { id: 8, x: 92, y: 104, delay: 0.18, color: '#a8ebb8' },
];

export const GiftRevealModal: React.FC<GiftRevealModalProps> = ({
  gift,
  equipped,
  onClaim,
}) => {
  const [stage, setStage] = useState<'wrapped' | 'opening' | 'revealed'>('wrapped');

  const shopItem =
    gift.giftType === 'item' && gift.itemCategory && gift.itemId
      ? getShopItemByKey(getShopItemKey(gift.itemCategory, gift.itemId))
      : undefined;

  const handleOpenBox = () => {
    if (stage !== 'wrapped') return;
    setStage('opening');
    soundFX.play('giftOpen');
    window.setTimeout(() => {
      setStage('revealed');
      soundFX.play(gift.giftType === 'coins' ? 'coin' : 'bloom');
    }, 820);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/84 backdrop-blur-md overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative max-w-md w-full flex flex-col items-center text-center gap-5"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-[#ffd875] tracking-wide uppercase">
            <Gift className="w-4 h-4" />
            <span>Pacco Regalo da {gift.fromUsername}</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#fff5dc]">
            {stage === 'revealed' ? 'Hai ricevuto un Dono!' : 'Un dono per il tuo giardino'}
          </h2>
        </div>

        {/* Scena animata Pacco Regalo Botanico */}
        <div className="relative h-64 w-full flex items-center justify-center">
          {/* Alone caldo */}
          <motion.div
            aria-hidden="true"
            animate={
              stage === 'wrapped'
                ? { scale: [0.95, 1.08, 0.95], opacity: [0.22, 0.42, 0.22] }
                : { scale: 1.35, opacity: 0.55 }
            }
            transition={{ duration: 2.2, repeat: stage === 'wrapped' ? Infinity : 0, ease: 'easeInOut' }}
            className="pointer-events-none absolute w-56 h-56 rounded-full bg-[#f5c85c]/30 blur-2xl"
          />

          {/* Particelle dorate all'apertura */}
          {stage !== 'wrapped' &&
            GIFT_SPARKLES.map((sp) => (
              <motion.span
                key={sp.id}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{ x: sp.x, y: sp.y, scale: [0.4, 1.35, 0], opacity: [1, 1, 0] }}
                transition={{ duration: 0.9, delay: sp.delay, ease: [0.16, 1, 0.3, 1] }}
                style={{ backgroundColor: sp.color }}
                className="pointer-events-none absolute w-3 h-3 rounded-full shadow-[0_0_10px_rgba(255,225,130,0.9)]"
              />
            ))}

          <AnimatePresence mode="wait">
            {stage !== 'revealed' ? (
              <motion.button
                key="gift-box"
                type="button"
                onClick={handleOpenBox}
                animate={
                  stage === 'wrapped'
                    ? { scale: [1, 1.035, 1], rotate: [0, -1.2, 1.2, 0] }
                    : { scale: [1, 1.12, 0.86], opacity: [1, 1, 0] }
                }
                transition={
                  stage === 'wrapped'
                    ? { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.78, ease: [0.16, 1, 0.3, 1] }
                }
                className="relative cursor-pointer focus-visible:outline-none"
                aria-label="Apri pacco regalo"
              >
                <svg viewBox="0 0 220 220" className="w-52 h-52 drop-shadow-[0_20px_35px_rgba(0,0,0,0.68)]">
                  {/* Ombra */}
                  <ellipse cx="110" cy="196" rx="70" ry="12" fill="#09100a" opacity="0.55" />

                  {/* Corpo cassetta in legno botanico */}
                  <rect
                    x="42"
                    y="88"
                    width="136"
                    height="100"
                    rx="14"
                    fill="#5c391d"
                    stroke="#d9a441"
                    strokeWidth="3"
                  />
                  <rect x="52" y="96" width="116" height="84" rx="8" fill="#462b14" />

                  {/* Nastro verticale dorato */}
                  <motion.rect
                    x="98"
                    y="88"
                    width="24"
                    height="100"
                    fill="#f2bf4e"
                    stroke="#8f5c14"
                    strokeWidth="1.5"
                    animate={stage === 'opening' ? { opacity: 0, scaleX: 1.5 } : { opacity: 1 }}
                    transition={{ duration: 0.45 }}
                  />
                  {/* Nastro orizzontale */}
                  <motion.rect
                    x="42"
                    y="128"
                    width="136"
                    height="20"
                    fill="#f2bf4e"
                    stroke="#8f5c14"
                    strokeWidth="1.5"
                    animate={stage === 'opening' ? { opacity: 0, scaleY: 0.2 } : { opacity: 1 }}
                    transition={{ duration: 0.45 }}
                  />

                  {/* Coperchio che si solleva e ruota */}
                  <motion.g
                    animate={
                      stage === 'opening'
                        ? { y: -52, rotate: -14, opacity: 0 }
                        : { y: 0, rotate: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    style={{ originX: '42px', originY: '88px' }}
                  >
                    <rect
                      x="34"
                      y="64"
                      width="152"
                      height="32"
                      rx="10"
                      fill="#734824"
                      stroke="#ffd266"
                      strokeWidth="3"
                    />
                    <rect x="96" y="64" width="28" height="32" fill="#f2bf4e" />
                    {/* Fiocco dorato + fogliolina */}
                    <path
                      d="M110 64 C90 36, 62 46, 78 64 Z"
                      fill="#ffd86e"
                      stroke="#8f5c14"
                      strokeWidth="2"
                    />
                    <path
                      d="M110 64 C130 36, 158 46, 142 64 Z"
                      fill="#ffd86e"
                      stroke="#8f5c14"
                      strokeWidth="2"
                    />
                    <circle cx="110" cy="60" r="8" fill="#ffe899" stroke="#8f5c14" strokeWidth="2" />
                    <path d="M120 48 Q134 38 138 48 Q128 54 120 48 Z" fill="#7fc765" stroke="#2d5224" strokeWidth="1.4" />
                  </motion.g>
                </svg>
              </motion.button>
            ) : (
              <motion.div
                key="gift-content"
                initial={{ opacity: 0, scale: 0.65, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                className="wood-frame rounded-[20px] p-2.5 w-full"
              >
                <div className="parchment-surface rounded-[14px] border border-[#5e3d20] p-5 flex flex-col items-center gap-3.5 text-[#2d1e10]">
                  <div className="p-3 rounded-2xl bg-[#1a291e] border border-[#b8893f]/70 shadow-inner">
                    {shopItem ? (
                      <ShopItemPreview item={shopItem} equipped={equipped ?? DEFAULT_COSMETICS} />
                    ) : (
                      <div className="flex items-center gap-2 px-3 py-1 text-[#ffe08a] font-mono-num font-bold text-xl">
                        <CoinIcon className="w-7 h-7" />
                        <span>+{gift.coinsAmount ?? 0}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1 text-xs font-bold text-[#7a4b14]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{shopItem ? shopItem.rarity : 'Pacchetto Semi d’Oro'}</span>
                    </div>
                    <h3 className="font-display font-bold text-xl">
                      {shopItem ? shopItem.name : `${gift.coinsAmount ?? 0} Semi d’Oro`}
                    </h3>
                    {shopItem && (
                      <p className="text-xs text-[#5e462d]">{shopItem.description}</p>
                    )}
                  </div>

                  <div className="w-full rounded-xl bg-[#e9d8b5] border border-[#c7ae7e] px-4 py-2.5 text-sm italic text-[#3a2815]">
                    “{gift.message}”
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {stage === 'wrapped' ? (
          <motion.button
            type="button"
            onClick={handleOpenBox}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="px-8 py-3.5 rounded-2xl bg-[#d99b26] text-[#1c1309] font-display font-bold text-lg shadow-[0_10px_26px_rgba(217,155,38,0.4)] hover:bg-[#ebb142] cursor-pointer"
          >
            Sciogli il Nastro e Apri!
          </motion.button>
        ) : stage === 'revealed' ? (
          <motion.button
            type="button"
            onClick={() => {
              soundFX.play('coin');
              onClaim(gift.id);
            }}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="px-8 py-3.5 rounded-2xl bg-[#2c5936] text-[#faf5e6] border-2 border-[#78a363] font-display font-bold text-lg shadow-lg hover:bg-[#387044] cursor-pointer"
          >
            Riscuoti Regalo
          </motion.button>
        ) : null}
      </motion.div>
    </div>
  );
};
