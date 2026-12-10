import React from 'react';
import { motion } from 'motion/react';
import { Lock, Shield } from 'lucide-react';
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
  let plantPoints = plant.lilyCard ? 5 : 1 + (plant.sproutCard ? 2 : 0);
  if (pianoActive) plantPoints += 1;
  if (plant.rootCard) plantPoints += 1;
  if (plant.lilyCard && marioDastiActive) plantPoints *= 2;
  const dastiExtra = plant.lilyCard ? dastiCount * 2 : 0;
  const displayPoints = plantPoints + dastiExtra;

  const isProtected = ownerHasPlacca || Boolean(plant.rootCard) || Boolean(plant.membraneCard);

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
  }`;

  const stackLayers =
    1 +
    (plant.rootCard ? 1 : 0) +
    (plant.sproutCard ? 1 : 0) +
    (plant.lilyCard ? 1 : 0);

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
      initial={{ opacity: 0, scale: 0.78, y: 16 }}
      animate={
        isValidTarget
          ? { opacity: 1, scale: [1.03, 1.07, 1.03], y: 0 }
          : plant.lilyCard
          ? { opacity: dimmed ? 0.42 : 1, scale: 1, y: [0, -2.5, 0] }
          : { opacity: dimmed ? 0.42 : 1, scale: 1, y: 0 }
      }
      exit={{ opacity: 0, scale: 0.8, y: 10 }}
      whileHover={{ y: -5, scale: 1.03 }}
      whileTap={{ scale: 0.95 }}
      transition={
        isValidTarget
          ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
          : plant.lilyCard
          ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          : { type: 'spring', stiffness: 420, damping: 24 }
      }
      className={`relative flex flex-col w-[132px] sm:w-[144px] rounded-[14px] overflow-hidden border-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050] cursor-pointer ${stackShadow} ${
        isValidTarget
          ? 'target-highlight border-[#ffe08a] bg-[#2a492f]'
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
        initial={{ opacity: 0.85, scale: 0.72 }}
        animate={{ opacity: 0, scale: 1.4 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-none absolute inset-0 z-20 rounded-[14px] border-2 ${
          topStageId === 'giglio'
            ? 'border-[#ffe596]'
            : topStageId === 'germoglio'
            ? 'border-[#7ee089]'
            : plant.membraneCard
            ? 'border-[#8be4dc]'
            : 'border-[#ebb142]'
        }`}
      />

      <motion.div
        key={topStageId}
        initial={{ scale: 1.12, opacity: 0.75 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative h-[82px] w-full bg-[#efe4cc]"
      >
        <CardArtwork cardId={topStageId} />

        <motion.span
          key={displayPoints}
          initial={{ scale: 1.28 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 440, damping: 18 }}
          className="absolute top-1.5 left-1.5 font-mono-num text-sm font-bold px-2.5 py-0.5 rounded-lg bg-[#23170d]/92 text-[#ffe08a] border border-[#d6aa4e]/80 shadow-md"
        >
          {displayPoints} PT
        </motion.span>

        <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
          {isProtected && (
            <span
              title="Pianta protetta"
              className="w-6 h-6 rounded-full bg-[#1a3322]/92 text-[#92e0a5] flex items-center justify-center shadow"
            >
              <Shield className="w-3.5 h-3.5" />
            </span>
          )}
          {plant.membraneCard && (
            <span
              title="Bloccata dalla Membrana"
              className="w-6 h-6 rounded-full bg-[#193d38]/92 text-[#93ede0] flex items-center justify-center shadow"
            >
              <Lock className="w-3.5 h-3.5" />
            </span>
          )}
        </div>

        {plant.membraneCard && (
          <div className="pointer-events-none absolute inset-0 bg-[#6fd1c1]/25 ring-2 ring-inset ring-[#93ede0]/85" />
        )}
      </motion.div>

      {/* Barra inferiore bold e leggibile */}
      <div className="px-2.5 py-2 bg-[#231a11] flex items-center justify-between gap-1.5">
        <span className="font-display font-bold text-[13px] text-[#fff0ca] truncate">
          {stageLabel}
        </span>

        <div
          className="flex items-center gap-1 shrink-0"
          title={`Radice: ${plant.rootCard ? 'Sì' : 'No'} · Bulbo: Sì · Germoglio: ${
            plant.sproutCard ? 'Sì' : 'No'
          } · Giglio: ${plant.lilyCard ? 'Sì' : 'No'}`}
        >
          <span
            className={`w-2.5 h-2 rounded-full transition-colors ${
              plant.rootCard ? 'bg-[#d99b26]' : 'bg-[#4f4232]'
            }`}
          />
          <span className="w-2.5 h-2 rounded-full bg-[#f0c050]" />
          <span
            className={`w-2.5 h-2 rounded-full transition-colors ${
              plant.sproutCard ? 'bg-[#73b85a]' : 'bg-[#4f4232]'
            }`}
          />
          <span
            className={`w-2.5 h-2 rounded-full transition-colors ${
              plant.lilyCard ? 'bg-[#fff3cf]' : 'bg-[#4f4232]'
            }`}
          />
        </div>
      </div>
    </motion.button>
  );
};
