import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Lock, Shield, ShieldCheck } from 'lucide-react';
import { CardId, PlantStack } from '../types/game';
import { CardArtwork } from './CardArtwork';

interface PlantSlotProps {
  plant: PlantStack;
  pianoActive: boolean;
  marioDastiActive: boolean;
  dastiCount: number;
  ownerHasPlacca: boolean;
  isValidTarget?: boolean;
  dimmed?: boolean;
  onSelectTarget?: () => void;
  onInspectPlant?: (plant: PlantStack) => void;
}

export const PlantSlot: React.FC<PlantSlotProps> = ({
  plant,
  pianoActive,
  marioDastiActive,
  dastiCount,
  ownerHasPlacca,
  isValidTarget = false,
  dimmed = false,
  onSelectTarget,
  onInspectPlant,
}) => {
  const prefersReducedMotion = useReducedMotion();

  let plantPoints = plant.lilyCard ? 5 : 1 + (plant.sproutCard ? 2 : 0);
  if (pianoActive) plantPoints += 1;
  if (plant.rootCard) plantPoints += 1;
  if (plant.siliconeCard) plantPoints += 2;
  if (plant.crustCard) plantPoints += 2;
  if (plant.lilyCard && marioDastiActive) plantPoints *= 2;
  const dastiExtra = plant.lilyCard ? dastiCount * 2 : 0;
  const displayPoints = plantPoints + dastiExtra;

  const isProtected =
    ownerHasPlacca ||
    Boolean(plant.rootCard) ||
    Boolean(plant.membraneCard) ||
    Boolean(plant.siliconeCard) ||
    Boolean(plant.crustCard);

  const topStageId: CardId = plant.lilyCard
    ? 'giglio'
    : plant.sproutCard
    ? 'germoglio'
    : 'bulbo';

  const stageLabel = plant.lilyCard
    ? 'Giglio'
    : plant.sproutCard
    ? 'Germoglio'
    : 'Bulbo';

  const handleClick = () => {
    if (isValidTarget && onSelectTarget) {
      onSelectTarget();
      return;
    }
    onInspectPlant?.(plant);
  };

  const growthSignature = `${topStageId}-${plant.rootCard ? 'r' : '0'}-${
    plant.membraneCard ? 'm' : '0'
  }-${plant.siliconeCard ? 's' : '0'}-${plant.crustCard ? 'c' : '0'}`;

  const stackLayers =
    1 +
    (plant.rootCard ? 1 : 0) +
    (plant.sproutCard ? 1 : 0) +
    (plant.lilyCard ? 1 : 0) +
    (plant.siliconeCard ? 1 : 0) +
    (plant.crustCard ? 1 : 0);

  const stackShadow =
    stackLayers >= 4
      ? 'shadow-[0_3px_0_#d8c8a6,0_6px_0_#bda982,0_9px_0_#9f8b66,0_14px_24px_rgba(0,0,0,0.48)]'
      : stackLayers === 3
      ? 'shadow-[0_3px_0_#d8c8a6,0_6px_0_#bda982,0_12px_22px_rgba(0,0,0,0.45)]'
      : stackLayers === 2
      ? 'shadow-[0_3px_0_#d8c8a6,0_10px_20px_rgba(0,0,0,0.42)]'
      : 'shadow-[0_8px_20px_rgba(0,0,0,0.4)]';

  return (
    <motion.button
      layout
      type="button"
      onClick={handleClick}
      initial={{ opacity: 0, scale: 0.72, y: 18 }}
      animate={
        isValidTarget
          ? { opacity: 1, scale: prefersReducedMotion ? 1.03 : [1.02, 1.06, 1.02], y: 0 }
          : plant.lilyCard && !prefersReducedMotion
          ? { opacity: dimmed ? 0.42 : 1, scale: 1, y: [0, -2.5, 0] }
          : { opacity: dimmed ? 0.42 : 1, scale: 1, y: 0 }
      }
      exit={{ opacity: 0, scale: 0.75, y: 12 }}
      whileHover={{ y: -5, scale: 1.03 }}
      whileTap={{ scale: 0.94 }}
      transition={
        isValidTarget && !prefersReducedMotion
          ? { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }
          : plant.lilyCard && !prefersReducedMotion
          ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          : { type: 'spring', stiffness: 420, damping: 24 }
      }
      className={`relative flex flex-col w-[104px] sm:w-[144px] rounded-[13px] sm:rounded-[14px] overflow-hidden border-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050] cursor-pointer ${stackShadow} ${
        isValidTarget
          ? 'target-highlight border-[#ffe08a] bg-[#2a492f]'
          : plant.siliconeCard
          ? 'border-[#86e3d4] bg-[#1e2d22] hover:border-[#b5f7ec]'
          : plant.crustCard
          ? 'border-[#df9962] bg-[#1e2d22] hover:border-[#f2b885]'
          : plant.lilyCard
          ? 'border-[#ffd466] bg-[#1e2d22] hover:border-[#ffe89e]'
          : plant.sproutCard
          ? 'border-[#7ec866]/80 bg-[#1e2d22] hover:border-[#a2e88b]'
          : 'border-[#d6c29b]/70 bg-[#1e2d22] hover:border-[#f0c465]'
      }`}
    >
      <motion.span
        key={growthSignature}
        aria-hidden="true"
        initial={{ opacity: 0.92, scale: 0.68 }}
        animate={{ opacity: 0, scale: 1.48 }}
        transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-none absolute inset-0 z-20 rounded-[14px] border-2 ${
          topStageId === 'giglio'
            ? 'border-[#ffe596]'
            : topStageId === 'germoglio'
            ? 'border-[#7ee089]'
            : plant.siliconeCard || plant.membraneCard
            ? 'border-[#8be4dc]'
            : plant.crustCard
            ? 'border-[#df9962]'
            : 'border-[#ebb142]'
        }`}
      />

      <motion.div
        key={topStageId}
        initial={{ scale: 1.15, opacity: 0.72 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
        className="relative h-[62px] sm:h-[82px] w-full bg-[#efe4cc]"
      >
        <CardArtwork cardId={topStageId} />

        <motion.span
          key={displayPoints}
          initial={{ scale: 1.32 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 450, damping: 16 }}
          className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 font-mono-num text-[11px] sm:text-sm font-bold px-1.5 sm:px-2 py-0.5 rounded-lg bg-[#23170d]/92 text-[#ffe08a] border border-[#d6aa4e]/80 shadow-md"
        >
          {displayPoints} PT
        </motion.span>

        <div className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 flex items-center gap-0.5 sm:gap-1">
          {plant.crustCard && (
            <span
              title="Rivestita da La Crosta (+2 PT)"
              className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#4a2611]/95 text-[#ffbe85] ring-1 ring-[#df9962]/70 flex items-center justify-center shadow"
            >
              <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </span>
          )}
          {isProtected && (
            <span
              title={plant.siliconeCard ? 'Sigillata dal Silicone (+2 PT)' : 'Pianta protetta'}
              className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center shadow ${
                plant.siliconeCard
                  ? 'bg-[#19403a]/95 text-[#9ef7e8] ring-1 ring-[#9ef7e8]/60'
                  : 'bg-[#1a3322]/92 text-[#92e0a5]'
              }`}
            >
              <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </span>
          )}
          {plant.membraneCard && (
            <span
              title="Bloccata dalla Membrana"
              className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#193d38]/92 text-[#93ede0] flex items-center justify-center shadow"
            >
              <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </span>
          )}
        </div>

        {plant.membraneCard && (
          <div className="pointer-events-none absolute inset-0 bg-[#6fd1c1]/25 ring-2 ring-inset ring-[#93ede0]/85" />
        )}
        {plant.siliconeCard && !plant.membraneCard && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#5bbab0]/15 via-transparent to-white/25 ring-2 ring-inset ring-[#9ef7e8]/70" />
        )}
        {plant.crustCard && !plant.siliconeCard && !plant.membraneCard && (
          <div className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-[#df9962]/70" />
        )}
      </motion.div>

      {/* Barra inferiore bold e leggibile */}
      <div className="px-1.5 sm:px-2.5 py-1 sm:py-2 bg-[#231a11] flex items-center justify-between gap-1">
        <span className="font-display font-bold text-[11px] sm:text-[13px] text-[#fff0ca] truncate">
          {stageLabel}
        </span>

        <div
          className="flex items-center gap-0.5 sm:gap-1 shrink-0"
          title={`Radice: ${plant.rootCard ? 'Sì' : 'No'} · Bulbo: Sì · Germoglio: ${
            plant.sproutCard ? 'Sì' : 'No'
          } · Giglio: ${plant.lilyCard ? 'Sì' : 'No'}${
            plant.crustCard ? ' · Crosta (+2)' : ''
          }`}
        >
          <span
            className={`w-2 h-1.5 sm:w-2.5 sm:h-2 rounded-full transition-colors ${
              plant.rootCard ? 'bg-[#d99b26]' : 'bg-[#4f4232]'
            }`}
          />
          <span className="w-2 h-1.5 sm:w-2.5 sm:h-2 rounded-full bg-[#f0c050]" />
          <span
            className={`w-2 h-1.5 sm:w-2.5 sm:h-2 rounded-full transition-colors ${
              plant.sproutCard ? 'bg-[#73b85a]' : 'bg-[#4f4232]'
            }`}
          />
          <span
            className={`w-2 h-1.5 sm:w-2.5 sm:h-2 rounded-full transition-colors ${
              plant.lilyCard ? 'bg-[#fff3cf]' : 'bg-[#4f4232]'
            }`}
          />
        </div>
      </div>
    </motion.button>
  );
};
