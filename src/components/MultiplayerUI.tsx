import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Link2, ShoppingBag, Swords, User, Users, X } from 'lucide-react';
import { DEFAULT_COSMETICS, getNameColorHex, type PlayerCosmetics } from '../data/shop';
import type {
  IncomingChallenge,
  OnlinePlayer,
  SentChallenge,
} from '../types/multiplayer';
import { ProfileAvatar, TableCompanion } from './ProfileCosmetics';

interface MultiplayerModalProps {
  connected: boolean;
  playerName: string;
  bio: string;
  equipped: PlayerCosmetics;
  otherPlayers: OnlinePlayer[];
  sentChallenge: SentChallenge | null;
  notice: string | null;
  onClearNotice: () => void;
  onOpenProfile: () => void;
  onOpenShop: () => void;
  onSendChallenge: (toId: string) => void;
  onCancelChallenge: (challengeId: string) => void;
  onClose: () => void;
}

export const MultiplayerModal: React.FC<MultiplayerModalProps> = ({
  connected,
  playerName,
  bio,
  equipped,
  otherPlayers,
  sentChallenge,
  notice,
  onClearNotice,
  onOpenProfile,
  onOpenShop,
  onSendChallenge,
  onCancelChallenge,
  onClose,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Fallback silenzioso se clipboard non disponibile
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/78 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="wood-frame rounded-[18px] p-2.5 max-w-xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[12px] border border-[#5e3d20] flex flex-col max-h-[calc(90vh-20px)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-[#e9d9b8] border-b border-[#c9b38c]">
            <div className="flex items-center gap-2.5 text-[#2d1e10]">
              <Users className="w-5 h-5 text-[#6d451c]" />
              <h2 className="font-display font-bold text-lg">Giocatori Online</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi giocatori"
              className="w-9 h-9 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto botanical-scroll p-5 space-y-4 text-[#2c2015]">
            {/* Il tuo profilo online (con bio e cosmetici) */}
            <div className="rounded-xl bg-[#18261b] border border-[#7d5b2e]/55 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <ProfileAvatar
                  avatarId={equipped.avatarId}
                  frameId={equipped.frameId}
                  size="md"
                />
                <div className="min-w-0">
                  <div
                    className="font-display font-bold text-base truncate"
                    style={{ color: getNameColorHex(equipped.nameColorId) }}
                  >
                    {playerName || 'Giardiniere'}
                  </div>
                  <p className="text-xs text-[#c3d6bc] truncate">
                    {bio || 'Aggiungi una bio dal tuo profilo'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {equipped.tableItemId !== 'none' && (
                  <div className="hidden sm:block">
                    <TableCompanion itemId={equipped.tableItemId} compact />
                  </div>
                )}
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2b422f] text-[#eaf3e5] border border-[#6e9664]/60 text-xs font-semibold hover:bg-[#35533a] transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Profilo</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenShop}
                  title="Apri Bottega"
                  aria-label="Apri Bottega"
                  className="w-8 h-8 rounded-lg bg-[#3a2614] text-[#f7dca1] border border-[#b8893f]/50 flex items-center justify-center hover:bg-[#4e341c] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Invita con 1 click */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#efe3c6] border border-[#cbb48c]">
              <div className="flex items-center gap-2.5 min-w-0">
                <Link2 className="w-4 h-4 text-[#6d451c] shrink-0" />
                <span className="text-xs text-[#4b3620] truncate">
                  Invita un amico al tuo stesso tavolo
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#faf4e8] border border-[#b89b6c] text-xs font-semibold text-[#3a2614] hover:bg-[#f0e3c7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#2c6638]" />
                    <span>Copiato!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copia Link</span>
                  </>
                )}
              </button>
            </div>

            {notice && (
              <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#e8d2a9] border border-[#b8893f] text-xs text-[#3b2814]">
                <span>{notice}</span>
                <button
                  type="button"
                  onClick={onClearNotice}
                  aria-label="Chiudi avviso"
                  className="text-[#5c4021] hover:text-[#2a1d12] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Lista giocatori connessi con bio e cosmetici */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#5c4329]">
                <span className="font-semibold">
                  Giocatori attivi ({otherPlayers.length})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      connected ? 'bg-[#3c8c4c]' : 'bg-[#b58438]'
                    }`}
                  />
                  {connected ? 'Connesso' : 'Connessione…'}
                </span>
              </div>

              {otherPlayers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#b89b6c] bg-[#f4ead4] px-4 py-6 text-center space-y-1.5">
                  <p className="text-sm font-medium text-[#3b2c1d]">
                    Nessun altro giocatore connesso ora
                  </p>
                  <p className="text-xs text-[#69523b]">
                    Apri un’altra scheda o invia il link a un amico.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto botanical-scroll pr-1">
                  {otherPlayers.map((player) => {
                    const isChallengedByMe = sentChallenge?.toId === player.id;
                    const busy = player.status === 'busy';
                    const pProfile = player.profile ?? DEFAULT_COSMETICS;

                    return (
                      <div
                        key={player.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-[#19281d] border border-[#5f7d5b]/45 text-[#f4ecd8]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ProfileAvatar
                            avatarId={pProfile.avatarId}
                            frameId={pProfile.frameId}
                            size="sm"
                          />
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="font-display font-bold text-sm truncate"
                                style={{
                                  color: getNameColorHex(pProfile.nameColorId),
                                }}
                              >
                                {player.name}
                              </span>
                              <span className="text-[11px] text-[#9eb897] whitespace-nowrap shrink-0">
                                ·{' '}
                                {isChallengedByMe
                                  ? 'In attesa…'
                                  : busy
                                  ? 'In partita'
                                  : 'Disponibile'}
                              </span>
                            </div>
                            {player.bio ? (
                              <p className="text-[11.5px] text-[#c5d6bf] truncate max-w-[260px]">
                                {player.bio}
                              </p>
                            ) : (
                              <p className="text-[11px] text-[#7b9477] italic">
                                Giardiniere del tavolo
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {pProfile.tableItemId !== 'none' && (
                            <div className="hidden sm:block">
                              <TableCompanion itemId={pProfile.tableItemId} compact />
                            </div>
                          )}

                          {isChallengedByMe && sentChallenge ? (
                            <button
                              type="button"
                              onClick={() => onCancelChallenge(sentChallenge.challengeId)}
                              className="px-3 py-1.5 rounded-lg bg-[#4e3820] text-[#f5dfb3] text-xs font-semibold hover:bg-[#624729] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Annulla
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busy || Boolean(sentChallenge)}
                              onClick={() => onSendChallenge(player.id)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                                busy || sentChallenge
                                  ? 'bg-[#253328] text-[#6d826f] cursor-not-allowed'
                                  : 'bg-[#d99b26] text-[#1c1309] hover:bg-[#ebb142] cursor-pointer'
                              }`}
                            >
                              <Swords className="w-3.5 h-3.5" />
                              Sfida
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

interface ChallengeNotificationsProps {
  challenges: IncomingChallenge[];
  onRespond: (challengeId: string, accept: boolean) => void;
}

export const ChallengeNotifications: React.FC<ChallengeNotificationsProps> = ({
  challenges,
  onRespond,
}) => {
  if (challenges.length === 0) return null;

  return (
    <div className="fixed top-16 right-4 z-50 flex flex-col gap-2.5 max-w-xs w-full pointer-events-none">
      <AnimatePresence>
        {challenges.map((ch) => (
          <motion.div
            key={ch.challengeId}
            initial={{ opacity: 0, x: 40, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="pointer-events-auto rounded-[14px] bg-[#19281d] p-3.5 border border-[#b8893f]/75 shadow-[0_14px_30px_rgba(0,0,0,0.6)] space-y-3"
          >
            <div className="flex items-start gap-2.5">
              {ch.fromProfile ? (
                <ProfileAvatar
                  avatarId={ch.fromProfile.avatarId}
                  frameId={ch.fromProfile.frameId}
                  size="sm"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#3a2614] text-[#f7dca1] flex items-center justify-center shrink-0">
                  <Swords className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0">
                <div
                  className="font-display font-bold text-sm truncate"
                  style={{
                    color: getNameColorHex(
                      ch.fromProfile?.nameColorId ?? DEFAULT_COSMETICS.nameColorId
                    ),
                  }}
                >
                  {ch.fromName} ti sfida!
                </div>
                <p className="text-xs text-[#c7d9c1] truncate">
                  {ch.fromBio || 'Vuoi sederti al tavolo per una partita?'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => onRespond(ch.challengeId, false)}
                className="px-3 py-1.5 rounded-lg bg-[#2a3b2e] text-[#dbe6d5] text-xs font-semibold hover:bg-[#364d3b] transition-colors cursor-pointer"
              >
                Rifiuta
              </button>
              <button
                type="button"
                onClick={() => onRespond(ch.challengeId, true)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#d99b26] text-[#1c1309] text-xs font-semibold hover:bg-[#ebb142] transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Accetta
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
