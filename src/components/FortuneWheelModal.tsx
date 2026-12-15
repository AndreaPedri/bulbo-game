import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, RotateCw, Sparkles, X } from 'lucide-react';
import {
  DEFAULT_COSMETICS,
  formatCoins,
  formatProbabilityPercent,
  getShopItemByKey,
  getShopItemKey,
  getSliceProbabilityPercent,
  RARITY_WHEEL_STYLES,
  type ItemRarity,
  type MysteryCrateDefinition,
  type PlayerCosmetics,
} from '../data/shop';
import type { CrateSpinResult } from '../hooks/usePlayerProfile';
import { soundFX } from '../utils/sound';
import { CoinIcon, ShopItemPreview } from './ProfileCosmetics';

interface FortuneWheelModalProps {
  crate: MysteryCrateDefinition;
  coins: number;
  isAdmin?: boolean;
  equipped: PlayerCosmetics;
  onPurchaseSpin: () => CrateSpinResult | null;
  onEquipPrize?: (category: NonNullable<CrateSpinResult['slice']['itemCategory']>, id: string) => void;
  onClose: () => void;
}

const WHEEL_SIZE = 320;
const WHEEL_CENTER = WHEEL_SIZE / 2;
const WHEEL_RADIUS = 136;

const RARITY_LEGEND: ItemRarity[] = ['Comune', 'Raro', 'Epico', 'Leggendario'];

const BURST_PARTICLES = Array.from({ length: 16 }).map((_, idx) => {
  const angle = (idx / 16) * Math.PI * 2;
  const dist = idx % 2 === 0 ? 118 : 84;
  return {
    id: idx,
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist,
    size: idx % 3 === 0 ? 12 : 8,
    delay: (idx % 4) * 0.04,
  };
});

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export const FortuneWheelModal: React.FC<FortuneWheelModalProps> = ({
  crate,
  coins,
  isAdmin = false,
  equipped,
  onPurchaseSpin,
  onEquipPrize,
  onClose,
}) => {
  const [rotationDeg, setRotationDeg] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<CrateSpinResult | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [clapperTick, setClapperTick] = useState(false);
  const animRef = useRef<number | null>(null);
  const currentAngleRef = useRef(0);

  const slices = crate.slices;
  const sliceCount = slices.length;
  const sliceDeg = 360 / sliceCount;

  useEffect(() => {
    return () => {
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
      }
    };
  }, []);

  const pegs = useMemo(() => {
    return Array.from({ length: sliceCount }).map((_, idx) =>
      polarToCartesian(WHEEL_CENTER, WHEEL_CENTER, WHEEL_RADIUS + 3, idx * sliceDeg)
    );
  }, [sliceCount, sliceDeg]);

  const canAffordSpin = isAdmin || coins >= crate.price;

  const startSpin = () => {
    if (spinning || !canAffordSpin) {
      if (!canAffordSpin) soundFX.play('error');
      return;
    }

    const res = onPurchaseSpin();
    if (!res) {
      soundFX.play('error');
      return;
    }

    setSpinResult(null);
    setSpinning(true);

    const sliceCenter = res.sliceIndex * sliceDeg + sliceDeg / 2;
    const jitter = (Math.random() - 0.5) * (sliceDeg * 0.42);
    const desiredMod = (360 - ((sliceCenter + jitter) % 360) + 360) % 360;

    const startAngle = currentAngleRef.current;
    const startMod = ((startAngle % 360) + 360) % 360;
    const deltaMod = (desiredMod - startMod + 360) % 360;
    const extraSpins = 360 * (6 + Math.floor(Math.random() * 2));
    const targetAngle = startAngle + extraSpins + deltaMod;

    const durationMs = 4600;
    const startTime = performance.now();
    let lastPegBucket = Math.floor(startAngle / sliceDeg);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 4.2);
      const angle = startAngle + (targetAngle - startAngle) * eased;
      currentAngleRef.current = angle;
      setRotationDeg(angle);

      const pegBucket = Math.floor(angle / sliceDeg);
      if (pegBucket !== lastPegBucket) {
        lastPegBucket = pegBucket;
        soundFX.play('wheelTick');
        setClapperTick(true);
        window.setTimeout(() => setClapperTick(false), 70);
      }

      if (t < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        setSpinning(false);
        setSpinResult(res);
        setBurstKey((k) => k + 1);
        if (res.slice.rarity === 'Leggendario' || res.slice.rarity === 'Epico') {
          soundFX.play('legendary');
        } else if (res.slice.rarity === 'Raro') {
          soundFX.play('bloom');
        } else if (res.slice.rewardType === 'coins') {
          soundFX.play('coin');
        } else {
          soundFX.play('sprout');
        }
      }
    };

    animRef.current = requestAnimationFrame(step);
  };

  const prizeShopItem =
    spinResult?.slice.itemCategory && spinResult?.slice.itemId
      ? getShopItemByKey(getShopItemKey(spinResult.slice.itemCategory, spinResult.slice.itemId))
      : undefined;

  const wonRarity = spinResult?.slice.rarity;
  const rarityStyle = wonRarity ? RARITY_WHEEL_STYLES[wonRarity] : null;
  const isRareWin =
    wonRarity === 'Raro' || wonRarity === 'Epico' || wonRarity === 'Leggendario';
  const probabilityLabel = spinResult
    ? formatProbabilityPercent(getSliceProbabilityPercent(slices, spinResult.slice))
    : null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-2.5 sm:p-4 bg-black/82 backdrop-blur-sm"
      onClick={() => {
        if (!spinning) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 14 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="wood-frame rounded-[20px] p-2 sm:p-2.5 max-w-xl w-full max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[14px] border border-[#5e3d20] flex flex-col max-h-[calc(92vh-16px)] overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-[#e9d9b8] border-b border-[#c9b38c]">
            <h2 className="font-display font-bold text-base sm:text-lg text-[#2d1e10] truncate">
              {crate.name}
            </h2>
            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2a1d11] text-[#ffe08a] border border-[#b8893f]/60">
                <CoinIcon className="w-4 h-4" />
                <span className="font-mono-num text-sm font-bold">
                  {formatCoins(coins, isAdmin)}
                </span>
              </div>
              <button
                type="button"
                disabled={spinning}
                onClick={onClose}
                aria-label="Chiudi ruota della fortuna"
                className="w-10 h-10 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c] disabled:opacity-45 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative p-4 sm:p-5 overflow-y-auto botanical-scroll bg-[radial-gradient(circle_at_50%_36%,#243a29_0%,#152118_75%,#0e1610_100%)] text-[#f7f0df] flex flex-col items-center gap-4">
            {/* Celebrazione Raro / Epico / Leggendario */}
            <AnimatePresence>
              {spinResult && isRareWin && rarityStyle && (
                <motion.div
                  key={`rare-fx-${burstKey}`}
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center z-0"
                >
                  {/* Raggi rotanti dietro al premio */}
                  <motion.svg
                    viewBox="0 0 240 240"
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: wonRarity === 'Leggendario' ? 9 : 14, repeat: Infinity, ease: 'linear' }}
                    className="w-[420px] h-[420px] opacity-30"
                  >
                    {Array.from({ length: 12 }).map((_, i) => {
                      const angle = i * 30;
                      return (
                        <polygon
                          key={i}
                          points="120,120 107,0 133,0"
                          fill={rarityStyle.glow}
                          transform={`rotate(${angle} 120 120)`}
                        />
                      );
                    })}
                  </motion.svg>

                  {/* Onda d'urto luminosa */}
                  <motion.div
                    initial={{ scale: 0.25, opacity: 0.85 }}
                    animate={{ scale: 2.3, opacity: 0 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    style={{ borderColor: rarityStyle.glow }}
                    className="absolute w-40 h-40 rounded-full border-4"
                  />
                  <motion.div
                    initial={{ scale: 0.2, opacity: 0.7 }}
                    animate={{ scale: 1.9, opacity: 0 }}
                    transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    style={{ backgroundColor: rarityStyle.glow }}
                    className="absolute w-32 h-32 rounded-full blur-2xl"
                  />

                  {/* Scintille radiali */}
                  {BURST_PARTICLES.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ x: 0, y: 30, scale: 0, opacity: 1 }}
                      animate={{
                        x: p.dx,
                        y: 30 + p.dy,
                        scale: [0, 1.35, 0],
                        opacity: [1, 0.95, 0],
                        rotate: [0, 160],
                      }}
                      transition={{ duration: 1.05, delay: p.delay, ease: 'easeOut' }}
                      style={{
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.id % 2 === 0 ? rarityStyle.glow : '#fff4bf',
                      }}
                      className="absolute rounded-sm shadow-[0_0_8px_currentColor]"
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Ruota della Fortuna Colorata per Rarità */}
            <div className="relative z-10 flex items-center justify-center pt-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-35 transition-colors duration-500"
                style={{ backgroundColor: rarityStyle ? rarityStyle.glow : crate.accentHex }}
              />

              {/* Puntatore superiore */}
              <motion.div
                animate={{ rotate: clapperTick ? -18 : 0 }}
                transition={{ duration: 0.07, ease: 'easeOut' }}
                style={{ originX: '50%', originY: '6px' }}
                className="absolute -top-1 z-20 pointer-events-none"
              >
                <svg viewBox="0 0 36 42" className="w-9 h-10 drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)]">
                  <path
                    d="M18 40 L5 10 Q5 2 18 2 Q31 2 31 10 Z"
                    fill="#f2be4c"
                    stroke="#4a2b0d"
                    strokeWidth="2.4"
                  />
                  <circle cx="18" cy="11" r="4" fill="#4a2b0d" />
                </svg>
              </motion.div>

              <svg
                viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
                className="w-[264px] h-[264px] sm:w-[304px] sm:h-[304px] drop-shadow-[0_18px_36px_rgba(0,0,0,0.72)] select-none"
              >
                <circle
                  cx={WHEEL_CENTER}
                  cy={WHEEL_CENTER}
                  r={WHEEL_RADIUS + 14}
                  fill="#4d3017"
                  stroke="#d99b26"
                  strokeWidth="4"
                />
                <circle
                  cx={WHEEL_CENTER}
                  cy={WHEEL_CENTER}
                  r={WHEEL_RADIUS + 5}
                  fill="#2d1b0c"
                  stroke="#966a2c"
                  strokeWidth="2"
                />

                <g
                  style={{
                    transform: `rotate(${rotationDeg}deg)`,
                    transformOrigin: `${WHEEL_CENTER}px ${WHEEL_CENTER}px`,
                  }}
                >
                  {slices.map((slice, idx) => {
                    const start = idx * sliceDeg;
                    const end = (idx + 1) * sliceDeg;
                    const midAngle = start + sliceDeg / 2;
                    const labelPos = polarToCartesian(
                      WHEEL_CENTER,
                      WHEEL_CENTER,
                      WHEEL_RADIUS * 0.64,
                      midAngle
                    );
                    const sStyle = RARITY_WHEEL_STYLES[slice.rarity];

                    return (
                      <g key={slice.id}>
                        <path
                          d={describeSlicePath(
                            WHEEL_CENTER,
                            WHEEL_CENTER,
                            WHEEL_RADIUS,
                            start,
                            end
                          )}
                          fill={sStyle.fill}
                          stroke="#ebd08a"
                          strokeWidth="1.8"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill={sStyle.text}
                          fontSize="10.2"
                          fontWeight="700"
                          fontFamily="Fredoka, Nunito, sans-serif"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle - 90} ${labelPos.x} ${labelPos.y})`}
                        >
                          {slice.label}
                        </text>
                      </g>
                    );
                  })}

                  {pegs.map((peg, i) => (
                    <circle
                      key={`peg_${i}`}
                      cx={peg.x}
                      cy={peg.y}
                      r="3.8"
                      fill="#ffe08a"
                      stroke="#5e3a12"
                      strokeWidth="1.4"
                    />
                  ))}
                </g>

                <circle
                  cx={WHEEL_CENTER}
                  cy={WHEEL_CENTER}
                  r="24"
                  fill="#3a2512"
                  stroke="#f0c050"
                  strokeWidth="3.5"
                />
                <circle cx={WHEEL_CENTER} cy={WHEEL_CENTER} r="10" fill="#ffd257" />
              </svg>
            </div>

            {/* Legenda colori rarità */}
            <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-semibold">
              {RARITY_LEGEND.map((rar) => {
                const hasRarity = slices.some((s) => s.rarity === rar);
                if (!hasRarity) return null;
                const st = RARITY_WHEEL_STYLES[rar];
                return (
                  <span key={rar} className="inline-flex items-center gap-1.5 text-[#dce8d4]">
                    <span
                      className="w-3 h-3 rounded-sm border border-[#ebd08a]/70"
                      style={{ backgroundColor: st.fill }}
                    />
                    <span>{rar}</span>
                  </span>
                );
              })}
            </div>

            {/* Esito della Ruota */}
            <AnimatePresence mode="wait">
              {spinResult && rarityStyle ? (
                <motion.div
                  key={`${spinResult.slice.id}-${burstKey}`}
                  initial={
                    isRareWin
                      ? { opacity: 0, scale: 0.78, y: 14 }
                      : { opacity: 0, scale: 0.92, y: 8 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                  style={{
                    borderColor: rarityStyle.border,
                    boxShadow: isRareWin ? `0 0 30px ${rarityStyle.glow}55` : undefined,
                  }}
                  className="relative z-10 overflow-hidden w-full rounded-2xl p-4 border-2 bg-gradient-to-br from-[#232f25] via-[#18221b] to-[#121a14] flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  {isRareWin && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: '-130%' }}
                      animate={{ x: '240%' }}
                      transition={{ duration: 1.15, ease: 'easeInOut' }}
                      className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg]"
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-3.5 min-w-0 w-full sm:w-auto">
                    <motion.div
                      animate={
                        isRareWin
                          ? { scale: [1, 1.12, 1], rotate: [0, -5, 5, 0] }
                          : undefined
                      }
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className="shrink-0"
                    >
                      {prizeShopItem ? (
                        <ShopItemPreview item={prizeShopItem} equipped={equipped ?? DEFAULT_COSMETICS} />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#2a1f10] border border-[#f0c050] flex items-center justify-center">
                          <CoinIcon className="w-7 h-7" />
                        </div>
                      )}
                    </motion.div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-md"
                          style={{
                            backgroundColor: rarityStyle.badgeBg,
                            color: rarityStyle.badgeText,
                          }}
                        >
                          {spinResult.slice.rarity}
                        </span>
                        {probabilityLabel && (
                          <span className="text-[11px] font-mono-num font-bold px-2.5 py-0.5 rounded-md bg-[#121a14] border border-[#b89b6c]/55 text-[#f7dca1]">
                            Probabilità: {probabilityLabel}
                          </span>
                        )}
                        {isRareWin && (
                          <motion.span
                            animate={{ rotate: [0, 14, -14, 0], scale: [1, 1.18, 1] }}
                            transition={{ duration: 1.1, repeat: Infinity }}
                            style={{ color: rarityStyle.glow }}
                          >
                            <Sparkles className="w-4 h-4" />
                          </motion.span>
                        )}
                      </div>

                      <h3 className="font-display font-bold text-base sm:text-lg text-[#fff2d1] mt-1 truncate">
                        {prizeShopItem ? prizeShopItem.name : `${spinResult.coinsAwarded} Semi d’Oro`}
                      </h3>
                      <p className="text-xs text-[#c7d6be]">
                        {spinResult.slice.rewardType === 'coins'
                          ? `+${spinResult.coinsAwarded} Semi aggiunti al borsello!`
                          : spinResult.unlockedNew
                          ? 'Nuovo oggetto sbloccato!'
                          : `Già posseduto: +${spinResult.coinsAwarded} Semi d’Oro!`}
                      </p>
                    </div>
                  </div>

                  {spinResult.unlockedNew &&
                    spinResult.slice.itemCategory &&
                    spinResult.slice.itemId &&
                    onEquipPrize && (
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.play('draw');
                          onEquipPrize(spinResult.slice.itemCategory!, spinResult.slice.itemId!);
                        }}
                        className="relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#d99b26] text-[#1c1309] font-display font-bold text-xs hover:bg-[#ebb142] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Equipaggia
                      </button>
                    )}
                </motion.div>
              ) : (
                <motion.div
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="relative z-10 text-xs text-[#bfd0b7] text-center"
                >
                  {spinning
                    ? 'La ruota gira…'
                    : `Premi per girare la ruota (${crate.price} Semi).`}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Azione Gira */}
            <div className="relative z-10 flex items-center justify-center gap-3 w-full">
              <motion.button
                type="button"
                disabled={spinning || !canAffordSpin}
                onClick={startSpin}
                whileHover={!spinning && canAffordSpin ? { scale: 1.03, y: -1 } : undefined}
                whileTap={!spinning && canAffordSpin ? { scale: 0.96 } : undefined}
                className={`inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[46px] rounded-xl font-display font-bold text-base transition-colors ${
                  spinning
                    ? 'bg-[#364438] text-[#9eb3a0] cursor-wait'
                    : canAffordSpin
                    ? 'bg-[#d99b26] text-[#1c1309] hover:bg-[#ebb142] shadow-[0_8px_22px_rgba(217,155,38,0.35)] cursor-pointer'
                    : 'bg-[#33271a] text-[#8d7b63] cursor-not-allowed'
                }`}
              >
                <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
                <span>
                  {spinning
                    ? 'Giro in corso…'
                    : spinResult
                    ? `Gira ancora (${crate.price})`
                    : `Gira la Ruota (${crate.price})`}
                </span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
