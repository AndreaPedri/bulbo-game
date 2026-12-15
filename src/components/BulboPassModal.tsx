import React from 'react';
import { motion } from 'motion/react';
import { Check, Crown, Gift, Lock, Sparkles, Star, X } from 'lucide-react';
import {
  ALL_SHOP_ITEMS,
  BULBO_PASS_MAX_LEVEL,
  BULBO_PASS_PRICE,
  BULBO_PASS_TIERS,
  formatCoins,
  getBulboPassXpInCurrentLevel,
  type BulboPassTier,
  type PlayerCosmetics,
} from '../data/shop';
import type { BulboPassProgress } from '../types/social';
import { soundFX } from '../utils/sound';
import { CoinIcon, ShopItemPreview } from './ProfileCosmetics';

interface BulboPassModalProps {
  coins: number;
  isAdmin?: boolean;
  bulboPass: BulboPassProgress;
  equipped: PlayerCosmetics;
  onUnlockPass: () => void;
  onClaimLevel: (level: number) => boolean;
  onClaimAll?: () => number;
  onClose: () => void;
}

const TierRewardIcon: React.FC<{ tier: BulboPassTier; equipped: PlayerCosmetics }> = ({
  tier,
  equipped,
}) => {
  if (tier.itemCategory && tier.itemId) {
    const item = ALL_SHOP_ITEMS.find(
      (i) => i.category === tier.itemCategory && i.id === tier.itemId
    );
    if (item) {
      return <ShopItemPreview item={item} equipped={equipped} />;
    }
  }
  return (
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#352611] to-[#1f160a] border-2 border-[#d99b26] flex items-center justify-center shadow-inner">
      <CoinIcon className="w-7 h-7" />
    </div>
  );
};

export const BulboPassModal: React.FC<BulboPassModalProps> = ({
  coins,
  isAdmin = false,
  bulboPass,
  equipped,
  onUnlockPass,
  onClaimLevel,
  onClaimAll,
  onClose,
}) => {
  const progress = getBulboPassXpInCurrentLevel(bulboPass.xp);
  const canAfford = isAdmin || coins >= BULBO_PASS_PRICE;
  const missingCoins = isAdmin ? 0 : Math.max(0, BULBO_PASS_PRICE - coins);

  const claimableCount = bulboPass.unlocked
    ? BULBO_PASS_TIERS.filter(
        (t) => progress.level >= t.level && !bulboPass.claimedLevels.includes(t.level)
      ).length
    : 0;

  const claimedCount = bulboPass.unlocked ? bulboPass.claimedLevels.length : 0;

  const handleClaim = (level: number) => {
    const ok = onClaimLevel(level);
    if (ok) {
      soundFX.play('giftOpen');
    } else {
      soundFX.play('error');
    }
  };

  const handleClaimAll = () => {
    if (!onClaimAll) return;
    const count = onClaimAll();
    if (count > 0) {
      soundFX.play('legendary');
    } else {
      soundFX.play('error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/82 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="wood-frame rounded-[18px] p-1.5 sm:p-2.5 max-w-5xl w-full max-h-[93dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[12px] border border-[#5e3d20] flex flex-col max-h-[calc(93dvh-14px)] overflow-hidden">
          {/* Header Imperiale */}
          <div className="relative flex items-center justify-between gap-2.5 px-3.5 sm:px-6 py-3 sm:py-3.5 bg-gradient-to-r from-[#13291d] via-[#214530] to-[#17281d] border-b-2 border-[#d49f41]/80 text-[#f8eed6] overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_22%_50%,#ffd65c_0%,transparent_55%)]"
            />
            <div className="relative flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#ffe27a] via-[#f0b429] to-[#b87410] text-[#17281d] flex items-center justify-center border-2 border-[#fff4bf] shrink-0 shadow-[0_0_16px_rgba(255,214,92,0.45)]">
                <Crown className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display font-bold text-base sm:text-xl text-[#ffe899] truncate">
                    Bulbo Pass Imperiale
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-[#2a4d37] border border-[#6ef29e]/50 text-[#a8ffca] font-mono-num text-[10px] sm:text-[11px] font-bold">
                    {BULBO_PASS_MAX_LEVEL} LIVELLI
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[#cde3cc] truncate">
                  Sali di livello giocando e riscatta premi cosmetici esclusivi
                </p>
              </div>
            </div>

            <div className="relative flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#20170d] border border-[#b8893f]/75 text-[#ffe08a] font-mono-num text-xs sm:text-sm font-bold">
                <CoinIcon className="w-4 h-4" />
                <span>{formatCoins(coins, isAdmin)}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Chiudi Bulbo Pass"
                className="w-10 h-10 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Barra Progressione + Azione Acquisto / Riscatta Tutto */}
          <div className="px-3.5 sm:px-6 py-3.5 sm:py-4 bg-gradient-to-b from-[#f3e5c8] to-[#ead6ae] border-b border-[#c5ab7f] flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 font-display font-bold text-sm sm:text-base text-[#2b1d10]">
                  <Sparkles className="w-4 h-4 text-[#a36610]" />
                  Livello Raggiunto:{' '}
                  <span className="font-mono-num text-[#1c4b2d]">
                    {progress.level} / {BULBO_PASS_MAX_LEVEL}
                  </span>
                  {bulboPass.unlocked && (
                    <span className="ml-1 px-2 py-0.5 rounded-md bg-[#234a2e]/15 text-[#1b4a28] text-[11px] font-mono-num font-bold">
                      {claimedCount}/{BULBO_PASS_MAX_LEVEL} riscattati
                    </span>
                  )}
                </span>
                <span className="font-mono-num text-xs font-bold text-[#5a4229]">
                  {progress.isMax
                    ? 'LIVELLO MASSIMO!'
                    : `${progress.currentLevelXp} / ${progress.requiredXp} PE`}
                </span>
              </div>

              <div className="w-full h-4 rounded-full bg-[#241a10] border border-[#8c6838] overflow-hidden p-0.5 shadow-inner">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{
                    scaleX: progress.isMax
                      ? 1
                      : Math.max(0.03, progress.currentLevelXp / progress.requiredXp),
                  }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[#45a858] via-[#8ef075] to-[#ffd65c] origin-left shadow-[0_0_12px_rgba(255,214,92,0.55)]"
                />
              </div>

              <p className="text-[11px] sm:text-xs font-semibold text-[#59422b]">
                +120 PE a vittoria · +75 PE a partita completata · Traguardi speciali ogni 5 livelli
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {bulboPass.unlocked ? (
                <>
                  {claimableCount > 1 && onClaimAll && (
                    <motion.button
                      type="button"
                      onClick={handleClaimAll}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#ffd65c] to-[#f0b429] text-[#1c1309] border-2 border-[#fff2bd] font-display font-bold text-xs sm:text-sm shadow-md cursor-pointer"
                    >
                      <Gift className="w-4 h-4" />
                      <span>Riscatta Tutto ({claimableCount})</span>
                    </motion.button>
                  )}
                  <div className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#1d462b] border-2 border-[#6ef29e]/75 text-[#d9ffea] font-display font-bold text-xs sm:text-sm shadow">
                    <Check className="w-4 h-4 text-[#6ef29e]" />
                    Pass Attivo
                  </div>
                </>
              ) : (
                <motion.button
                  type="button"
                  disabled={!canAfford}
                  onClick={onUnlockPass}
                  whileHover={canAfford ? { scale: 1.03, y: -1 } : undefined}
                  whileTap={canAfford ? { scale: 0.96 } : undefined}
                  className={`w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-display font-bold text-sm sm:text-base transition-all shrink-0 ${
                    canAfford
                      ? 'bg-gradient-to-r from-[#d99b26] via-[#f2be49] to-[#ffd65c] text-[#1c1309] border-2 border-[#fff0b3] shadow-[0_8px_24px_rgba(217,155,38,0.45)] cursor-pointer'
                      : 'bg-[#cbbba0] text-[#5e5243] border border-[#9e8e75] cursor-not-allowed'
                  }`}
                >
                  <Crown className="w-4 h-4" />
                  <span>
                    {canAfford
                      ? `Sblocca Pass · ${BULBO_PASS_PRICE} Semi`
                      : `Servono ${BULBO_PASS_PRICE} Semi (-${missingCoins})`}
                  </span>
                </motion.button>
              )}
            </div>
          </div>

          {!bulboPass.unlocked && (
            <div className="px-3.5 sm:px-6 py-2.5 bg-[#2e251d] text-[#eadbc5] text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-2 text-center border-b border-[#5e4b3a]">
              <Lock className="w-3.5 h-3.5 text-[#ffd65c] shrink-0" />
              <span>
                I livelli raggiunti si accumulano sempre, ma i premi restano bloccati finché non
                acquisti il Pass ({BULBO_PASS_PRICE} Semi).
              </span>
            </div>
          )}

          {/* Griglia 30 Livelli */}
          <div className="p-3 sm:p-5 overflow-y-auto botanical-scroll bg-[radial-gradient(circle_at_50%_10%,#213527_0%,#152119_100%)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
            {BULBO_PASS_TIERS.map((tier) => {
              const reached = progress.level >= tier.level;
              const isClaimed = bulboPass.unlocked && bulboPass.claimedLevels.includes(tier.level);
              const canClaim = bulboPass.unlocked && reached && !isClaimed;
              const lockedWithoutPass = !bulboPass.unlocked;
              const isMilestone = tier.level % 5 === 0 || tier.level === BULBO_PASS_MAX_LEVEL;
              const isCosmetic = Boolean(tier.itemId);

              return (
                <div
                  key={tier.level}
                  className={`relative rounded-xl border-2 p-2.5 sm:p-3 flex items-center gap-2.5 sm:gap-3 transition-all ${
                    lockedWithoutPass
                      ? 'bg-[#292825]/88 border-[#595650]/70 grayscale opacity-60'
                      : isClaimed
                      ? 'bg-[#1a3724] border-[#6ef29e]/65'
                      : canClaim
                      ? 'bg-gradient-to-br from-[#3e3015] to-[#291e0b] border-[#ffd65c] shadow-[0_0_20px_rgba(255,214,92,0.24)]'
                      : isMilestone
                      ? 'bg-[#233227]/95 border-[#c99b44]/60 opacity-90'
                      : 'bg-[#1f2921]/90 border-[#4b5e4d]/70 opacity-85'
                  }`}
                >
                  {isMilestone && !lockedWithoutPass && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 right-2.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#ffd65c] text-[#1c1309] text-[9px] font-display font-extrabold shadow"
                    >
                      <Star className="w-2.5 h-2.5 fill-current" />
                      {tier.level === BULBO_PASS_MAX_LEVEL ? 'SUPREMO' : 'TRAGUARDO'}
                    </span>
                  )}

                  {/* Badge Livello */}
                  <div
                    className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center font-mono-num font-bold shrink-0 border ${
                      lockedWithoutPass
                        ? 'bg-[#3d3b37] border-[#6e6b64] text-[#c7c3ba]'
                        : reached
                        ? 'bg-gradient-to-b from-[#ffe27a] to-[#e6a62e] border-[#fff4c2] text-[#1c1309]'
                        : isMilestone
                        ? 'bg-[#263529] border-[#c99b44]/75 text-[#ffe18c]'
                        : 'bg-[#172119] border-[#4b5e4c] text-[#9eb39d]'
                    }`}
                  >
                    <span className="text-[8.5px] leading-none opacity-80">LV</span>
                    <span className="text-sm leading-tight">{tier.level}</span>
                  </div>

                  {/* Anteprima Premio */}
                  <div className="shrink-0">
                    <TierRewardIcon tier={tier} equipped={equipped} />
                  </div>

                  {/* Testo Premio */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-display font-bold text-xs sm:text-[13px] text-[#f7eed7] truncate">
                        {tier.title}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-semibold text-[#bfd1bc] truncate">
                      {lockedWithoutPass
                        ? reached
                          ? 'Raggiunto · Bloccato'
                          : isCosmetic
                          ? 'Cosmetico Esclusivo'
                          : 'Premio Semi d’Oro'
                        : isClaimed
                        ? 'Riscattato'
                        : reached
                        ? 'Pronto da riscattare!'
                        : isCosmetic
                        ? `Esclusivo · Liv. ${tier.level}`
                        : `Richiede Livello ${tier.level}`}
                    </div>
                  </div>

                  {/* Stato / Bottone */}
                  <div className="shrink-0">
                    {lockedWithoutPass ? (
                      <div className="w-9 h-9 rounded-lg bg-[#3c3a36] border border-[#6a665e] flex items-center justify-center text-[#bdb8ae]">
                        <Lock className="w-4 h-4" />
                      </div>
                    ) : isClaimed ? (
                      <div className="w-9 h-9 rounded-lg bg-[#275938] border border-[#6ef29e] flex items-center justify-center text-[#9effbe]">
                        <Check className="w-4 h-4" />
                      </div>
                    ) : canClaim ? (
                      <button
                        type="button"
                        onClick={() => handleClaim(tier.level)}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#ffd65c] to-[#f0b429] text-[#1c1309] font-display font-bold text-xs shadow cursor-pointer hover:brightness-105"
                      >
                        Riscatta
                      </button>
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-[#172119] border border-[#455646] flex items-center justify-center text-[#7d917e]">
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
