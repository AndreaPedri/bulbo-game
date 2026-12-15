import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogIn, LogOut, UserCheck, UserPlus, X } from 'lucide-react';
import {
  formatCoins,
  getNameColorHex,
  SHOP_AVATARS,
  type AvatarId,
} from '../data/shop';
import type { AccountSummary } from '../types/social';
import { soundFX } from '../utils/sound';
import { AdminBadgeIcon, CoinIcon, ProfileAvatar } from './ProfileCosmetics';

interface AccountModalProps {
  isLoggedIn: boolean;
  localAccountSummary: AccountSummary | null;
  onLogin: (username: string, pin: string) => { ok: boolean; error?: string };
  onRegister: (params: {
    username: string;
    pin: string;
    avatarId: AvatarId;
    bio?: string;
  }) => { ok: boolean; error?: string };
  onLogout: () => void;
  onClose?: () => void;
  requireAuth?: boolean;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isLoggedIn,
  localAccountSummary,
  onLogin,
  onRegister,
  onLogout,
  onClose,
  requireAuth = false,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(
    localAccountSummary ? 'login' : 'register'
  );
  const [username, setUsername] = useState(localAccountSummary?.username ?? '');
  const [pin, setPin] = useState('');
  const [bio, setBio] = useState('');
  const [avatarId, setAvatarId] = useState<AvatarId>('germoglio');
  const [error, setError] = useState<string | null>(null);

  const starterAvatars = SHOP_AVATARS.filter(
    (a) => !a.crateOnly && !a.passOnly && !a.adminOnly
  ).slice(0, 5);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onLogin(username, pin);
    if (!res.ok) {
      soundFX.play('error');
      setError(res.error || 'Accesso non riuscito.');
      return;
    }
    soundFX.play('turn');
    setError(null);
    onClose?.();
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onRegister({ username, pin, avatarId, bio });
    if (!res.ok) {
      soundFX.play('error');
      setError(res.error || 'Registrazione non riuscita.');
      return;
    }
    soundFX.play('bloom');
    setError(null);
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-sm"
      onClick={() => {
        if (!requireAuth && onClose) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="wood-frame rounded-[18px] p-2 sm:p-2.5 max-w-lg w-full max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[12px] border border-[#5e3d20] flex flex-col max-h-[calc(92vh-16px)] overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-[#e9d9b8] border-b border-[#c9b38c]">
            <div className="flex items-center gap-2 text-[#2d1e10]">
              <UserCheck className="w-5 h-5 text-[#6d451c]" />
              <h2 className="font-display font-bold text-base sm:text-lg">Account</h2>
            </div>

            {!requireAuth && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Chiudi gestione account"
                className="w-11 h-11 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {!isLoggedIn && (
            <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 bg-[#efe2c6] border-b border-[#d4be96] overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setTab('login');
                }}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  tab === 'login'
                    ? 'bg-[#3a2614] text-[#f7dca1]'
                    : 'bg-[#e3d1ae] text-[#46321e] hover:bg-[#d8c196]'
                }`}
              >
                Accedi
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setTab('register');
                  if (localAccountSummary && username === localAccountSummary.username) {
                    setUsername('');
                  }
                }}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  tab === 'register'
                    ? 'bg-[#3a2614] text-[#f7dca1]'
                    : 'bg-[#e3d1ae] text-[#46321e] hover:bg-[#d8c196]'
                }`}
              >
                Registrati
              </button>
            </div>
          )}

          <div className="p-4 sm:p-5 overflow-y-auto botanical-scroll space-y-4 text-[#2c2015]">
            {error && (
              <div className="px-3.5 py-2.5 rounded-lg bg-[#f2d0cb] border border-[#b54d3e] text-xs font-semibold text-[#6e1f15]">
                {error}
              </div>
            )}

            {isLoggedIn && localAccountSummary ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl bg-[#19281d] border border-[#82b366] text-[#f4ecd8]">
                  <div className="flex items-center gap-3 min-w-0">
                    <ProfileAvatar
                      avatarId={localAccountSummary.equipped.avatarId}
                      frameId={localAccountSummary.equipped.frameId}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <div
                          className="font-display font-bold text-base truncate"
                          style={{ color: getNameColorHex(localAccountSummary.equipped.nameColorId) }}
                        >
                          {localAccountSummary.username}
                        </div>
                        {localAccountSummary.isAdmin && <AdminBadgeIcon className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#b4c7ad] font-mono-num mt-0.5">
                        <span className="inline-flex items-center gap-1 text-[#ffe08a]">
                          <CoinIcon className="w-3.5 h-3.5" />
                          {formatCoins(localAccountSummary.coins, localAccountSummary.isAdmin)}
                        </span>
                        <span>·</span>
                        <span>
                          {localAccountSummary.wins}V / {localAccountSummary.losses}S
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2c5936] text-[#dff7dc] text-xs font-semibold shrink-0">
                    <UserCheck className="w-3.5 h-3.5" />
                    Attivo
                  </span>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.play('draw');
                      setUsername(localAccountSummary.username);
                      setPin('');
                      setTab('login');
                      onLogout();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg bg-[#e3d1ae] text-[#5e2318] border border-[#b8893f]/70 text-xs font-semibold hover:bg-[#d8be92] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Esci dall’Account
                  </button>
                </div>
              </div>
            ) : tab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5c4329] block">Username</label>
                  <input
                    type="text"
                    maxLength={20}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Es. Giardiniere"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#faf4e8] border border-[#b89b6c] text-sm text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5c4329] block">
                    Password / Codice locale
                  </label>
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Lascia vuoto se account base"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#faf4e8] border border-[#b89b6c] text-sm text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#d99b26] text-[#1c1309] font-display font-bold text-sm hover:bg-[#ebb142] cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  Accedi
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                {localAccountSummary && (
                  <p className="text-xs text-[#694c2c] bg-[#f4e7c8] border border-[#cfa862]/60 rounded-lg px-3 py-2">
                    Creare un nuovo account sostituirà quello salvato su questo dispositivo.
                  </p>
                )}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5c4329] block">
                    Scegli Username
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Il tuo nome giocatore..."
                    className="w-full px-3.5 py-2 rounded-lg bg-[#faf4e8] border border-[#b89b6c] text-sm text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5c4329] block">
                    Password o PIN locale (min 3 caratteri)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={3}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Es. 1234"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#faf4e8] border border-[#b89b6c] text-sm text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-[#5c4329] block">
                    Avatar iniziale
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {starterAvatars.map((av) => (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setAvatarId(av.id)}
                        className={`p-1 rounded-full border-2 cursor-pointer transition-transform ${
                          avatarId === av.id
                            ? 'border-[#3c8c4c] scale-108 bg-[#dfeed9]'
                            : 'border-transparent hover:scale-105'
                        }`}
                        title={av.name}
                      >
                        <ProfileAvatar avatarId={av.id} frameId="none" size="sm" />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#5c4329] block">
                    Bio breve (facoltativa)
                  </label>
                  <input
                    type="text"
                    maxLength={72}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Coltivatore di Gigli..."
                    className="w-full px-3.5 py-2 rounded-lg bg-[#faf4e8] border border-[#b89b6c] text-sm text-[#2a1d12] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2c4e34] text-[#faf5e6] border border-[#78a363] font-display font-bold text-sm hover:bg-[#386242] cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Crea Account
                </button>
              </form>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
