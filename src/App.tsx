import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  Award,
  BookOpen,
  Building2,
  Compass,
  Layers,
  Library,
  LogOut,
  Plug,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
  User,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  CARD_DEFINITIONS,
  INITIAL_HAND_SIZE,
  MAX_HAND_SIZE,
  TARGET_SYNERGY_POINTS,
} from './data/cards';
import {
  DEFAULT_COSMETICS,
  formatCoins,
  getActionCoinReward,
  getBulboPassLevel,
  getNameColorHex,
  getTitleLabel,
  type ActionCoinVariant,
  type MatchCoinRewardBreakdown,
} from './data/shop';
import { AccountModal } from './components/AccountModal';
import { BulboPassModal } from './components/BulboPassModal';
import { BulboPassUnlockOverlay } from './components/BulboPassUnlockOverlay';
import { CardArtwork } from './components/CardArtwork';
import { CardPlayFX, type PlayFxPayload } from './components/CardPlayFX';
import { CardBack, GameCard } from './components/GameCard';
import { GiftRevealModal } from './components/GiftRevealModal';
import {
  CardInspectModal,
  ChoiceActionModal,
  DeckGalleryModal,
  RulesModal,
  VictoryModal,
} from './components/Modals';
import {
  ChallengeNotifications,
  MultiplayerModal,
} from './components/MultiplayerUI';
import { PlantSlot } from './components/PlantSlot';
import {
  AdminBadgeIcon,
  CoinIcon,
  getTableThemeBackdropClass,
  ProfileAvatar,
  TableCompanion,
} from './components/ProfileCosmetics';
import { ProfileModal } from './components/ProfileModal';
import {
  AnimeTrollOverlay,
  CodeRewardOverlay,
  GalassiaVictoryOverlay,
  SecretCodeModal,
} from './components/SecretOverlays';
import { ShopModal } from './components/ShopModal';
import { SocialModal } from './components/SocialModal';
import { StartScene } from './components/StartScene';
import { TeoremaDrawOverlay, type RareCardRevealId } from './components/TeoremaDrawOverlay';
import { useMultiplayer, type SocialServerEvent } from './hooks/useMultiplayer';
import { usePlayerProfile, type BulboPassUnlockSummary } from './hooks/usePlayerProfile';
import type { OnlinePlayer } from './types/multiplayer';
import { CardId, CardInstance, GameState, PlantStack, StructureTargetKind } from './types/game';
import {
  applyTargetPlantForActor,
  applyTargetStructureForActor,
  calculateScore,
  chooseAiDiscardUid,
  createInitialGameState,
  discardCardFromHand,
  endTurn,
  evaluateCardPlayability,
  executeSingleAiAction,
  getBilanciaSwapTargets,
  getSchiumaTargets,
  initiatePlayerCardPlay,
  performDrawPhase,
  resolveBilanciaEqualize,
  resolvePlayCadeiEDasti,
  resolvePlayMarioSimple,
  resolvePlayMarioWithDiscard,
  resolveSchiumaDraw,
  triggerAdminTroll,
} from './utils/gameEngine';
import { soundFX } from './utils/sound';

type ScreenMode = 'START' | 'DEALING' | 'PLAYING';
type MatchMode = 'SOLO' | 'MULTIPLAYER';

export function App() {
  const [screen, setScreen] = useState<ScreenMode>('START');
  const [matchMode, setMatchMode] = useState<MatchMode>('SOLO');
  const [dealtCount, setDealtCount] = useState(0);
  const [soloState, setSoloState] = useState<GameState>(() => createInitialGameState());
  const [inspectCards, setInspectCards] = useState<CardId[] | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showMultiplayer, setShowMultiplayer] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showBulboPass, setShowBulboPass] = useState(false);
  const [passUnlockOverlay, setPassUnlockOverlay] = useState<BulboPassUnlockSummary | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showSocial, setShowSocial] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false);
  const [showCodes, setShowCodes] = useState(false);
  const [unlockedSecretCode, setUnlockedSecretCode] = useState<'bulbo' | 'admin67' | null>(null);
  const [trollOverlayState, setTrollOverlayState] = useState<{
    initiatorName: string;
    initiatorIsSelf: boolean;
  } | null>(null);
  const [galassiaOverlayState, setGalassiaOverlayState] = useState<{
    winnerName: string;
    winnerIsSelf: boolean;
  } | null>(null);
  const [muted, setMuted] = useState(false);
  const [playFx, setPlayFx] = useState<PlayFxPayload | null>(null);
  const [tableShake, setTableShake] = useState<{
    id: number;
    intensity: 'medium' | 'heavy';
  } | null>(null);
  const [isNarrowMobile, setIsNarrowMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [rareCardReveal, setRareCardReveal] = useState<RareCardRevealId | null>(null);
  const [lastReward, setLastReward] = useState<MatchCoinRewardBreakdown | null>(null);
  const [playerDelta, setPlayerDelta] = useState<number | null>(null);
  const [opponentDelta, setOpponentDelta] = useState<number | null>(null);
  const [actionCoinToast, setActionCoinToast] = useState<{ id: number; amount: number } | null>(
    null
  );
  const prefersReducedMotion = useReducedMotion();
  const fxTimerRef = React.useRef<number | null>(null);
  const shakeTimerRef = React.useRef<number | null>(null);
  const playerDeltaTimerRef = React.useRef<number | null>(null);
  const opponentDeltaTimerRef = React.useRef<number | null>(null);
  const actionCoinTimerRef = React.useRef<number | null>(null);
  const prevPlayerScoreRef = React.useRef<number>(0);
  const prevOpponentScoreRef = React.useRef<number>(0);
  const actionCoinsThisMatchRef = React.useRef<number>(0);
  const prevPlayerHandSnapRef = React.useRef<{ matchKey: string; uids: string[] } | null>(null);
  const prevActionSnapRef = React.useRef<{
    matchKey: string;
    screen: ScreenMode;
    currentTurn: GameState['currentTurn'];
    phase: GameState['phase'];
    actionsRemaining: number;
    hand: CardInstance[];
    playerPlantIds: string[];
    playerSproutCount: number;
    aiSproutCount: number;
  } | null>(null);
  const rewardedMatchRef = React.useRef<string | null>(null);
  const soloMatchEpochRef = React.useRef<number>(1);
  const lastSeenTrollIdRef = React.useRef<string | null>(null);
  const lastSeenGalassiaWinIdRef = React.useRef<string | null>(null);

  const profile = usePlayerProfile();

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsNarrowMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const triggerPlayFx = React.useCallback((cardId: CardId) => {
    if (fxTimerRef.current) {
      window.clearTimeout(fxTimerRef.current);
    }
    setPlayFx({ id: Date.now() + Math.random(), cardId });
    const duration =
      cardId === 'token_dasti'
        ? 2250
        : cardId === 'seme_eterno'
        ? 2200
        : cardId === 'teorema_dasti'
        ? 2050
        : 1120;
    fxTimerRef.current = window.setTimeout(() => {
      setPlayFx(null);
    }, duration);

    const heavyShakeCards: CardId[] = [
      'token_dasti',
      'seme_eterno',
      'teorema_dasti',
      'trapano',
      'raggio',
      'edificio',
      'cadei_dasti',
      'mario_dasti',
    ];
    const mediumShakeCards: CardId[] = [
      'giglio',
      'crosta',
      'cartongesso',
      'placca',
      'silicone',
      'pedana_dasti',
      'marmitta_dasti',
      'galleria_dasti',
    ];
    if (heavyShakeCards.includes(cardId) || mediumShakeCards.includes(cardId)) {
      const intensity: 'medium' | 'heavy' = heavyShakeCards.includes(cardId)
        ? 'heavy'
        : 'medium';
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      setTableShake({ id: Date.now() + Math.random(), intensity });
      shakeTimerRef.current = window.setTimeout(() => {
        setTableShake(null);
      }, 480);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (playerDeltaTimerRef.current) window.clearTimeout(playerDeltaTimerRef.current);
      if (opponentDeltaTimerRef.current) window.clearTimeout(opponentDeltaTimerRef.current);
      if (actionCoinTimerRef.current) window.clearTimeout(actionCoinTimerRef.current);
    };
  }, []);

  const handleIncomingSocialEvent = React.useCallback(
    (event: SocialServerEvent) => {
      if (event.type === 'social:friend_request') {
        profile.receiveRemoteFriendRequest({
          fromUsername: event.fromName,
          fromAvatarId: event.fromProfile?.avatarId,
          fromFrameId: event.fromProfile?.frameId,
        });
        soundFX.play('draw');
      } else if (event.type === 'social:friend_responded') {
        profile.receiveRemoteFriendResponse(event.fromName, event.accept);
        if (event.accept) soundFX.play('sprout');
      } else if (event.type === 'social:chat') {
        profile.receiveRemoteChatMessage(event.fromName, event.text, event.sentAt);
        soundFX.play('draw');
      } else if (event.type === 'social:gift') {
        profile.receiveRemoteGift({
          fromUsername: event.fromName,
          giftType: event.giftType,
          itemCategory: event.itemCategory,
          itemId: event.itemId,
          coinsAmount: event.coinsAmount,
          message: event.message,
          createdAt: event.createdAt,
        });
        soundFX.play('bloom');
      }
    },
    [
      profile.receiveRemoteFriendRequest,
      profile.receiveRemoteFriendResponse,
      profile.receiveRemoteChatMessage,
      profile.receiveRemoteGift,
    ]
  );

  const mp = useMultiplayer(
    profile.equipped,
    profile.bio,
    () => {
      // Avvio automatico con animazione quando una sfida viene accettata
      actionCoinsThisMatchRef.current = 0;
      lastSeenTrollIdRef.current = null;
      lastSeenGalassiaWinIdRef.current = null;
      setTrollOverlayState(null);
      setGalassiaOverlayState(null);
      setShowMultiplayer(false);
      setShowShop(false);
      setShowBulboPass(false);
      setShowProfile(false);
      setShowSocial(false);
      setShowAccounts(false);
      setShowCodes(false);
      setShowRules(false);
      setShowGallery(false);
      setInspectCards(null);
      setLastReward(null);
      setMatchMode('MULTIPLAYER');
      setDealtCount(0);
      setScreen('DEALING');
      soundFX.play('turn');
    },
    profile.activeAccount?.username,
    handleIncomingSocialEvent,
    profile.isAdmin
  );

  // Se l'avversario abbandona la partita multiplayer, torna alla lobby con avviso
  useEffect(() => {
    if (matchMode === 'MULTIPLAYER' && screen !== 'START' && !mp.activeMatch) {
      setScreen('START');
      setMatchMode('SOLO');
      setShowMultiplayer(true);
    }
  }, [matchMode, screen, mp.activeMatch]);

  const gameState =
    matchMode === 'MULTIPLAYER' && mp.activeMatch ? mp.activeMatch.state : soloState;

  const opponentLabel =
    matchMode === 'MULTIPLAYER' && mp.activeMatch
      ? mp.activeMatch.opponentName
      : 'Avversario';

  const pianoActive = Boolean(gameState.pianoDastyano);
  const playerScore = useMemo(
    () => calculateScore(gameState.player, pianoActive),
    [gameState.player, pianoActive]
  );
  const opponentScore = useMemo(
    () => calculateScore(gameState.ai, pianoActive),
    [gameState.ai, pianoActive]
  );

  const playerDastiCount = gameState.player.characters.filter((c) => c.cardId === 'dasti').length;
  const opponentDastiCount = gameState.ai.characters.filter((c) => c.cardId === 'dasti').length;

  // Distribuzione animata iniziale delle 5 carte dal mazzo
  useEffect(() => {
    if (screen !== 'DEALING') return;

    if (dealtCount < INITIAL_HAND_SIZE) {
      const timer = window.setTimeout(() => {
        soundFX.play('draw');
        setDealtCount((c) => c + 1);
      }, 175);
      return () => window.clearTimeout(timer);
    }

    const doneTimer = window.setTimeout(() => {
      setScreen('PLAYING');
    }, 280);
    return () => window.clearTimeout(doneTimer);
  }, [screen, dealtCount]);

  useEffect(() => {
    if (screen !== 'PLAYING') {
      prevPlayerScoreRef.current = playerScore.total;
      prevOpponentScoreRef.current = opponentScore.total;
      setPlayerDelta(null);
      setOpponentDelta(null);
      return;
    }

    const pDiff = playerScore.total - prevPlayerScoreRef.current;
    prevPlayerScoreRef.current = playerScore.total;
    if (pDiff > 0) {
      if (playerDeltaTimerRef.current) window.clearTimeout(playerDeltaTimerRef.current);
      setPlayerDelta(pDiff);
      playerDeltaTimerRef.current = window.setTimeout(() => setPlayerDelta(null), 1100);
    }

    const oDiff = opponentScore.total - prevOpponentScoreRef.current;
    prevOpponentScoreRef.current = opponentScore.total;
    if (oDiff > 0) {
      if (opponentDeltaTimerRef.current) window.clearTimeout(opponentDeltaTimerRef.current);
      setOpponentDelta(oDiff);
      opponentDeltaTimerRef.current = window.setTimeout(() => setOpponentDelta(null), 1100);
    }
  }, [screen, playerScore.total, opponentScore.total]);

  const { recordMatchOutcome, addCoins } = profile;

  const currentMatchKey =
    matchMode === 'MULTIPLAYER' && mp.activeMatch
      ? `mp_${mp.activeMatch.matchId}`
      : `solo_${soloMatchEpochRef.current}`;

  // Animazione speciale quando il giocatore trova Il Token del Dasti, Il Seme Eterno o Il Teorema di Dasti
  useEffect(() => {
    if (screen !== 'PLAYING') {
      prevPlayerHandSnapRef.current = null;
      setRareCardReveal(null);
      return;
    }

    const currentUids = gameState.player.hand.map((c) => c.uid);
    const prev = prevPlayerHandSnapRef.current;

    if (prev && prev.matchKey === currentMatchKey) {
      const newlyDrawnRare =
        gameState.player.hand.find(
          (c) => c.cardId === 'token_dasti' && !prev.uids.includes(c.uid)
        ) ??
        gameState.player.hand.find(
          (c) => c.cardId === 'seme_eterno' && !prev.uids.includes(c.uid)
        ) ??
        gameState.player.hand.find(
          (c) => c.cardId === 'teorema_dasti' && !prev.uids.includes(c.uid)
        );
      if (newlyDrawnRare) {
        soundFX.play(newlyDrawnRare.cardId === 'token_dasti' ? 'tokenUnlock' : 'legendary');
        setRareCardReveal(newlyDrawnRare.cardId as RareCardRevealId);
      }
    }

    prevPlayerHandSnapRef.current = { matchKey: currentMatchKey, uids: currentUids };
  }, [screen, currentMatchKey, gameState.player.hand]);

  useEffect(() => {
    if (screen !== 'PLAYING') {
      prevActionSnapRef.current = null;
      return;
    }

    const playerPlantIds = gameState.player.plants.map((p) => p.id);
    const playerSproutCount = gameState.player.plants.filter((p) => Boolean(p.sproutCard)).length;
    const aiSproutCount = gameState.ai.plants.filter((p) => Boolean(p.sproutCard)).length;
    const prev = prevActionSnapRef.current;

    if (
      prev &&
      prev.matchKey === currentMatchKey &&
      prev.screen === 'PLAYING' &&
      prev.currentTurn === 'player' &&
      prev.phase === 'ACTION' &&
      prev.actionsRemaining > 0
    ) {
      const actionProgressed =
        gameState.actionsRemaining < prev.actionsRemaining ||
        gameState.currentTurn !== 'player' ||
        gameState.status === 'GAME_OVER';

      if (actionProgressed) {
        const playedCard = prev.hand.find(
          (c) => !gameState.player.hand.some((nc) => nc.uid === c.uid)
        );
        if (playedCard) {
          let variant: ActionCoinVariant = 'default';
          if (playedCard.cardId === 'schiuma') {
            if (gameState.player.hand.length > prev.hand.length - 1) {
              variant = 'draw';
            }
          } else if (playedCard.cardId === 'mario') {
            if (
              playerPlantIds.length === prev.playerPlantIds.length &&
              playerSproutCount === prev.playerSproutCount
            ) {
              variant = 'simple';
            }
          } else if (playedCard.cardId === 'cadei') {
            if (
              aiSproutCount >= prev.aiSproutCount &&
              playerSproutCount <= prev.playerSproutCount
            ) {
              variant = 'simple';
            }
          } else if (playedCard.cardId === 'bilancia') {
            const plantsSwapped = playerPlantIds.some((id) => !prev.playerPlantIds.includes(id));
            if (plantsSwapped) {
              variant = 'strong';
            }
          }

          const earned = getActionCoinReward(playedCard.cardId, variant);
          actionCoinsThisMatchRef.current += earned;
          addCoins(earned);
          if (actionCoinTimerRef.current) {
            window.clearTimeout(actionCoinTimerRef.current);
          }
          setActionCoinToast({ id: Date.now() + Math.random(), amount: earned });
          actionCoinTimerRef.current = window.setTimeout(() => {
            setActionCoinToast(null);
          }, 1400);
          window.setTimeout(() => soundFX.play('coin'), 220);
        }
      }
    }

    prevActionSnapRef.current = {
      matchKey: currentMatchKey,
      screen,
      currentTurn: gameState.currentTurn,
      phase: gameState.phase,
      actionsRemaining: gameState.actionsRemaining,
      hand: gameState.player.hand,
      playerPlantIds,
      playerSproutCount,
      aiSproutCount,
    };
  }, [
    screen,
    currentMatchKey,
    gameState.currentTurn,
    gameState.phase,
    gameState.actionsRemaining,
    gameState.status,
    gameState.player.hand,
    gameState.player.plants,
    gameState.ai.plants,
    addCoins,
  ]);

  useEffect(() => {
    if (gameState.status !== 'GAME_OVER' || screen !== 'PLAYING' || !gameState.winner) return;

    if (rewardedMatchRef.current !== currentMatchKey) {
      rewardedMatchRef.current = currentMatchKey;
      const summary = recordMatchOutcome(gameState.winner);
      const actionCoins = actionCoinsThisMatchRef.current;
      const reward: MatchCoinRewardBreakdown = {
        winner: gameState.winner,
        actionCoins,
        outcomeDelta: summary.outcomeDelta,
        netMatchDelta: actionCoins + summary.outcomeDelta,
        balanceBeforeEnd: summary.balanceBeforeEnd,
        finalBalance: summary.finalBalance,
        passXpGained: summary.passXpGained,
        prevPassLevel: summary.prevPassLevel,
        newPassLevel: summary.newPassLevel,
      };
      setLastReward(reward);
      if (gameState.winner === 'player') {
        soundFX.play('victory');
        window.setTimeout(() => soundFX.play('coin'), 380);
      } else {
        soundFX.play('turn');
      }
    }
  }, [
    gameState.status,
    gameState.winner,
    screen,
    currentMatchKey,
    recordMatchOutcome,
  ]);

  const lastSeenMpDiscardRef = React.useRef<string | null>(null);
  useEffect(() => {
    if (matchMode !== 'MULTIPLAYER' || screen !== 'PLAYING') {
      lastSeenMpDiscardRef.current = gameState.discardPile[0]?.uid ?? null;
      return;
    }
    const topCard = gameState.discardPile[0];
    if (topCard && topCard.uid !== lastSeenMpDiscardRef.current) {
      lastSeenMpDiscardRef.current = topCard.uid;
      if (gameState.currentTurn === 'ai') {
        if (topCard.cardId === 'token_dasti') {
          soundFX.play('tokenUnlock');
        } else if (topCard.cardId === 'teorema_dasti' || topCard.cardId === 'seme_eterno') {
          soundFX.play('legendary');
        } else if (topCard.cardId === 'marmitta_dasti') {
          soundFX.play('turbo');
        } else if (topCard.cardId === 'giglio') soundFX.play('bloom');
        else if (topCard.cardId === 'schiuma') soundFX.play('foam');
        else if (topCard.cardId === 'raggio' || topCard.cardId === 'trapano' || topCard.cardId === 'plug') {
          soundFX.play('zap');
        } else if (
          topCard.cardId === 'edificio' ||
          topCard.cardId === 'cadei_dasti' ||
          topCard.cardId === 'pedana_dasti' ||
          topCard.cardId === 'galleria_dasti'
        ) {
          soundFX.play('impact');
        } else if (
          topCard.cardId === 'placca' ||
          topCard.cardId === 'cartongesso' ||
          topCard.cardId === 'silicone' ||
          topCard.cardId === 'crosta'
        ) {
          soundFX.play('shield');
        } else soundFX.play('action');
        triggerPlayFx(topCard.cardId);
      }
    }
  }, [matchMode, screen, gameState.discardPile, gameState.currentTurn, triggerPlayFx]);

  // Turno automatico solo in modalità locale
  useEffect(() => {
    if (
      matchMode !== 'SOLO' ||
      screen !== 'PLAYING' ||
      soloState.status !== 'PLAYING' ||
      soloState.currentTurn !== 'ai'
    ) {
      return;
    }

    if (soloState.phase === 'DRAW') {
      const timer = window.setTimeout(() => {
        soundFX.play('draw');
        setSoloState((prev) => performDrawPhase(prev));
      }, 400);
      return () => window.clearTimeout(timer);
    }

    if (soloState.phase === 'ACTION') {
      const timer = window.setTimeout(() => {
        setSoloState((prev) => {
          if (prev.currentTurn !== 'ai' || prev.phase !== 'ACTION') return prev;
          const { nextState, played } = executeSingleAiAction(prev);
          if (played) {
            const playedCard = prev.ai.hand.find(
              (c) => !nextState.ai.hand.some((nc) => nc.uid === c.uid)
            );
            if (playedCard) {
              if (playedCard.cardId === 'token_dasti') {
                soundFX.play('tokenUnlock');
              } else if (playedCard.cardId === 'teorema_dasti' || playedCard.cardId === 'seme_eterno') {
                soundFX.play('legendary');
              } else if (playedCard.cardId === 'marmitta_dasti') {
                soundFX.play('turbo');
              } else if (playedCard.cardId === 'giglio') soundFX.play('bloom');
              else if (playedCard.cardId === 'germoglio') soundFX.play('sprout');
              else if (playedCard.cardId === 'bulbo') soundFX.play('plant');
              else if (
                playedCard.cardId === 'raggio' ||
                playedCard.cardId === 'trapano' ||
                playedCard.cardId === 'plug'
              ) {
                soundFX.play('zap');
              } else if (
                playedCard.cardId === 'edificio' ||
                playedCard.cardId === 'cadei_dasti' ||
                playedCard.cardId === 'pedana_dasti' ||
                playedCard.cardId === 'galleria_dasti'
              ) {
                soundFX.play('impact');
              } else if (
                playedCard.cardId === 'placca' ||
                playedCard.cardId === 'radice' ||
                playedCard.cardId === 'cartongesso' ||
                playedCard.cardId === 'silicone' ||
                playedCard.cardId === 'crosta'
              ) {
                soundFX.play('shield');
              } else if (playedCard.cardId === 'schiuma') {
                soundFX.play('foam');
              } else {
                soundFX.play('action');
              }
              triggerPlayFx(playedCard.cardId);
            } else {
              soundFX.play('action');
            }
            return nextState;
          }
          return {
            ...prev,
            phase: 'DISCARD',
            actionsRemaining: 0,
          };
        });
      }, 640);
      return () => window.clearTimeout(timer);
    }

    if (soloState.phase === 'DISCARD') {
      const timer = window.setTimeout(() => {
        setSoloState((prev) => {
          if (prev.currentTurn !== 'ai' || prev.phase !== 'DISCARD') return prev;
          const discardUid = chooseAiDiscardUid(prev);
          if (discardUid) {
            soundFX.play('draw');
            return discardCardFromHand(prev, 'ai', discardUid);
          }
          soundFX.play('turn');
          return endTurn(prev);
        });
      }, 360);
      return () => window.clearTimeout(timer);
    }
  }, [
    matchMode,
    screen,
    soloState.status,
    soloState.currentTurn,
    soloState.phase,
    soloState.actionsRemaining,
    soloState.ai.hand.length,
    triggerPlayFx,
  ]);

  const startSoloDeal = () => {
    soloMatchEpochRef.current += 1;
    actionCoinsThisMatchRef.current = 0;
    lastSeenTrollIdRef.current = null;
    lastSeenGalassiaWinIdRef.current = null;
    setTrollOverlayState(null);
    setGalassiaOverlayState(null);
    setLastReward(null);
    setActionCoinToast(null);
    setInspectCards(null);
    setShowShop(false);
    setShowBulboPass(false);
    setShowProfile(false);
    setShowSocial(false);
    setShowAccounts(false);
    setShowCodes(false);
    setMatchMode('SOLO');
    setSoloState(createInitialGameState());
    setDealtCount(0);
    setScreen('DEALING');
    soundFX.play('turn');
  };

  const handleExitToMenu = () => {
    if (matchMode === 'MULTIPLAYER') {
      mp.leaveMatch();
      setMatchMode('SOLO');
    }
    lastSeenTrollIdRef.current = null;
    lastSeenGalassiaWinIdRef.current = null;
    setTrollOverlayState(null);
    setGalassiaOverlayState(null);
    setActionCoinToast(null);
    setInspectCards(null);
    setShowShop(false);
    setShowBulboPass(false);
    setShowProfile(false);
    setShowSocial(false);
    setShowAccounts(false);
    setShowCodes(false);
    setShowRules(false);
    setShowGallery(false);
    setShowMultiplayer(false);
    setScreen('START');
  };

  const handleLeaveOrRestart = () => {
    if (matchMode === 'MULTIPLAYER') {
      mp.leaveMatch();
      setMatchMode('SOLO');
      setScreen('START');
      setShowMultiplayer(true);
      return;
    }
    startSoloDeal();
  };

  const handleAdminTrollClick = () => {
    if (!profile.isAdmin || screen !== 'PLAYING' || gameState.status !== 'PLAYING') return;
    if (matchMode === 'MULTIPLAYER') {
      mp.sendMatchAction({ type: 'mp:admin_troll' });
    } else {
      setSoloState((prev) => triggerAdminTroll(prev, 'player'));
    }
  };

  const toggleMute = () => {
    const next = !muted;
    soundFX.muted = next;
    setMuted(next);
  };

  const handleDrawClick = () => {
    if (
      screen !== 'PLAYING' ||
      gameState.status !== 'PLAYING' ||
      gameState.currentTurn !== 'player' ||
      gameState.phase !== 'DRAW'
    ) {
      return;
    }
    soundFX.play('draw');
    if (matchMode === 'MULTIPLAYER') {
      mp.sendMatchAction({ type: 'mp:draw' });
    } else {
      setSoloState((prev) => performDrawPhase(prev));
    }
  };

  const handleEndTurnClick = () => {
    if (screen !== 'PLAYING' || gameState.status !== 'PLAYING' || gameState.currentTurn !== 'player') {
      return;
    }
    if (gameState.player.hand.length > MAX_HAND_SIZE) {
      soundFX.play('error');
      if (matchMode === 'SOLO') {
        setSoloState((prev) => ({
          ...prev,
          phase: 'DISCARD',
          lastEventBanner: `Scarta fino a ${MAX_HAND_SIZE} carte prima di terminare.`,
        }));
      }
      return;
    }
    soundFX.play('turn');
    if (matchMode === 'MULTIPLAYER') {
      mp.sendMatchAction({ type: 'mp:end_turn' });
    } else {
      setSoloState((prev) => endTurn(prev));
    }
  };

  const handleCardInHandClick = (card: CardInstance) => {
    if (screen !== 'PLAYING') return;

    if (gameState.status !== 'PLAYING' || gameState.currentTurn !== 'player') {
      setInspectCards([card.cardId]);
      return;
    }

    if (
      gameState.phase === 'DISCARD' ||
      (gameState.phase === 'ACTION' &&
        gameState.actionsRemaining === 0 &&
        gameState.player.hand.length > MAX_HAND_SIZE)
    ) {
      if (gameState.player.hand.length > MAX_HAND_SIZE) {
        soundFX.play('draw');
        if (matchMode === 'MULTIPLAYER') {
          mp.sendMatchAction({ type: 'mp:discard', cardUid: card.uid });
        } else {
          setSoloState((prev) => discardCardFromHand(prev, 'player', card.uid));
        }
      }
      return;
    }

    if (gameState.pendingTargeting) return;

    const playability = evaluateCardPlayability(card, gameState, 'player');
    if (!playability.playable) {
      soundFX.play('error');
      if (matchMode === 'SOLO') {
        setSoloState((prev) => ({
          ...prev,
          lastEventBanner: playability.reason || 'Carta non giocabile ora.',
        }));
      }
      return;
    }

    if (card.cardId === 'token_dasti') {
      soundFX.play('tokenUnlock');
    } else if (card.cardId === 'teorema_dasti' || card.cardId === 'seme_eterno') {
      soundFX.play('legendary');
    } else if (card.cardId === 'marmitta_dasti') {
      soundFX.play('turbo');
    } else if (card.cardId === 'bulbo') soundFX.play('plant');
    else if (card.cardId === 'giglio') soundFX.play('bloom');
    else if (card.cardId === 'plug' || card.cardId === 'raggio' || card.cardId === 'trapano') {
      soundFX.play('zap');
    } else if (
      card.cardId === 'edificio' ||
      card.cardId === 'pedana_dasti' ||
      card.cardId === 'galleria_dasti'
    ) {
      soundFX.play('impact');
    } else if (
      card.cardId === 'placca' ||
      card.cardId === 'cartongesso' ||
      card.cardId === 'silicone' ||
      card.cardId === 'crosta'
    ) {
      soundFX.play('shield');
    } else if (card.cardId === 'schiuma') soundFX.play('foam');
    else soundFX.play('action');

    const immediateCards: CardId[] = [
      'bulbo',
      'piano_dastyano',
      'placca',
      'cartongesso',
      'edificio',
      'gradiente',
      'plug',
      'pedana_dasti',
      'marmitta_dasti',
      'galleria_dasti',
      'token_dasti',
      'teorema_dasti',
      'seme_eterno',
      'dasti',
      'cadei',
      'mario_dasti',
    ];
    if (
      immediateCards.includes(card.cardId) ||
      (card.cardId === 'mario' && gameState.player.hand.length <= 1)
    ) {
      triggerPlayFx(card.cardId);
    }

    if (matchMode === 'MULTIPLAYER') {
      mp.sendMatchAction({ type: 'mp:play_card', cardUid: card.uid });
    } else {
      setSoloState((prev) => initiatePlayerCardPlay(prev, card.uid));
    }
  };

  const handleCancelTargeting = () => {
    if (matchMode === 'MULTIPLAYER') {
      mp.sendMatchAction({ type: 'mp:cancel_pending' });
    } else {
      setSoloState((prev) => ({
        ...prev,
        pendingTargeting: null,
        pendingChoice: null,
        lastEventBanner: null,
      }));
    }
  };

  const handlePlantSelectTarget = (plantId: string) => {
    const pt = gameState.pendingTargeting;
    if (!pt) return;

    if (pt.type === 'PLACE_LILY') {
      soundFX.play('bloom');
      triggerPlayFx('giglio');
    } else if (pt.type === 'PLACE_ROOT') {
      soundFX.play('shield');
      triggerPlayFx('radice');
    } else if (pt.type === 'PLACE_SILICONE') {
      soundFX.play('shield');
      triggerPlayFx('silicone');
    } else if (pt.type === 'PLACE_CROSTA') {
      soundFX.play('shield');
      triggerPlayFx('crosta');
    } else if (pt.type === 'RAGGIO_TARGET') {
      soundFX.play('zap');
      triggerPlayFx('raggio');
    } else if (pt.type === 'PLACE_SPROUT') {
      soundFX.play('sprout');
      triggerPlayFx('germoglio');
    } else if (pt.type === 'CADEI_PLACE_SPROUT') {
      soundFX.play('sprout');
      triggerPlayFx('cadei');
    } else if (pt.type === 'SCHIUMA_TARGET') {
      soundFX.play('foam');
      triggerPlayFx('schiuma');
    } else if (pt.type === 'TRAPANO_TARGET') {
      soundFX.play('zap');
      triggerPlayFx('trapano');
    } else if (pt.type === 'BILANCIA_SWAP_ENEMY') {
      soundFX.play('action');
      triggerPlayFx('bilancia');
    } else {
      soundFX.play('action');
    }

    if (matchMode === 'MULTIPLAYER') {
      mp.sendMatchAction({ type: 'mp:target_plant', plantId });
    } else {
      setSoloState((prev) => applyTargetPlantForActor(prev, 'player', plantId));
    }
  };

  const handleStructureSelectTarget = (structureKind: StructureTargetKind) => {
    const pt = gameState.pendingTargeting;
    if (!pt || pt.type !== 'TRAPANO_TARGET') return;
    soundFX.play('zap');
    triggerPlayFx('trapano');
    if (matchMode === 'MULTIPLAYER') {
      mp.sendMatchAction({ type: 'mp:target_structure', structureKind });
    } else {
      setSoloState((prev) => applyTargetStructureForActor(prev, 'player', structureKind));
    }
  };

  const inspectPlantStack = (plant: PlantStack) => {
    const ids: CardId[] = [];
    if (plant.lilyCard) ids.push('giglio');
    if (plant.sproutCard) ids.push('germoglio');
    ids.push('bulbo');
    if (plant.rootCard) ids.push('radice');
    if (plant.crustCard) ids.push('crosta');
    if (plant.siliconeCard) ids.push('silicone');
    setInspectCards(ids);
  };

  const isPlantValidTarget = (plantId: string, owner: 'player' | 'ai'): boolean => {
    const pt = gameState.pendingTargeting;
    if (!pt) return false;
    if (
      pt.type === 'PLACE_ROOT' ||
      pt.type === 'PLACE_SPROUT' ||
      pt.type === 'PLACE_LILY' ||
      pt.type === 'PLACE_SILICONE' ||
      pt.type === 'PLACE_CROSTA'
    ) {
      return owner === 'player' && pt.validPlantIds.includes(plantId);
    }
    if (pt.type === 'RAGGIO_TARGET') {
      return owner === 'ai' && pt.validEnemyPlantIds.includes(plantId);
    }
    if (pt.type === 'SCHIUMA_TARGET') {
      return owner === 'ai' && pt.validSproutPlantIds.includes(plantId);
    }
    if (pt.type === 'TRAPANO_TARGET') {
      return owner === 'ai' && pt.validEnemyPlantIds.includes(plantId);
    }
    if (pt.type === 'CADEI_STEAL_SPROUT') {
      return owner === 'ai' && pt.validEnemyPlantIds.includes(plantId);
    }
    if (pt.type === 'CADEI_PLACE_SPROUT') {
      return owner === 'player' && pt.validOwnPlantIds.includes(plantId);
    }
    if (pt.type === 'BILANCIA_SWAP_OWN') {
      return owner === 'player' && pt.validOwnPlantIds.includes(plantId);
    }
    if (pt.type === 'BILANCIA_SWAP_ENEMY') {
      return owner === 'ai' && pt.validEnemyPlantIds.includes(plantId);
    }
    return false;
  };

  const isPlayerTurn =
    screen === 'PLAYING' && gameState.status === 'PLAYING' && gameState.currentTurn === 'player';
  const mustDiscard =
    isPlayerTurn &&
    (gameState.phase === 'DISCARD' || gameState.actionsRemaining === 0) &&
    gameState.player.hand.length > MAX_HAND_SIZE;

  useEffect(() => {
    if (screen !== 'PLAYING' || gameState.status !== 'PLAYING' || !isPlayerTurn) return;
    if (
      showRules ||
      showGallery ||
      showMultiplayer ||
      showShop ||
      showBulboPass ||
      Boolean(passUnlockOverlay) ||
      showProfile ||
      showSocial ||
      showAccounts ||
      profile.pendingGifts.length > 0 ||
      inspectCards ||
      gameState.pendingChoice
    ) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const tag = (document.activeElement?.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') {
        return;
      }
      if (gameState.phase === 'DRAW') {
        e.preventDefault();
        soundFX.play('draw');
        if (matchMode === 'MULTIPLAYER') {
          mp.sendMatchAction({ type: 'mp:draw' });
        } else {
          setSoloState((prev) => performDrawPhase(prev));
        }
      } else if (gameState.actionsRemaining === 0 && !mustDiscard && !gameState.pendingTargeting) {
        e.preventDefault();
        soundFX.play('turn');
        if (matchMode === 'MULTIPLAYER') {
          mp.sendMatchAction({ type: 'mp:end_turn' });
        } else {
          setSoloState((prev) => endTurn(prev));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    gameState.status,
    gameState.phase,
    gameState.actionsRemaining,
    gameState.pendingChoice,
    gameState.pendingTargeting,
    isPlayerTurn,
    mustDiscard,
    showRules,
    showGallery,
    showMultiplayer,
    showShop,
    showBulboPass,
    passUnlockOverlay,
    showProfile,
    showSocial,
    showAccounts,
    profile.pendingGifts.length,
    inspectCards,
    matchMode,
    mp,
  ]);

  const visiblePlayerHand =
    screen === 'DEALING' ? gameState.player.hand.slice(0, dealtCount) : gameState.player.hand;

  const visibleOpponentCardCount =
    screen === 'DEALING' ? dealtCount : gameState.ai.hand.length;

  const deckDisplayCount =
    screen === 'DEALING'
      ? gameState.deck.length + (INITIAL_HAND_SIZE - dealtCount) * 2
      : gameState.deck.length;

  const simpleStepHint = (() => {
    if (screen === 'DEALING') return 'Pronti…';
    if (gameState.pendingTargeting) {
      if (gameState.pendingTargeting.type === 'TRAPANO_TARGET') return 'Scegli cosa forare!';
      if (gameState.pendingTargeting.type === 'PLACE_SILICONE') return 'Sigilla una tua pianta!';
      if (gameState.pendingTargeting.type === 'PLACE_CROSTA') return 'Rivesti una tua pianta!';
      if (gameState.pendingTargeting.type === 'RAGGIO_TARGET') return 'Colpisci una pianta nemica!';
      return 'Scegli una pianta!';
    }
    if (mustDiscard) {
      const extra = gameState.player.hand.length - MAX_HAND_SIZE;
      return `Scarta ${extra} ${extra === 1 ? 'carta' : 'carte'}`;
    }
    if (gameState.currentTurn === 'ai') {
      return matchMode === 'MULTIPLAYER' ? `Turno di ${opponentLabel}` : 'Turno avversario';
    }
    if (gameState.phase === 'DRAW') return 'Pesca una carta';
    if (gameState.actionsRemaining === 0) return 'Termina il turno';
    if (
      gameState.player.plants.length === 0 &&
      gameState.player.hand.some((c) => c.cardId === 'bulbo')
    ) {
      return 'Pianta il Bulbo';
    }
    return 'Gioca una carta';
  })();

  const activeDisplayName = profile.activeAccount?.username || mp.playerName || 'Giardiniere';
  const nextPendingGift = profile.pendingGifts[0] ?? null;

  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const ev = gameState.trollEvent;
    if (ev && ev.id !== lastSeenTrollIdRef.current) {
      lastSeenTrollIdRef.current = ev.id;
      const initiatorIsSelf = ev.by === 'player';
      soundFX.play('animeTroll');
      setTrollOverlayState({
        initiatorName: initiatorIsSelf ? activeDisplayName : opponentLabel,
        initiatorIsSelf,
      });
    }
  }, [screen, currentMatchKey, gameState.trollEvent, activeDisplayName, opponentLabel]);

  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const ev = gameState.galassiaWinEvent;
    if (ev && ev.id !== lastSeenGalassiaWinIdRef.current) {
      lastSeenGalassiaWinIdRef.current = ev.id;
      const winnerIsSelf = ev.winner === 'player';
      soundFX.play('galassiaWin');
      setGalassiaOverlayState({
        winnerName: winnerIsSelf ? activeDisplayName : opponentLabel,
        winnerIsSelf,
      });
    }
  }, [screen, currentMatchKey, gameState.galassiaWinEvent, activeDisplayName, opponentLabel]);

  const handleRenamePlayerEverywhere = (nextName: string) => {
    const res = profile.renameActiveUsername(nextName);
    if (res.ok) {
      mp.renamePlayer(nextName);
    }
    return res;
  };

  const handleSendFriendRequest = (targetUsername: string) => {
    const res = profile.sendFriendRequest(targetUsername, mp.otherPlayers);
    if (res.ok && res.remoteTarget && mp.connected) {
      mp.sendSocialFriendRequest({
        toId: res.remoteTarget.id,
        toName: res.remoteTarget.name,
      });
    }
    return { ok: res.ok, error: res.error };
  };

  const handleAddOnlineFriend = (player: OnlinePlayer) => {
    if (!profile.isLoggedIn) {
      setShowMultiplayer(false);
      setShowAccounts(true);
      return;
    }
    const res = profile.sendFriendRequest(player.name, mp.otherPlayers);
    if (res.ok && mp.connected) {
      mp.sendSocialFriendRequest({ toId: player.id, toName: player.name });
      soundFX.play('sprout');
    }
  };

  const handleRespondFriendRequest = (requestId: string, accept: boolean) => {
    const info = profile.respondFriendRequest(requestId, accept);
    if (info && mp.connected) {
      mp.sendSocialFriendRespond(info.peerUsername, info.accept);
    }
  };

  const handleSendChatMessage = (peerUsername: string, text: string) => {
    const res = profile.sendChatMessage(peerUsername, text);
    if (res.ok && res.text && mp.connected) {
      mp.sendSocialChat(res.peerUsername || peerUsername, res.text);
    }
  };

  const handleSendGift = (params: {
    toUsername: string;
    giftType: 'item' | 'coins';
    itemCategory?: import('./data/shop').ShopCategory;
    itemId?: string;
    coinsAmount?: number;
    message: string;
  }) => {
    const res = profile.sendGiftToFriend(params);
    if (res.ok && res.toUsername && mp.connected) {
      mp.sendSocialGift({
        toName: res.toUsername,
        giftType: params.giftType,
        itemCategory: params.itemCategory,
        itemId: params.itemId,
        coinsAmount: params.coinsAmount,
        message: res.cleanMessage || params.message,
      });
    }
    return { ok: res.ok, error: res.error };
  };

  const sharedModals = (
    <>
      <ChallengeNotifications
        challenges={mp.incomingChallenges}
        onRespond={mp.respondChallenge}
      />

      {showMultiplayer && (
        <MultiplayerModal
          connected={mp.connected}
          backendStatus={mp.backendStatus}
          playerName={activeDisplayName}
          bio={profile.bio}
          equipped={profile.equipped}
          isAdmin={profile.isAdmin}
          otherPlayers={mp.otherPlayers}
          sentChallenge={mp.sentChallenge}
          notice={mp.notice}
          friends={profile.friends}
          outgoingRequests={profile.outgoingRequests}
          onAddFriend={handleAddOnlineFriend}
          onClearNotice={mp.clearNotice}
          onSendChallenge={mp.sendChallenge}
          onCancelChallenge={mp.cancelChallenge}
          onClose={() => setShowMultiplayer(false)}
        />
      )}

      {showProfile && (
        <ProfileModal
          playerName={activeDisplayName}
          bio={profile.bio}
          coins={profile.coins}
          isAdmin={profile.isAdmin}
          gamesPlayed={profile.gamesPlayed}
          wins={profile.wins}
          losses={profile.losses}
          equipped={profile.equipped}
          isUnlocked={profile.isUnlocked}
          onRename={handleRenamePlayerEverywhere}
          onSaveBio={profile.setBio}
          onEquip={profile.equipItem}
          onOpenShop={() => {
            setShowProfile(false);
            setShowShop(true);
          }}
          onClose={() => setShowProfile(false)}
        />
      )}

      {showSocial && profile.isLoggedIn && (
        <SocialModal
          activeUsername={activeDisplayName}
          coins={profile.coins}
          isAdmin={profile.isAdmin}
          unlockedKeys={profile.unlockedKeys}
          friends={profile.friends}
          incomingRequests={profile.incomingRequests}
          outgoingRequests={profile.outgoingRequests}
          chatsByPeer={profile.chatsByPeer}
          onlinePlayers={mp.otherPlayers}
          onSendFriendRequest={handleSendFriendRequest}
          onRespondFriendRequest={handleRespondFriendRequest}
          onRemoveFriend={profile.removeFriend}
          onMarkChatRead={profile.markChatRead}
          onSendMessage={handleSendChatMessage}
          onSendGift={handleSendGift}
          onClose={() => setShowSocial(false)}
        />
      )}

      {showAccounts && (
        <AccountModal
          isLoggedIn={profile.isLoggedIn}
          localAccountSummary={profile.localAccountSummary}
          onLogin={(u, p) => {
            const res = profile.loginAccount(u, p);
            if (res.ok) setShowAccounts(false);
            return res;
          }}
          onRegister={(params) => {
            const res = profile.registerAccount(params);
            if (res.ok) setShowAccounts(false);
            return res;
          }}
          onLogout={profile.logoutAccount}
          onClose={() => setShowAccounts(false)}
        />
      )}

      {showShop && (
        <ShopModal
          coins={profile.coins}
          isAdmin={profile.isAdmin}
          playerName={activeDisplayName}
          bio={profile.bio}
          equipped={profile.equipped}
          isUnlocked={profile.isUnlocked}
          isEquipped={profile.isEquipped}
          onBuyAndEquip={profile.buyAndEquip}
          onEquip={profile.equipItem}
          onPurchaseCrateSpin={profile.purchaseMysteryCrateSpin}
          onClose={() => setShowShop(false)}
        />
      )}

      {showBulboPass && (
        <BulboPassModal
          coins={profile.coins}
          isAdmin={profile.isAdmin}
          bulboPass={profile.bulboPass}
          equipped={profile.equipped}
          onUnlockPass={() => {
            const res = profile.purchaseBulboPass();
            if (res.ok) {
              soundFX.play('passUnlock');
              setPassUnlockOverlay(res);
            } else {
              soundFX.play('error');
            }
          }}
          onClaimLevel={profile.claimBulboPassLevel}
          onClaimAll={profile.claimAllBulboPassLevels}
          onClose={() => setShowBulboPass(false)}
        />
      )}

      <SecretCodeModal
        isOpen={showCodes}
        isLoggedIn={profile.isLoggedIn}
        onClose={() => setShowCodes(false)}
        onRedeem={(rawCode) => {
          const res = profile.redeemSecretCode(rawCode);
          if (res.ok && res.code) {
            soundFX.play('codeUnlock');
            setUnlockedSecretCode(res.code);
          } else {
            soundFX.play('error');
          }
          return res;
        }}
      />

      <CodeRewardOverlay
        unlockedCode={unlockedSecretCode}
        onDismiss={() => setUnlockedSecretCode(null)}
      />

      {inspectCards && (
        <CardInspectModal cards={inspectCards} onClose={() => setInspectCards(null)} />
      )}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {showGallery && (
        <DeckGalleryModal
          onSelectInspect={(id) => setInspectCards([id])}
          onClose={() => setShowGallery(false)}
        />
      )}

      {nextPendingGift && !showShop && !showBulboPass && !showAccounts && screen === 'START' && (
        <GiftRevealModal
          gift={nextPendingGift}
          equipped={profile.equipped}
          onClaim={profile.claimPendingGift}
        />
      )}

      <BulboPassUnlockOverlay
        summary={passUnlockOverlay}
        onClose={() => setPassUnlockOverlay(null)}
      />
    </>
  );

  // =========================================================================
  // SCHERMATA INIZIALE CON MARIO & DASTI ANIMATI IN 2D
  // =========================================================================
  if (screen === 'START') {
    return (
      <>
        <StartScene
          coins={profile.coins}
          isAdmin={profile.isAdmin}
          playerName={activeDisplayName}
          bio={profile.bio}
          equipped={profile.equipped}
          isLoggedIn={profile.isLoggedIn}
          onlineCount={mp.otherPlayers.length}
          socialUnreadCount={profile.socialUnreadCount}
          bulboPassLevel={getBulboPassLevel(profile.bulboPass.xp)}
          bulboPassUnlocked={profile.bulboPass.unlocked}
          passUnclaimedCount={profile.passUnclaimedCount}
          notice={mp.notice}
          onPlaySolo={startSoloDeal}
          onOpenMultiplayer={() => setShowMultiplayer(true)}
          onOpenSocial={() => {
            if (!profile.isLoggedIn) setShowAccounts(true);
            else setShowSocial(true);
          }}
          onOpenShop={() => {
            if (!profile.isLoggedIn) setShowAccounts(true);
            else setShowShop(true);
          }}
          onOpenBulboPass={() => {
            if (!profile.isLoggedIn) setShowAccounts(true);
            else setShowBulboPass(true);
          }}
          onOpenProfile={() => {
            if (!profile.isLoggedIn) setShowAccounts(true);
            else setShowProfile(true);
          }}
          onOpenAccounts={() => setShowAccounts(true)}
          onOpenCodes={() => setShowCodes(true)}
          onOpenRules={() => setShowRules(true)}
          onOpenGallery={() => setShowGallery(true)}
        />
        {sharedModals}
      </>
    );
  }

  // =========================================================================
  // TAVOLO DA GIOCO PULITO, DINAMICO E MINIMALE
  // =========================================================================
  return (
    <div
      className={`relative min-h-screen flex flex-col text-[#f6efe0] selection:bg-[#d99b26]/30 ${getTableThemeBackdropClass(
        profile.equipped.tableThemeId
      )}`}
    >
      <img
        src="/src/assets/images/botanical_table_backdrop_1796918927746.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-[0.11]"
      />
      {/* TOP BAR PULITA */}
      <header className="relative z-10 flex items-center justify-between gap-1.5 sm:gap-6 px-2.5 sm:px-8 py-2 sm:py-2.5 bg-[#121610]/88 border-b border-[#d6b266]/20 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.35)]">
        <span className="font-display font-bold text-[13px] sm:text-xl text-[#ffe39c] tracking-wide whitespace-nowrap shrink-0">
          Gioco dei Bulbi
        </span>

        <nav className="flex items-center gap-0.5 sm:gap-5 text-xs sm:text-sm text-[#e6d5b8]">
          <button
            type="button"
            onClick={() => setShowRules(true)}
            aria-label="Regole"
            className="min-w-[36px] sm:min-w-[40px] min-h-[40px] px-1.5 sm:px-2 inline-flex items-center justify-center gap-1.5 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden md:inline">Regole</span>
          </button>
          <button
            type="button"
            onClick={() => setShowGallery(true)}
            aria-label="Carte"
            className="min-w-[36px] sm:min-w-[40px] min-h-[40px] px-1.5 sm:px-2 inline-flex items-center justify-center gap-1.5 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Library className="w-4 h-4" />
            <span className="hidden md:inline">Carte</span>
          </button>
          {matchMode === 'SOLO' && (
            <>
              <button
                type="button"
                onClick={() => setShowMultiplayer(true)}
                aria-label="Giocatori online"
                className="min-w-[36px] sm:min-w-[40px] min-h-[40px] px-1.5 sm:px-2 inline-flex items-center justify-center gap-1.5 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">
                  Giocatori{mp.otherPlayers.length > 0 ? ` (${mp.otherPlayers.length})` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={startSoloDeal}
                aria-label="Ricomincia"
                className="min-w-[36px] sm:min-w-[40px] min-h-[40px] px-1.5 sm:px-2 inline-flex items-center justify-center gap-1.5 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Ricomincia</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={matchMode === 'MULTIPLAYER' ? handleLeaveOrRestart : handleExitToMenu}
            aria-label="Esci"
            className="min-w-[36px] min-h-[40px] px-1.5 sm:px-2 inline-flex items-center justify-center gap-1 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Esci</span>
          </button>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (!profile.isLoggedIn) setShowAccounts(true);
              else setShowSocial(true);
            }}
            aria-label="Amici"
            className="relative min-h-[38px] sm:min-h-[40px] inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg bg-[#1c2d1f] border border-[#78a363]/45 text-[#e4f2e1] text-xs font-semibold hover:bg-[#263d2a] transition-colors cursor-pointer"
          >
            <Users className="w-4 h-4 text-[#8cd173]" />
            <span className="hidden lg:inline">Amici</span>
            {profile.socialUnreadCount > 0 && (
              <span className="px-1.5 rounded-full bg-[#d94436] text-white text-[10px] font-mono-num font-bold">
                {profile.socialUnreadCount}
              </span>
            )}
          </button>

          <div className="relative min-h-[38px] sm:min-h-[40px] flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg bg-[#241a10]/90 border border-[#b8893f]/45 text-[#ffe08a] shrink-0">
            <CoinIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="font-mono-num text-xs sm:text-sm font-bold">
              {formatCoins(profile.coins, profile.isAdmin)}
            </span>
            <AnimatePresence>
              {actionCoinToast && (
                <motion.span
                  key={actionCoinToast.id}
                  initial={{ opacity: 0, y: 8, scale: 0.8 }}
                  animate={{ opacity: 1, y: 26, scale: 1.08 }}
                  exit={{ opacity: 0, y: 36, scale: 0.9 }}
                  transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute right-0 top-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#2a1f10] border border-[#f0c050]/80 text-[#ffe48f] font-mono-num text-xs font-bold shadow-lg whitespace-nowrap"
                >
                  +{actionCoinToast.amount}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Attiva suoni' : 'Disattiva suoni'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#281e14] border border-[#b8893f]/30 text-[#e8d5b0] flex items-center justify-center hover:bg-[#38291b] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* TAVOLO DA GIOCO */}
      <LayoutGroup>
        <motion.main
          key={tableShake ? `shake-${tableShake.id}` : 'steady-table'}
          animate={
            tableShake && !prefersReducedMotion
              ? tableShake.intensity === 'heavy'
                ? { x: [0, -8, 8, -5, 5, -2, 0], y: [0, 5, -5, 3, -2, 1, 0] }
                : { x: [0, -4, 4, -2, 2, 0], y: [0, 2.5, -2.5, 1, 0] }
              : { x: 0, y: 0 }
          }
          transition={{ duration: tableShake?.intensity === 'heavy' ? 0.45 : 0.34, ease: 'easeOut' }}
          className="relative z-10 flex-1 max-w-[1260px] w-full mx-auto px-2 sm:px-8 py-2 sm:py-4 flex flex-col justify-between gap-2 sm:gap-4"
        >
          {/* 1. AVVERSARIO */}
          <section aria-label="Avversario" className="flex flex-col gap-2 sm:gap-3">
            <div className="flex items-center justify-between gap-2 sm:gap-4">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm text-[#dce5d5]">
                {matchMode === 'MULTIPLAYER' && mp.activeMatch?.opponentProfile && (
                  <ProfileAvatar
                    avatarId={mp.activeMatch.opponentProfile.avatarId}
                    frameId={mp.activeMatch.opponentProfile.frameId}
                    size="sm"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-display font-bold text-sm sm:text-base block truncate"
                      style={{
                        color:
                          matchMode === 'MULTIPLAYER' && mp.activeMatch?.opponentProfile
                            ? getNameColorHex(mp.activeMatch.opponentProfile.nameColorId)
                            : '#f5e7c8',
                      }}
                    >
                      {opponentLabel}
                    </span>
                    {matchMode === 'MULTIPLAYER' && mp.activeMatch?.opponentIsAdmin && (
                      <AdminBadgeIcon className="w-3.5 h-3.5" />
                    )}
                  </div>
                  {matchMode === 'MULTIPLAYER' && mp.activeMatch?.opponentBio && (
                    <span className="hidden sm:block text-[11px] text-[#b4c7ad] truncate max-w-[220px]">
                      {mp.activeMatch.opponentBio}
                    </span>
                  )}
                </div>
                <div className="hidden sm:flex items-center -space-x-2">
                  <AnimatePresence>
                    {Array.from({ length: Math.min(6, visibleOpponentCardCount) }).map((_, idx) => (
                      <motion.div
                        key={`opp_card_${idx}`}
                        initial={{ opacity: 0, y: 20, scale: 0.7 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.7 }}
                        transition={{ duration: 0.2 }}
                      >
                        <CardBack
                          compact
                          backId={
                            matchMode === 'MULTIPLAYER' && mp.activeMatch?.opponentProfile
                              ? mp.activeMatch.opponentProfile.cardBackId
                              : profile.equipped.cardBackId
                          }
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <span className="text-xs text-[#9eb098] font-mono-num sm:hidden">
                  {visibleOpponentCardCount} carte
                </span>
                {gameState.ai.placche.length > 0 && (() => {
                  const canDrillPlacca =
                    gameState.pendingTargeting?.type === 'TRAPANO_TARGET' &&
                    gameState.pendingTargeting.canBreakPlacca;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        canDrillPlacca
                          ? handleStructureSelectTarget('placca')
                          : setInspectCards(['placca'])
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-pointer transition-all ${
                        canDrillPlacca
                          ? 'bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] font-bold target-highlight'
                          : 'text-[#ebd08a] hover:underline'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      Placca{canDrillPlacca ? ' (Fora)' : ''}
                    </button>
                  );
                })()}
                {gameState.ai.cartongessi.length > 0 && (() => {
                  const canDrillCartongesso =
                    gameState.pendingTargeting?.type === 'TRAPANO_TARGET' &&
                    gameState.pendingTargeting.canBreakCartongesso;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        canDrillCartongesso
                          ? handleStructureSelectTarget('cartongesso')
                          : setInspectCards(['cartongesso'])
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-pointer transition-all ${
                        canDrillCartongesso
                          ? 'bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] font-bold target-highlight'
                          : 'text-[#d9cbb2] hover:underline'
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5" />
                      Cartongesso{canDrillCartongesso ? ' (Fora)' : ''}
                    </button>
                  );
                })()}
                {gameState.ai.edifici.length > 0 && (() => {
                  const canDrillEdificio =
                    gameState.pendingTargeting?.type === 'TRAPANO_TARGET' &&
                    gameState.pendingTargeting.canBreakEdificio;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        canDrillEdificio
                          ? handleStructureSelectTarget('edificio')
                          : setInspectCards(['edificio'])
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-pointer transition-all ${
                        canDrillEdificio
                          ? 'bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] font-bold target-highlight'
                          : 'text-[#f2d08a] hover:underline'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      Edificio{canDrillEdificio ? ' (Fora)' : ''}
                    </button>
                  );
                })()}
                {gameState.ai.plugs.length > 0 && (() => {
                  const canDrillPlug =
                    gameState.pendingTargeting?.type === 'TRAPANO_TARGET' &&
                    gameState.pendingTargeting.canBreakPlug;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        canDrillPlug
                          ? handleStructureSelectTarget('plug')
                          : setInspectCards(['plug'])
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-pointer transition-all ${
                        canDrillPlug
                          ? 'bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] font-bold target-highlight'
                          : 'text-[#a8e89b] hover:underline'
                      }`}
                    >
                      <Plug className="w-3.5 h-3.5" />
                      Plug{gameState.ai.plugs.length > 1 ? ` ×${gameState.ai.plugs.length}` : ''}
                      {canDrillPlug ? ' (Fora)' : ''}
                    </button>
                  );
                })()}
                {gameState.ai.pedane.length > 0 && (() => {
                  const canDrillPedana =
                    gameState.pendingTargeting?.type === 'TRAPANO_TARGET' &&
                    gameState.pendingTargeting.canBreakPedana;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        canDrillPedana
                          ? handleStructureSelectTarget('pedana')
                          : setInspectCards(['pedana_dasti'])
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-pointer transition-all ${
                        canDrillPedana
                          ? 'bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] font-bold target-highlight'
                          : 'text-[#f5c878] hover:underline'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Pedana{gameState.ai.pedane.length > 1 ? ` ×${gameState.ai.pedane.length}` : ''}
                      {canDrillPedana ? ' (Fora)' : ''}
                    </button>
                  );
                })()}
                {gameState.ai.gallerie.length > 0 && (() => {
                  const canDrillGalleria =
                    gameState.pendingTargeting?.type === 'TRAPANO_TARGET' &&
                    gameState.pendingTargeting.canBreakGalleria;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        canDrillGalleria
                          ? handleStructureSelectTarget('galleria')
                          : setInspectCards(['galleria_dasti'])
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-pointer transition-all ${
                        canDrillGalleria
                          ? 'bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] font-bold target-highlight'
                          : 'text-[#8df5db] hover:underline'
                      }`}
                    >
                      <Compass className="w-3.5 h-3.5" />
                      Galleria
                      {gameState.ai.gallerie.length > 1 ? ` ×${gameState.ai.gallerie.length}` : ''}
                      {canDrillGalleria ? ' (Fora)' : ''}
                    </button>
                  );
                })()}
                {gameState.ai.characters.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#e6d5b5]">
                    <User className="w-3.5 h-3.5" />
                    {gameState.ai.characters
                      .map((c) => CARD_DEFINITIONS[c.cardId].name)
                      .join(', ')}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3.5">
                <AnimatePresence>
                  {opponentDelta !== null && (
                    <motion.span
                      key={`opp_delta_${opponentScore.total}`}
                      initial={{ opacity: 0, y: 8, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1.08 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="font-display text-base sm:text-lg font-bold text-[#9ff2ab]"
                    >
                      +{opponentDelta}!
                    </motion.span>
                  )}
                </AnimatePresence>
                <div className="hidden sm:block w-28 h-2.5 rounded-full bg-[#101812] overflow-hidden border border-[#80653a]/45">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#d4973b] to-[#f7dca1] origin-left"
                    animate={{
                      scaleX: Math.min(1, opponentScore.total / TARGET_SYNERGY_POINTS),
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  />
                </div>
                <motion.span
                  key={opponentScore.total}
                  initial={{ scale: 1.18 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="font-mono-num text-xl sm:text-2xl font-bold text-[#f7dca1]"
                >
                  {opponentScore.total} / {TARGET_SYNERGY_POINTS}
                </motion.span>
              </div>
            </div>

            <div className="flex items-end justify-between gap-2 sm:gap-3 min-h-[86px] sm:min-h-[112px] rounded-2xl bg-[#0d160f]/58 border border-[#8ba87d]/22 shadow-[inset_0_1px_0_rgba(255,245,214,0.06)] p-2 sm:p-3">
              <div className="flex-1 flex flex-wrap items-center gap-2 sm:gap-3">
                {gameState.ai.plants.length === 0 ? (
                  <div className="w-full py-5 sm:py-7 rounded-xl border border-dashed border-[#5c735a]/28 text-center text-xs sm:text-sm font-display font-semibold text-[#7d9479]">
                    Giardino vuoto
                  </div>
                ) : (
                  <AnimatePresence>
                    {gameState.ai.plants.map((plant) => {
                      const isValid = isPlantValidTarget(plant.id, 'ai');
                      return (
                        <PlantSlot
                          key={plant.id}
                          plant={plant}
                          pianoActive={pianoActive}
                          marioDastiActive={gameState.ai.marioDastiActive}
                          dastiCount={opponentDastiCount}
                          ownerHasPlacca={gameState.ai.placche.length > 0}
                          isValidTarget={isValid}
                          dimmed={Boolean(gameState.pendingTargeting) && !isValid}
                          onSelectTarget={() => handlePlantSelectTarget(plant.id)}
                          onInspectPlant={inspectPlantStack}
                        />
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>

              {matchMode === 'MULTIPLAYER' &&
                mp.activeMatch?.opponentProfile &&
                mp.activeMatch.opponentProfile.tableItemId !== 'none' && (
                  <TableCompanion
                    itemId={mp.activeMatch.opponentProfile.tableItemId}
                    compact
                    label={`Decorazione di ${opponentLabel}`}
                  />
                )}
            </div>
          </section>

          {/* 2. CENTRO: MAZZO · PIANO DASTYANO · SCARTI */}
          <section
            aria-label="Centro Tavolo"
            className={`flex flex-col items-center gap-2 sm:gap-3 py-2 sm:py-3 px-2 sm:px-4 rounded-2xl border transition-colors duration-500 ${
              pianoActive
                ? 'border-[#e6b34d]/45 bg-[#433015]/28 shadow-[0_0_28px_rgba(230,179,77,0.12)]'
                : 'border-[#9c783f]/22 bg-[#0c150e]/28'
            }`}
          >
            <div className="w-full flex items-center justify-center gap-2 sm:gap-12">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              >
                <CardBack
                  backId={profile.equipped.cardBackId}
                  label="Mazzo"
                  count={deckDisplayCount}
                  highlight={isPlayerTurn && gameState.phase === 'DRAW'}
                  onClick={isPlayerTurn && gameState.phase === 'DRAW' ? handleDrawClick : undefined}
                />
              </motion.div>

              <AnimatePresence mode="wait">
                {gameState.pianoDastyano ? (
                  <motion.button
                    key="piano-active"
                    type="button"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    whileHover={{ y: -3 }}
                    onClick={() => setInspectCards(['piano_dastyano'])}
                    className="flex items-center gap-2 sm:gap-3.5 px-2.5 sm:px-5 py-2 sm:py-3 rounded-2xl bg-[#382714]/90 border border-[#e6b34d]/75 hover:border-[#ffd875] transition-colors text-left cursor-pointer max-w-[132px] sm:max-w-none shadow-lg"
                  >
                    <div className="w-10 h-9 sm:w-18 sm:h-14 rounded-lg overflow-hidden border border-[#d6aa4e] shrink-0">
                      <CardArtwork cardId="piano_dastyano" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs sm:text-base text-[#fff1cb] truncate">
                        Piano Dastyano
                      </div>
                      <div className="text-[11px] sm:text-xs text-[#ebd9b5]">Bulbi ×2</div>
                    </div>
                  </motion.button>
                ) : (
                  <motion.div
                    key="piano-empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="px-3 sm:px-7 py-3 sm:py-5 rounded-2xl border border-dashed border-[#7c9477]/32 text-center text-xs sm:text-sm font-display font-semibold text-[#9cb098]"
                  >
                    <Sun className="w-4 h-4 sm:w-5 sm:h-5 mx-auto mb-1 opacity-70 text-[#d6aa4e]" />
                    <span>Piano</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {gameState.discardPile.length > 0 ? (
                <motion.button
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    setInspectCards(gameState.discardPile.slice(0, 6).map((c) => c.cardId))
                  }
                  className="rounded-[14px] bg-[#f4ebd6] p-[4px] border border-[#d6c29b] w-[78px] h-[102px] sm:w-[106px] sm:h-[132px] text-left cursor-pointer shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
                >
                  <div className="bg-[#faf4e6] w-full h-full rounded-[8px] overflow-hidden border border-[#7d5b2e]/55 flex flex-col">
                    <div className="flex-1 overflow-hidden">
                      <CardArtwork cardId={gameState.discardPile[0].cardId} />
                    </div>
                    <div className="px-2 py-1 bg-[#f4ead4] text-[#3a2614] text-[10.5px] sm:text-xs font-display font-bold border-t border-[#d6c29b] flex items-center justify-between">
                      <span>Scarti</span>
                      <span className="font-mono-num">{gameState.discardPile.length}</span>
                    </div>
                  </div>
                </motion.button>
              ) : (
                <div className="w-[78px] h-[102px] sm:w-[106px] sm:h-[132px] rounded-[14px] border border-dashed border-[#7c9477]/32 flex flex-col items-center justify-center text-xs sm:text-sm font-display font-semibold text-[#8fa48b]">
                  <Layers className="w-5 h-5 mb-1 opacity-60" />
                  <span>Scarti</span>
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              {gameState.lastEventBanner && (
                <motion.div
                  key={gameState.lastEventBanner}
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="px-3.5 py-1 rounded-full bg-[#131d15]/88 border border-[#d6aa4e]/35 text-[11px] sm:text-xs font-medium text-[#efe2c4] text-center max-w-xl truncate shadow-sm"
                >
                  {gameState.lastEventBanner}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* 3. IL TUO GIARDINO & MANO */}
          <section aria-label="Il tuo Giardino e Mano" className="flex flex-col gap-3 sm:gap-4">
            <div className="flex items-center justify-between gap-2 sm:gap-4">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm text-[#dce5d5]">
                <ProfileAvatar
                  avatarId={profile.equipped.avatarId}
                  frameId={profile.equipped.frameId}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2
                      className="font-display font-bold text-sm sm:text-lg"
                      style={{ color: getNameColorHex(profile.equipped.nameColorId) }}
                    >
                      {activeDisplayName}
                    </h2>
                    {profile.isAdmin && <AdminBadgeIcon className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-[#2c2112]/90 border border-[#b8893f]/45 text-[#f7d88b] text-[10px] font-semibold">
                      {getTitleLabel(profile.equipped.titleId)}
                    </span>
                  </div>
                </div>
                {gameState.player.marioDastiActive && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#ffd873]">
                    <Sparkles className="w-3.5 h-3.5" />
                    Gigli ×2
                  </span>
                )}
                {gameState.player.placche.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInspectCards(['placca'])}
                    className="inline-flex items-center gap-1 text-xs text-[#99e0a6] hover:underline cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Placca
                  </button>
                )}
                {gameState.player.cartongessi.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInspectCards(['cartongesso'])}
                    className="inline-flex items-center gap-1 text-xs text-[#d9cbb2] hover:underline cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Cartongesso
                  </button>
                )}
                {gameState.player.edifici.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInspectCards(['edificio'])}
                    className="inline-flex items-center gap-1 text-xs text-[#f2d08a] hover:underline cursor-pointer"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    Edificio
                  </button>
                )}
                {gameState.player.plugs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInspectCards(['plug'])}
                    className="inline-flex items-center gap-1 text-xs text-[#a8e89b] hover:underline cursor-pointer"
                  >
                    <Plug className="w-3.5 h-3.5" />
                    Plug{gameState.player.plugs.length > 1 ? ` ×${gameState.player.plugs.length}` : ''}
                  </button>
                )}
                {gameState.player.pedane.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInspectCards(['pedana_dasti'])}
                    className="inline-flex items-center gap-1 text-xs text-[#f5c878] hover:underline cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Pedana
                    {gameState.player.pedane.length > 1 ? ` ×${gameState.player.pedane.length}` : ''}
                  </button>
                )}
                {gameState.player.gallerie.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInspectCards(['galleria_dasti'])}
                    className="inline-flex items-center gap-1 text-xs text-[#8df5db] hover:underline cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Galleria
                    {gameState.player.gallerie.length > 1
                      ? ` ×${gameState.player.gallerie.length}`
                      : ''}
                  </button>
                )}
                {gameState.player.characters.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setInspectCards(gameState.player.characters.map((c) => c.cardId))
                    }
                    className="inline-flex items-center gap-1 text-xs text-[#f3d9a4] hover:underline cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" />
                    {gameState.player.characters
                      .map((c) => CARD_DEFINITIONS[c.cardId].name)
                      .join(', ')}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                <AnimatePresence>
                  {playerDelta !== null && (
                    <motion.span
                      key={`plr_delta_${playerScore.total}`}
                      initial={{ opacity: 0, y: 8, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1.12 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="font-display text-base sm:text-xl font-bold text-[#9ff2ab]"
                    >
                      +{playerDelta}!
                    </motion.span>
                  )}
                </AnimatePresence>
                <div className="hidden sm:block w-36 h-3 rounded-full bg-[#101812] overflow-hidden border border-[#80653a]/50">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#65b86d] to-[#ffd257] origin-left"
                    animate={{
                      scaleX: Math.min(1, playerScore.total / TARGET_SYNERGY_POINTS),
                    }}
                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                  />
                </div>
                <motion.span
                  key={playerScore.total}
                  initial={{ scale: 1.22 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 440, damping: 18 }}
                  className="font-mono-num text-xl sm:text-3xl font-bold text-[#ffe08a]"
                >
                  {playerScore.total} / {TARGET_SYNERGY_POINTS}
                </motion.span>
              </div>
            </div>

            <div className="flex items-end justify-between gap-2 sm:gap-3 min-h-[86px] sm:min-h-[112px] rounded-2xl bg-[#0d160f]/55 border border-[#8ba87d]/24 shadow-[inset_0_1px_0_rgba(255,245,214,0.06)] p-2 sm:p-3">
              <div className="flex-1 flex flex-wrap items-center gap-2 sm:gap-3">
                {gameState.player.plants.length === 0 ? (
                  <div className="w-full py-5 sm:py-7 rounded-xl border-2 border-dashed border-[#698765]/35 text-center text-xs sm:text-base font-display font-bold text-[#9cb098]">
                    Pianta qui!
                  </div>
                ) : (
                  <AnimatePresence>
                    {gameState.player.plants.map((plant) => {
                      const isValid = isPlantValidTarget(plant.id, 'player');
                      return (
                        <PlantSlot
                          key={plant.id}
                          plant={plant}
                          pianoActive={pianoActive}
                          marioDastiActive={gameState.player.marioDastiActive}
                          dastiCount={playerDastiCount}
                          ownerHasPlacca={gameState.player.placche.length > 0}
                          isValidTarget={isValid}
                          dimmed={Boolean(gameState.pendingTargeting) && !isValid}
                          onSelectTarget={() => handlePlantSelectTarget(plant.id)}
                          onInspectPlant={inspectPlantStack}
                        />
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>

              {profile.equipped.tableItemId !== DEFAULT_COSMETICS.tableItemId && (
                <TableCompanion
                  itemId={profile.equipped.tableItemId}
                  label="La tua decorazione sul tavolo"
                />
              )}
            </div>

            {/* MANO A VENTAGLIO DINAMICA */}
            <div>
              <div className="flex items-end justify-start sm:justify-center gap-2 sm:gap-3 overflow-x-auto snap-x snap-mandatory sm:snap-none pb-2 pt-2 sm:pt-3 px-1.5 sm:px-2 botanical-scroll min-h-[180px] sm:min-h-[246px]">
                <AnimatePresence initial>
                  {visiblePlayerHand.map((card, idx) => {
                    const check = evaluateCardPlayability(card, gameState, 'player');
                    const centerOffset = idx - (visiblePlayerHand.length - 1) / 2;
                    const fanRotate =
                      screen === 'PLAYING' && !isNarrowMobile ? centerOffset * 1.45 : 0;
                    const fanArcY =
                      screen === 'PLAYING' && !isNarrowMobile
                        ? Math.abs(centerOffset) * Math.abs(centerOffset) * 1.15
                        : 0;

                    return (
                      <motion.div
                        key={card.uid}
                        layout
                        initial={{
                          opacity: 0,
                          y: -120,
                          scale: 0.7,
                          rotate: idx % 2 === 0 ? -5 : 5,
                        }}
                        animate={{
                          opacity: 1,
                          y: fanArcY,
                          scale: 1,
                          rotate: fanRotate,
                        }}
                        exit={{ opacity: 0, y: -48, scale: 0.78 }}
                        transition={{
                          type: 'spring',
                          stiffness: 290,
                          damping: 23,
                          mass: 0.92,
                        }}
                        className="shrink-0 snap-center hover:z-20"
                      >
                        <GameCard
                          cardId={card.cardId}
                          variant="hand"
                          playable={
                            screen === 'PLAYING' ? (mustDiscard ? true : check.playable) : true
                          }
                          discardMode={mustDiscard}
                          disabledReason={check.reason}
                          onClick={() => handleCardInHandClick(card)}
                          onInspect={() => setInspectCards([card.cardId])}
                        />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            {/* BARRA INFERIORE TURNO E AZIONE IMMEDIATA */}
            <div className="sticky bottom-1.5 sm:bottom-2 z-20 flex flex-wrap items-center justify-between gap-2 sm:gap-4 px-3 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-[#131e15]/95 border-2 border-[#b8893f]/55 backdrop-blur-md shadow-[0_12px_30px_rgba(0,0,0,0.65)]">
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 min-w-0">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={simpleStepHint}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.16 }}
                    className="font-display text-sm sm:text-lg font-bold text-[#ffe699] tracking-wide leading-tight"
                  >
                    {simpleStepHint}
                  </motion.span>
                </AnimatePresence>

                {screen === 'PLAYING' &&
                  isPlayerTurn &&
                  gameState.phase === 'ACTION' &&
                  !gameState.pendingTargeting &&
                  !mustDiscard && (
                    <div className="flex items-center gap-1.5" aria-label="Mosse rimaste">
                      {Array.from(
                        { length: Math.max(2, gameState.actionsRemaining) },
                        (_, idx) => idx + 1
                      ).map((step) => {
                        const active = gameState.actionsRemaining >= step;
                        const isBonus = step > 2;
                        return (
                          <motion.span
                            key={step}
                            animate={{ scale: active ? 1 : 0.78 }}
                            className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border-2 transition-colors ${
                              active
                                ? isBonus
                                  ? 'bg-[#6ef2b4] border-[#d6ffeb] shadow-[0_0_10px_rgba(110,242,180,0.85)]'
                                  : 'bg-[#ffd257] border-[#fff0b8] shadow-[0_0_8px_rgba(255,210,87,0.7)]'
                                : 'bg-transparent border-[#6e7e67]'
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}

                {gameState.pendingTargeting?.type === 'TRAPANO_TARGET' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {gameState.pendingTargeting.canBreakCartongesso && (
                      <button
                        type="button"
                        onClick={() => handleStructureSelectTarget('cartongesso')}
                        className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] text-xs font-display font-bold hover:bg-[#94382d] cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Fora Cartongesso
                      </button>
                    )}
                    {gameState.pendingTargeting.canBreakEdificio && (
                      <button
                        type="button"
                        onClick={() => handleStructureSelectTarget('edificio')}
                        className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] text-xs font-display font-bold hover:bg-[#94382d] cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Fora Edificio
                      </button>
                    )}
                    {gameState.pendingTargeting.canBreakPlacca && (
                      <button
                        type="button"
                        onClick={() => handleStructureSelectTarget('placca')}
                        className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] text-xs font-display font-bold hover:bg-[#94382d] cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Fora Placca
                      </button>
                    )}
                    {gameState.pendingTargeting.canBreakPlug && (
                      <button
                        type="button"
                        onClick={() => handleStructureSelectTarget('plug')}
                        className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] text-xs font-display font-bold hover:bg-[#94382d] cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Fora Plug
                      </button>
                    )}
                    {gameState.pendingTargeting.canBreakPedana && (
                      <button
                        type="button"
                        onClick={() => handleStructureSelectTarget('pedana')}
                        className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] text-xs font-display font-bold hover:bg-[#94382d] cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Fora Pedana
                      </button>
                    )}
                    {gameState.pendingTargeting.canBreakGalleria && (
                      <button
                        type="button"
                        onClick={() => handleStructureSelectTarget('galleria')}
                        className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl bg-[#7a2e25] border border-[#f5a598] text-[#fff0eb] text-xs font-display font-bold hover:bg-[#94382d] cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Fora Galleria
                      </button>
                    )}
                  </div>
                )}

                {gameState.pendingTargeting && (
                  <button
                    type="button"
                    onClick={handleCancelTargeting}
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl bg-[#52241d] text-[#fdebe8] text-xs font-display font-bold hover:bg-[#6e3026] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Annulla
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                {profile.isAdmin && screen === 'PLAYING' && gameState.status === 'PLAYING' && (
                  <motion.button
                    type="button"
                    onClick={handleAdminTrollClick}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    className="min-h-[44px] sm:min-h-[46px] inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#7c12a8] via-[#b81d6c] to-[#d9791a] border-2 border-[#ffe270] text-[#fff8dc] font-display font-extrabold text-sm sm:text-base shadow-[0_0_22px_rgba(215,82,255,0.55)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                    title="Scatena Mario Archive su entrambi i giocatori"
                  >
                    <Zap className="w-4 h-4 text-[#ffe270] fill-current" />
                    Troll
                  </motion.button>
                )}
                {isPlayerTurn && gameState.phase === 'DRAW' ? (
                  <motion.button
                    type="button"
                    onClick={handleDrawClick}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    className="min-h-[44px] sm:min-h-[46px] px-4 sm:px-7 py-2 sm:py-2.5 rounded-xl bg-[#d99b26] text-[#1c1309] font-display font-bold text-sm sm:text-base hover:bg-[#ebb142] shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Pesca Carta
                  </motion.button>
                ) : (
                  <motion.button
                    type="button"
                    disabled={!isPlayerTurn || mustDiscard || Boolean(gameState.pendingTargeting)}
                    onClick={handleEndTurnClick}
                    whileTap={
                      isPlayerTurn && !mustDiscard && !gameState.pendingTargeting
                        ? { scale: 0.96 }
                        : undefined
                    }
                    className={`min-h-[44px] sm:min-h-[46px] px-4 sm:px-7 py-2 sm:py-2.5 rounded-xl font-display font-bold text-sm sm:text-base shadow-lg transition-colors whitespace-nowrap shrink-0 ${
                      isPlayerTurn && !mustDiscard && !gameState.pendingTargeting
                        ? gameState.actionsRemaining === 0
                          ? 'bg-[#d99b26] text-[#1c1309] hover:bg-[#ebb142] cursor-pointer ring-2 ring-[#ffe49e]/60'
                          : 'bg-[#2e633d] text-[#faf5e6] border border-[#8cd173] hover:bg-[#3a7a4c] cursor-pointer'
                        : 'bg-[#251f19] text-[#8f826f] border border-[#4a3e2e] cursor-not-allowed'
                    }`}
                  >
                    Termina Turno
                  </motion.button>
                )}
              </div>
            </div>
          </section>
        </motion.main>
      </LayoutGroup>

      {/* EFFETTO VISIVO QUANDO VIENE GIOCATA UNA CARTA */}
      <CardPlayFX fx={playFx} />

      {/* GRANDE ANIMAZIONE DI RITROVAMENTO PER CARTE RARE E TOKEN DEL DASTI */}
      <TeoremaDrawOverlay
        cardId={rareCardReveal}
        onClose={() => setRareCardReveal(null)}
      />

      {sharedModals}

      {gameState.pendingChoice && (
        <ChoiceActionModal
          choice={gameState.pendingChoice}
          gameState={gameState}
          onCancel={handleCancelTargeting}
          onSchiumaDraw={(uid) => {
            soundFX.play('foam');
            triggerPlayFx('schiuma');
            if (matchMode === 'MULTIPLAYER') {
              mp.sendMatchAction({ type: 'mp:schiuma_draw', handCardUid: uid });
            } else {
              setSoloState((prev) => resolveSchiumaDraw(prev, 'player', uid));
            }
          }}
          onSchiumaTargetMode={(uid) => {
            if (matchMode === 'MULTIPLAYER') {
              mp.sendMatchAction({ type: 'mp:schiuma_target_mode', handCardUid: uid });
              return;
            }
            const { validSproutPlantIds } = getSchiumaTargets(gameState, 'player');
            setSoloState((prev) => ({
              ...prev,
              pendingChoice: null,
              pendingTargeting: {
                type: 'SCHIUMA_TARGET',
                handCardUid: uid,
                validSproutPlantIds,
              },
            }));
          }}
          onMarioPickDiscard={(marioUid, discardCard) => {
            if (matchMode === 'MULTIPLAYER') {
              if (discardCard.cardId === 'bulbo') {
                soundFX.play('plant');
                triggerPlayFx('mario');
              }
              mp.sendMatchAction({
                type: 'mp:mario_pick_discard',
                handCardUid: marioUid,
                discardCardUid: discardCard.uid,
              });
              return;
            }
            if (discardCard.cardId === 'bulbo') {
              soundFX.play('plant');
              triggerPlayFx('mario');
              setSoloState((prev) =>
                resolvePlayMarioWithDiscard(prev, 'player', marioUid, discardCard.uid)
              );
              return;
            }
            const validOwnPlantIds = gameState.player.plants
              .filter((p) => !p.sproutCard)
              .map((p) => p.id);
            if (validOwnPlantIds.length === 1) {
              soundFX.play('sprout');
              triggerPlayFx('mario');
              setSoloState((prev) =>
                resolvePlayMarioWithDiscard(
                  prev,
                  'player',
                  marioUid,
                  discardCard.uid,
                  validOwnPlantIds[0]
                )
              );
            } else if (validOwnPlantIds.length > 1) {
              setSoloState((prev) => ({
                ...prev,
                pendingChoice: {
                  type: 'MARIO_SPROUT_TARGET',
                  handCardUid: marioUid,
                  chosenDiscardCardUid: discardCard.uid,
                  validOwnPlantIds,
                },
              }));
            } else {
              triggerPlayFx('mario');
              setSoloState((prev) => resolvePlayMarioSimple(prev, 'player', marioUid));
            }
          }}
          onMarioPickBulbTarget={(marioUid, discardCardUid, plantId) => {
            soundFX.play('sprout');
            triggerPlayFx('mario');
            if (matchMode === 'MULTIPLAYER') {
              mp.sendMatchAction({
                type: 'mp:mario_pick_bulb',
                handCardUid: marioUid,
                discardCardUid,
                plantId,
              });
            } else {
              setSoloState((prev) =>
                resolvePlayMarioWithDiscard(prev, 'player', marioUid, discardCardUid, plantId)
              );
            }
          }}
          onBilanciaEqualize={(uid) => {
            soundFX.play('draw');
            triggerPlayFx('bilancia');
            if (matchMode === 'MULTIPLAYER') {
              mp.sendMatchAction({ type: 'mp:bilancia_equalize', handCardUid: uid });
            } else {
              setSoloState((prev) => resolveBilanciaEqualize(prev, 'player', uid));
            }
          }}
          onBilanciaSwapMode={(uid) => {
            if (matchMode === 'MULTIPLAYER') {
              mp.sendMatchAction({ type: 'mp:bilancia_swap_mode', handCardUid: uid });
              return;
            }
            const { validOwnPlantIds, validEnemyPlantIds } = getBilanciaSwapTargets(
              gameState,
              'player'
            );
            setSoloState((prev) => ({
              ...prev,
              pendingChoice: null,
              pendingTargeting: {
                type: 'BILANCIA_SWAP_OWN',
                handCardUid: uid,
                validOwnPlantIds,
                validEnemyPlantIds,
              },
            }));
          }}
          onCadeiDastiSelectPlant={(uid, plantId) => {
            soundFX.play('action');
            triggerPlayFx('cadei_dasti');
            if (matchMode === 'MULTIPLAYER') {
              mp.sendMatchAction({
                type: 'mp:cadei_dasti_plant',
                handCardUid: uid,
                plantId,
              });
            } else {
              setSoloState((prev) => resolvePlayCadeiEDasti(prev, 'player', uid, plantId));
            }
          }}
        />
      )}

      <AnimeTrollOverlay
        visible={Boolean(trollOverlayState)}
        initiatorName={trollOverlayState?.initiatorName ?? 'Admin'}
        initiatorIsSelf={Boolean(trollOverlayState?.initiatorIsSelf)}
        onComplete={() => setTrollOverlayState(null)}
      />

      <GalassiaVictoryOverlay
        visible={Boolean(galassiaOverlayState)}
        winnerName={galassiaOverlayState?.winnerName ?? 'Admin'}
        winnerIsSelf={Boolean(galassiaOverlayState?.winnerIsSelf)}
        onComplete={() => setGalassiaOverlayState(null)}
      />

      {gameState.status === 'GAME_OVER' && gameState.winner && !galassiaOverlayState && (
        <VictoryModal
          winner={gameState.winner}
          winReason={gameState.winReason || ''}
          playerScore={playerScore}
          aiScore={opponentScore}
          turnNumber={gameState.turnNumber}
          opponentName={opponentLabel}
          coinReward={lastReward}
          isAdmin={profile.isAdmin}
          actionLabel={matchMode === 'MULTIPLAYER' ? 'Torna ai Giocatori' : 'Nuova Partita'}
          onNewGame={handleLeaveOrRestart}
          onReturnMenu={handleExitToMenu}
          onOpenShop={() => {
            if (matchMode === 'MULTIPLAYER') {
              mp.leaveMatch();
              setMatchMode('SOLO');
            }
            setScreen('START');
            setShowShop(true);
          }}
        />
      )}
    </div>
  );
}

export default App;
