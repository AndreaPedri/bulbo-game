import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, ShoppingBag, User, X } from 'lucide-react';
import {
  BIO_MAX_LENGTH,
  BIO_PRESETS,
  getNameColorHex,
  getTableItemName,
  SHOP_AVATARS,
  SHOP_FRAMES,
  SHOP_NAME_COLORS,
  SHOP_TABLE_ITEMS,
  type PlayerCosmetics,
  type ShopCategory,
} from '../data/shop';
import { soundFX } from '../utils/sound';
import { CoinIcon, ProfileAvatar, TableCompanion } from './ProfileCosmetics';

interface ProfileModalProps {
  playerName: string;
  bio: string;
  coins: number;
  gamesPlayed: number;
  wins: number;
  equipped: PlayerCosmetics;
  isUnlocked: (category: ShopCategory, id: string) => boolean;
  onRename: (name: string) => void;
  onSaveBio: (bio: string) => void;
  onEquip: (category: ShopCategory, id: string) => void;
  onOpenShop: () => void;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  playerName,
  bio,
  coins,
  gamesPlayed,
  wins,
  equipped,
  isUnlocked,
  onRename,
  onSaveBio,
  onEquip,
  onOpenShop,
  onClose,
}) => {
  const [draftName, setDraftName] = useState(playerName);
  const [draftBio, setDraftBio] = useState(bio);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraftName(playerName);
  }, [playerName]);

  useEffect(() => {
    setDraftBio(bio);
  }, [bio]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim();
    if (cleanName.length >= 2) {
      onRename(cleanName);
    }
    onSaveBio(draftBio);
    soundFX.play('draw');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1600);
  };

  const ownedFrames = SHOP_FRAMES.filter((f) => isUnlocked('frame', f.id));
  const ownedAvatars = SHOP_AVATARS.filter((a) => isUnlocked('avatar', a.id));
  const ownedColors = SHOP_NAME_COLORS.filter((c) => isUnlocked('nameColor', c.id));
  const ownedTableItems = SHOP_TABLE_ITEMS.filter((t) => isUnlocked('tableItem', t.id));

  const displayName = draftName.trim() || playerName.trim() || 'Giardiniere';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/78 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="wood-frame rounded-[18px] p-2.5 max-w-xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[12px] border border-[#5e3d20] flex flex-col max-h-[calc(90vh-20px)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-[#e9d9b8] border-b border-[#c9b38c]">
            <div className="flex items-center gap-2.5 text-[#2d1e10]">
              <User className="w-5 h-5 text-[#6d451c]" />
              <h2 className="font-display font-bold text-lg">Profilo Giardiniere</h2>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenShop}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2c4e34] text-[#faf5e6] text-xs font-semibold hover:bg-[#386242] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Bottega</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Chiudi profilo"
                className="w-9 h-9 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-y-auto botanical-scroll p-5 space-y-5 text-[#2c2015]">
            {/* Scheda Anteprima Online */}
            <div className="rounded-xl bg-[#1a291e] border border-[#80653a]/45 p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <ProfileAvatar
                  avatarId={equipped.avatarId}
                  frameId={equipped.frameId}
                  size="lg"
                />
                <div className="min-w-0 space-y-1">
                  <div
                    className="font-display font-bold text-lg truncate"
                    style={{ color: getNameColorHex(equipped.nameColorId) }}
                  >
                    {displayName}
                  </div>
                  <p className="text-xs text-[#d6e4cf] truncate">
                    {draftBio.trim() || 'Nessuna bio impostata'}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-[#9eb897] font-mono-num">
                    <span className="inline-flex items-center gap-1 text-[#ffe08a]">
                      <CoinIcon className="w-3 h-3" />
                      {coins}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{gamesPlayed} partite</span>
                    <span aria-hidden="true">·</span>
                    <span>{wins} vittorie</span>
                  </div>
                </div>
              </div>

              {equipped.tableItemId !== 'none' && (
                <TableCompanion
                  itemId={equipped.tableItemId}
                  label={getTableItemName(equipped.tableItemId)}
                />
              )}
            </div>

            {/* Nome & Bio */}
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="profile-name-input" className="text-xs font-semibold text-[#5c4329] block">
                  Nome visibile
                </label>
                <input
                  id="profile-name-input"
                  type="text"
                  maxLength={20}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#faf4e8] border border-[#b89b6c] text-sm text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                  placeholder="Il tuo nome..."
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="profile-bio-input" className="text-xs font-semibold text-[#5c4329]">
                    Bio
                  </label>
                  <span className="text-[11px] font-mono-num text-[#7a6144]">
                    {draftBio.length}/{BIO_MAX_LENGTH}
                  </span>
                </div>
                <input
                  id="profile-bio-input"
                  type="text"
                  maxLength={BIO_MAX_LENGTH}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#faf4e8] border border-[#b89b6c] text-sm text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                  placeholder="Racconta in una riga il tuo stile di gioco..."
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {BIO_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDraftBio(preset)}
                      className="px-2.5 py-1 rounded-md bg-[#ede0c3] hover:bg-[#e1cfa7] text-[11px] text-[#46321e] transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3a2614] text-[#f7dca1] text-xs font-semibold hover:bg-[#4e341c] transition-colors cursor-pointer"
                >
                  {savedNotice ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#8fd98a]" />
                      <span>Salvato!</span>
                    </>
                  ) : (
                    <span>Salva Nome e Bio</span>
                  )}
                </button>
              </div>
            </form>

            {/* Cosmetici Sbloccati */}
            <div className="space-y-3 pt-2 border-t border-[#d4be96]">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-[#2a1d12]">
                  I tuoi Cosmetici
                </h3>
                <button
                  type="button"
                  onClick={onOpenShop}
                  className="text-xs font-semibold text-[#2c5936] hover:underline cursor-pointer"
                >
                  Cerca nuovi oggetti →
                </button>
              </div>

              <div className="space-y-3">
                {/* Ritratti */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[#69523b]">Ritratti</div>
                  <div className="flex flex-wrap gap-2">
                    {ownedAvatars.map((av) => {
                      const active = equipped.avatarId === av.id;
                      return (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => {
                            soundFX.play('draw');
                            onEquip('avatar', av.id);
                          }}
                          title={av.name}
                          className={`p-1 rounded-full border-2 transition-transform cursor-pointer ${
                            active
                              ? 'border-[#3c8c4c] scale-105 bg-[#dfeed9]'
                              : 'border-transparent hover:scale-105'
                          }`}
                        >
                          <ProfileAvatar avatarId={av.id} frameId={equipped.frameId} size="sm" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cornici */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[#69523b]">Cornici</div>
                  <div className="flex flex-wrap gap-2">
                    {ownedFrames.map((fr) => {
                      const active = equipped.frameId === fr.id;
                      return (
                        <button
                          key={fr.id}
                          type="button"
                          onClick={() => {
                            soundFX.play('draw');
                            onEquip('frame', fr.id);
                          }}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#2c4e34] text-[#faf5e6] border-[#2c4e34]'
                              : 'bg-[#faf4e8] text-[#3a2614] border-[#cbb48c] hover:bg-[#efe2c6]'
                          }`}
                        >
                          <span>{fr.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Colori nome */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[#69523b]">Colore Nome</div>
                  <div className="flex flex-wrap gap-2">
                    {ownedColors.map((col) => {
                      const active = equipped.nameColorId === col.id;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => {
                            soundFX.play('draw');
                            onEquip('nameColor', col.id);
                          }}
                          title={col.name}
                          className={`w-7 h-7 rounded-lg bg-[#1a291e] border-2 flex items-center justify-center cursor-pointer transition-transform ${
                            active ? 'border-[#d99b26] scale-110' : 'border-[#6e4a27]/40'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full"
                            style={{ backgroundColor: col.hex }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Oggetti Tavolo */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[#69523b]">Oggetti Tavolo</div>
                  <div className="flex flex-wrap gap-2">
                    {ownedTableItems.map((item) => {
                      const active = equipped.tableItemId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            soundFX.play('draw');
                            onEquip('tableItem', item.id);
                          }}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#2c4e34] text-[#faf5e6] border-[#2c4e34]'
                              : 'bg-[#faf4e8] text-[#3a2614] border-[#cbb48c] hover:bg-[#efe2c6]'
                          }`}
                        >
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
