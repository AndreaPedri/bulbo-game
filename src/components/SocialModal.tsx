import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Gift,
  MessageCircle,
  Search,
  Send,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_COSMETICS,
  formatCoins,
  getNameColorHex,
  getShopItemByKey,
  getTitleLabel,
  type ShopCategory,
  type ShopItem,
} from '../data/shop';
import type { OnlinePlayer } from '../types/multiplayer';
import type {
  ChatMessageRecord,
  FriendRequestRecord,
} from '../types/social';
import { soundFX } from '../utils/sound';
import { AdminBadgeIcon, CoinIcon, ProfileAvatar, ShopItemPreview } from './ProfileCosmetics';

interface SocialModalProps {
  activeUsername: string;
  coins: number;
  isAdmin?: boolean;
  unlockedKeys: string[];
  friends: string[];
  incomingRequests: FriendRequestRecord[];
  outgoingRequests: string[];
  chatsByPeer: Record<string, ChatMessageRecord[]>;
  onlinePlayers: OnlinePlayer[];
  onSendFriendRequest: (username: string) => { ok: boolean; error?: string };
  onRespondFriendRequest: (requestId: string, accept: boolean) => void;
  onRemoveFriend: (username: string) => void;
  onMarkChatRead: (peerUsername: string) => void;
  onSendMessage: (peerUsername: string, text: string) => void;
  onSendGift: (params: {
    toUsername: string;
    giftType: 'item' | 'coins';
    itemCategory?: ShopCategory;
    itemId?: string;
    coinsAmount?: number;
    message: string;
  }) => { ok: boolean; error?: string };
  onClose: () => void;
}

export const SocialModal: React.FC<SocialModalProps> = ({
  activeUsername,
  coins,
  isAdmin = false,
  unlockedKeys,
  friends,
  incomingRequests,
  outgoingRequests,
  chatsByPeer,
  onlinePlayers,
  onSendFriendRequest,
  onRespondFriendRequest,
  onRemoveFriend,
  onMarkChatRead,
  onSendMessage,
  onSendGift,
  onClose,
}) => {
  const [tab, setTab] = useState<'friends' | 'search' | 'chat'>('friends');
  const [exactUsername, setExactUsername] = useState('');
  const [selectedPeer, setSelectedPeer] = useState<string>(friends[0] ?? '');
  const [draftMsg, setDraftMsg] = useState('');
  const [showGiftPanel, setShowGiftPanel] = useState(false);
  const [giftMode, setGiftMode] = useState<'coins' | 'item'>('coins');
  const [coinPack, setCoinPack] = useState<100 | 250 | 500>(100);
  const [selectedGiftItemKey, setSelectedGiftItemKey] = useState<string>('');
  const [giftMessage, setGiftMessage] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if ((!selectedPeer || !friends.includes(selectedPeer)) && friends.length > 0) {
      setSelectedPeer(friends[0]);
    } else if (friends.length === 0) {
      setSelectedPeer('');
    }
  }, [friends, selectedPeer]);

  const giftableItems = useMemo<ShopItem[]>(() => {
    return unlockedKeys
      .map((k) => getShopItemByKey(k))
      .filter((item): item is ShopItem => Boolean(item && item.price > 0 && !item.adminOnly));
  }, [unlockedKeys]);

  useEffect(() => {
    if (!selectedGiftItemKey && giftableItems.length > 0) {
      setSelectedGiftItemKey(`${giftableItems[0].category}:${giftableItems[0].id}`);
    }
  }, [giftableItems, selectedGiftItemKey]);

  useEffect(() => {
    if (tab === 'chat' && selectedPeer) {
      onMarkChatRead(selectedPeer);
    }
  }, [tab, selectedPeer, chatsByPeer, onMarkChatRead]);

  const friendProfiles = useMemo(() => {
    return friends.map((uname) => {
      const online = onlinePlayers.find(
        (p) => p.name.toLowerCase() === uname.toLowerCase()
      );
      if (online) {
        return {
          username: online.name,
          equipped: online.profile ?? DEFAULT_COSMETICS,
          isAdmin: Boolean(online.isAdmin),
          statusLabel: online.status === 'busy' ? 'In partita' : 'Online',
          statusTone: online.status === 'busy' ? 'busy' : 'online',
        };
      }
      return {
        username: uname,
        equipped: DEFAULT_COSMETICS,
        isAdmin: false,
        statusLabel: 'Offline',
        statusTone: 'offline',
      };
    });
  }, [friends, onlinePlayers]);

  const currentChat = selectedPeer ? chatsByPeer[selectedPeer] ?? [] : [];

  const handleOpenChat = (peerName: string, openGift = false) => {
    setSelectedPeer(peerName);
    setShowGiftPanel(openGift);
    setFeedback(null);
    setTab('chat');
    onMarkChatRead(peerName);
  };

  const handleExactRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onSendFriendRequest(exactUsername);
    if (res.ok) {
      soundFX.play('sprout');
      setFeedback(`Richiesta inviata a ${exactUsername.trim()}!`);
      setExactUsername('');
    } else if (res.error) {
      soundFX.play('error');
      setFeedback(res.error);
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftMsg.trim() || !selectedPeer) return;
    soundFX.play('draw');
    onSendMessage(selectedPeer, draftMsg);
    setDraftMsg('');
  };

  const handleSendGiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPeer) return;

    if (giftMode === 'coins') {
      const res = onSendGift({
        toUsername: selectedPeer,
        giftType: 'coins',
        coinsAmount: coinPack,
        message: giftMessage,
      });
      if (!res.ok) {
        soundFX.play('error');
        setFeedback(res.error || 'Impossibile inviare il regalo.');
        return;
      }
      soundFX.play('coin');
      setFeedback(`Pacco da ${coinPack} Semi inviato a ${selectedPeer}!`);
      setGiftMessage('');
      setShowGiftPanel(false);
    } else {
      const [category, id] = selectedGiftItemKey.split(':');
      const res = onSendGift({
        toUsername: selectedPeer,
        giftType: 'item',
        itemCategory: category as ShopCategory,
        itemId: id,
        message: giftMessage,
      });
      if (!res.ok) {
        soundFX.play('error');
        setFeedback(res.error || 'Seleziona un oggetto valido.');
        return;
      }
      soundFX.play('giftOpen');
      setFeedback(`Pacco regalo inviato a ${selectedPeer}!`);
      setGiftMessage('');
      setShowGiftPanel(false);
    }
  };

  const unreadFrom = (peer: string) =>
    (chatsByPeer[peer] ?? []).filter((m) => !m.read && m.fromUsername === peer).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/78 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="wood-frame rounded-[18px] p-2 sm:p-2.5 max-w-2xl w-full max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[12px] border border-[#5e3d20] flex flex-col max-h-[calc(92vh-18px)] overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-[#e9d9b8] border-b border-[#c9b38c]">
            <div className="flex items-center gap-2.5 text-[#2d1e10]">
              <Users className="w-5 h-5 text-[#6d451c]" />
              <h2 className="font-display font-bold text-base sm:text-lg">Amici</h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi amici"
              className="w-11 h-11 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 bg-[#efe2c6] border-b border-[#d4be96] overflow-x-auto">
            <button
              type="button"
              onClick={() => setTab('friends')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === 'friends'
                  ? 'bg-[#3a2614] text-[#f7dca1]'
                  : 'bg-[#e3d1ae] text-[#46321e] hover:bg-[#d8c196]'
              }`}
            >
              Amici ({friends.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('search')}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === 'search'
                  ? 'bg-[#3a2614] text-[#f7dca1]'
                  : 'bg-[#e3d1ae] text-[#46321e] hover:bg-[#d8c196]'
              }`}
            >
              <span>Aggiungi</span>
              {incomingRequests.length > 0 && (
                <span className="px-1.5 rounded-full bg-[#c94a38] text-white text-[10px] font-mono-num">
                  {incomingRequests.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('chat');
                if (selectedPeer) onMarkChatRead(selectedPeer);
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === 'chat'
                  ? 'bg-[#3a2614] text-[#f7dca1]'
                  : 'bg-[#e3d1ae] text-[#46321e] hover:bg-[#d8c196]'
              }`}
            >
              Chat &amp; Regali
            </button>
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto botanical-scroll flex-1 space-y-4 text-[#2c2015]">
            {feedback && (
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#dfeed9] border border-[#5d9652] text-xs font-semibold text-[#1f4722]">
                <span>{feedback}</span>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="p-1 text-[#1f4722] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {tab === 'friends' && (
              <div className="space-y-2.5">
                {friendProfiles.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#b89b6c] bg-[#f4ead4] px-4 py-8 text-center space-y-2">
                    <p className="text-sm font-semibold text-[#3b2c1d]">Nessun amico ancora</p>
                    <p className="text-xs text-[#69523b]">
                      Aggiungi giocatori dalla sezione Online o cercando il loro username esatto.
                    </p>
                  </div>
                ) : (
                  friendProfiles.map((fr) => {
                    const unread = unreadFrom(fr.username);
                    return (
                      <div
                        key={fr.username}
                        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-[#19281d] border border-[#5f7d5b]/50 text-[#f4ecd8]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative">
                            <ProfileAvatar
                              avatarId={fr.equipped.avatarId}
                              frameId={fr.equipped.frameId}
                              size="md"
                            />
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#19281d] ${
                                fr.statusTone === 'online'
                                  ? 'bg-[#46b85a]'
                                  : fr.statusTone === 'busy'
                                  ? 'bg-[#e6a63b]'
                                  : 'bg-[#7d8b7d]'
                              }`}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className="font-display font-bold text-sm truncate"
                                style={{ color: getNameColorHex(fr.equipped.nameColorId) }}
                              >
                                {fr.username}
                              </span>
                              {fr.isAdmin && <AdminBadgeIcon className="w-3.5 h-3.5" />}
                              <span className="text-[11px] text-[#a9bfa3]">
                                · {fr.statusLabel}
                              </span>
                            </div>
                            <div className="text-[10.5px] text-[#d6ba78] font-medium truncate">
                              {getTitleLabel(fr.equipped.titleId)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenChat(fr.username, false)}
                            className="relative inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#2b422f] text-[#eaf3e5] border border-[#6e9664]/60 text-xs font-semibold hover:bg-[#35533a] cursor-pointer"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Chat</span>
                            {unread > 0 && (
                              <span className="px-1.5 rounded-full bg-[#d99b26] text-[#1c1309] text-[10px] font-bold">
                                {unread}
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenChat(fr.username, true)}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#d99b26] text-[#1c1309] text-xs font-bold hover:bg-[#ebb142] cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5" />
                            <span>Regalo</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFriend(fr.username)}
                            title="Rimuovi amico"
                            aria-label={`Rimuovi ${fr.username}`}
                            className="w-10 h-10 rounded-lg bg-[#2a332b] text-[#c7b3a3] hover:text-[#ffb4a2] flex items-center justify-center cursor-pointer"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {tab === 'search' && (
              <div className="space-y-4">
                {incomingRequests.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-sm text-[#5a3614]">
                      Richieste ricevute ({incomingRequests.length})
                    </h3>
                    {incomingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#f4e7c6] border border-[#b8893f]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ProfileAvatar
                            avatarId={req.fromAvatarId}
                            frameId={req.fromFrameId}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-display font-bold text-sm text-[#2a1d12] truncate">
                              {req.fromUsername}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.play('draw');
                              onRespondFriendRequest(req.id, false);
                            }}
                            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#e3d1ae] text-[#4e341c] text-xs font-semibold hover:bg-[#d5bf94] cursor-pointer"
                          >
                            Rifiuta
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.play('bloom');
                              onRespondFriendRequest(req.id, true);
                              setFeedback(`Ora tu e ${req.fromUsername} siete amici!`);
                            }}
                            className="inline-flex items-center gap-1 min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#2c4e34] text-[#faf5e6] text-xs font-semibold hover:bg-[#386242] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Accetta
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleExactRequestSubmit} className="space-y-2">
                  <label className="block font-display font-bold text-sm text-[#5a3614]">
                    Cerca per username esatto
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#7a6144] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={exactUsername}
                        onChange={(e) => setExactUsername(e.target.value)}
                        placeholder="Scrivi l'username esatto..."
                        className="w-full min-h-[44px] pl-9 pr-4 py-2 rounded-xl bg-[#faf4e8] border border-[#b89b6c] text-sm text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!exactUsername.trim()}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#d99b26] text-[#1c1309] text-xs font-bold hover:bg-[#ebb142] disabled:opacity-45 shrink-0 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      Invia Richiesta
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  <h3 className="font-display font-bold text-sm text-[#5a3614]">
                    Online ora ({onlinePlayers.length})
                  </h3>
                  {onlinePlayers.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#b89b6c] bg-[#f4ead4] px-4 py-5 text-center text-xs text-[#69523b]">
                      Nessun altro giocatore online al momento.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto botanical-scroll pr-1">
                      {onlinePlayers.map((player) => {
                        const alreadyFriend = friends.some(
                          (f) => f.toLowerCase() === player.name.toLowerCase()
                        );
                        const pendingOut = outgoingRequests.some(
                          (u) => u.toLowerCase() === player.name.toLowerCase()
                        );
                        const pProfile = player.profile ?? DEFAULT_COSMETICS;

                        return (
                          <div
                            key={player.id}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#19281d] border border-[#5f7d5b]/45 text-[#f4ecd8]"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <ProfileAvatar
                                avatarId={pProfile.avatarId}
                                frameId={pProfile.frameId}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="font-display font-bold text-sm truncate"
                                    style={{ color: getNameColorHex(pProfile.nameColorId) }}
                                  >
                                    {player.name}
                                  </span>
                                  {player.isAdmin && <AdminBadgeIcon className="w-3.5 h-3.5" />}
                                  <span className="text-[11px] text-[#9eb897]">
                                    · {player.status === 'busy' ? 'In partita' : 'Online'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {alreadyFriend ? (
                              <span className="px-2.5 py-1.5 rounded-lg bg-[#2c4e34] text-[#d6f5d3] text-xs font-semibold shrink-0">
                                Amici
                              </span>
                            ) : pendingOut ? (
                              <span className="px-2.5 py-1.5 rounded-lg bg-[#3c2b1a] text-[#e8d5b0] text-xs font-medium shrink-0">
                                Inviata
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onSendFriendRequest(player.name);
                                  if (res.ok) {
                                    soundFX.play('sprout');
                                    setFeedback(`Richiesta inviata a ${player.name}!`);
                                  } else if (res.error) {
                                    soundFX.play('error');
                                    setFeedback(res.error);
                                  }
                                }}
                                className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#d99b26] text-[#1c1309] text-xs font-bold hover:bg-[#ebb142] shrink-0 cursor-pointer"
                              >
                                <UserPlus className="w-3.5 h-3.5" />
                                Aggiungi
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'chat' && (
              <div className="space-y-3">
                {friendProfiles.length === 0 ? (
                  <p className="text-xs text-[#69523b] text-center py-6">
                    Aggiungi almeno un amico per chattare o inviare regali.
                  </p>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {friendProfiles.map((fr) => (
                          <button
                            key={fr.username}
                            type="button"
                            onClick={() => {
                              setSelectedPeer(fr.username);
                              onMarkChatRead(fr.username);
                            }}
                            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
                              selectedPeer === fr.username
                                ? 'bg-[#19281d] text-[#ffe08a] border-[#82b366]'
                                : 'bg-[#ede0c3] text-[#46321e] border-[#cbb48c]'
                            }`}
                          >
                            <span>{fr.username}</span>
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowGiftPanel((v) => !v)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#d99b26] text-[#1c1309] text-xs font-bold hover:bg-[#ebb142] cursor-pointer"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>{showGiftPanel ? 'Chiudi Regalo' : 'Invia Regalo'}</span>
                      </button>
                    </div>

                    {showGiftPanel && (
                      <form
                        onSubmit={handleSendGiftSubmit}
                        className="rounded-xl bg-[#f3e4c3] border-2 border-[#c99b44] p-3.5 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display font-bold text-sm text-[#4a2e10]">
                            Regalo per {selectedPeer}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-mono-num font-bold text-[#6e4716]">
                            <CoinIcon className="w-3.5 h-3.5" />
                            {formatCoins(coins, isAdmin)}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setGiftMode('coins')}
                            className={`flex-1 min-h-[40px] py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                              giftMode === 'coins'
                                ? 'bg-[#3a2614] text-[#ffe08a] border-[#3a2614]'
                                : 'bg-[#faf4e8] text-[#46321e] border-[#cbb48c]'
                            }`}
                          >
                            Semi d’Oro
                          </button>
                          <button
                            type="button"
                            onClick={() => setGiftMode('item')}
                            className={`flex-1 min-h-[40px] py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                              giftMode === 'item'
                                ? 'bg-[#3a2614] text-[#ffe08a] border-[#3a2614]'
                                : 'bg-[#faf4e8] text-[#46321e] border-[#cbb48c]'
                            }`}
                          >
                            Oggetti ({giftableItems.length})
                          </button>
                        </div>

                        {giftMode === 'coins' ? (
                          <div className="grid grid-cols-3 gap-2">
                            {([100, 250, 500] as const).map((amt) => {
                              const cantAfford = !isAdmin && coins < amt;
                              return (
                                <button
                                  key={amt}
                                  type="button"
                                  disabled={cantAfford}
                                  onClick={() => setCoinPack(amt)}
                                  className={`min-h-[42px] py-2 rounded-lg border text-xs font-mono-num font-bold flex items-center justify-center gap-1 cursor-pointer ${
                                    coinPack === amt
                                      ? 'bg-[#2c4e34] text-[#faf5e6] border-[#78a363]'
                                      : cantAfford
                                      ? 'bg-[#e3d6bc] text-[#9c8c73] border-[#cbb48c] cursor-not-allowed'
                                      : 'bg-[#faf4e8] text-[#3a2614] border-[#b89b6c]'
                                  }`}
                                >
                                  <CoinIcon className="w-3.5 h-3.5" />
                                  {amt}
                                </button>
                              );
                            })}
                          </div>
                        ) : giftableItems.length === 0 ? (
                          <p className="text-xs text-[#69523b]">
                            Nessun oggetto extra da regalare ancora.
                          </p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto botanical-scroll pr-1">
                            {giftableItems.map((it) => {
                              const k = `${it.category}:${it.id}`;
                              const active = selectedGiftItemKey === k;
                              return (
                                <button
                                  key={k}
                                  type="button"
                                  onClick={() => setSelectedGiftItemKey(k)}
                                  className={`p-2 rounded-lg border flex flex-col items-center gap-1 text-center cursor-pointer ${
                                    active
                                      ? 'bg-[#19281d] border-[#82b366] text-[#ffe08a]'
                                      : 'bg-[#2a1c10]/90 border-[#6e4a27] text-[#efe4cc]'
                                  }`}
                                >
                                  <div className="scale-75 origin-center">
                                    <ShopItemPreview item={it} equipped={DEFAULT_COSMETICS} />
                                  </div>
                                  <span className="text-[11px] font-semibold truncate w-full">
                                    {it.name}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <input
                          type="text"
                          maxLength={140}
                          value={giftMessage}
                          onChange={(e) => setGiftMessage(e.target.value)}
                          placeholder="Messaggio per il pacco..."
                          className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#faf4e8] border border-[#b89b6c] text-xs text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                        />

                        <button
                          type="submit"
                          disabled={
                            (giftMode === 'coins' && !isAdmin && coins < coinPack) ||
                            (giftMode === 'item' && giftableItems.length === 0)
                          }
                          className="w-full min-h-[44px] py-2 rounded-lg bg-[#d99b26] text-[#1c1309] font-display font-bold text-xs hover:bg-[#ebb142] disabled:opacity-45 cursor-pointer"
                        >
                          Invia Pacco Regalo
                        </button>
                      </form>
                    )}

                    <div className="rounded-xl bg-[#162319] border border-[#5f7d5b]/45 p-3.5 h-48 sm:h-56 overflow-y-auto botanical-scroll space-y-2.5">
                      {currentChat.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-xs text-[#8fa48b]">
                          Nessun messaggio con {selectedPeer}.
                        </div>
                      ) : (
                        currentChat.map((m) => {
                          const mine = m.fromUsername === activeUsername;
                          return (
                            <div
                              key={m.id}
                              className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                            >
                              <div
                                className={`max-w-[82%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                                  mine
                                    ? 'bg-[#d99b26] text-[#1c1309] rounded-br-sm font-semibold'
                                    : 'bg-[#283d2c] text-[#f2ece0] rounded-bl-sm border border-[#6e9664]/40'
                                }`}
                              >
                                {m.text}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <form onSubmit={handleSendText} className="flex items-center gap-2">
                      <input
                        type="text"
                        maxLength={260}
                        value={draftMsg}
                        onChange={(e) => setDraftMsg(e.target.value)}
                        placeholder={`Scrivi a ${selectedPeer}...`}
                        className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#faf4e8] border border-[#b89b6c] text-sm text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#2c4e34] text-[#faf5e6] text-xs font-bold hover:bg-[#386242] cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Invia
                      </button>
                    </form>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
