import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Layers,
  Library,
  LogOut,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CARD_DEFINITIONS,
  INITIAL_HAND_SIZE,
  MAX_HAND_SIZE,
  TARGET_SYNERGY_POINTS,
} from './data/cards';
import {
  calculateMatchCoinsReward,
  DEFAULT_COSMETICS,
  getActionCoinReward,
  getNameColorHex,
  type ActionCoinVariant,
  type MatchCoinRewardBreakdown,
} from './data/shop';
import { CardArtwork } from './components/CardArtwork';
import { CardPlayFX, type PlayFxPayload } from './components/CardPlayFX';
import { CardBack, GameCard } from './components/GameCard';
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
import { CoinIcon, ProfileAvatar, TableCompanion } from './components/ProfileCosmetics';
import { ProfileModal } from './components/ProfileModal';
import { ShopModal } from './components/ShopModal';
import { StartScene } from './components/StartScene';
import { useMultiplayer } from './hooks/useMultiplayer';
import { usePlayerProfile } from './hooks/usePlayerProfile';
import { CardId, CardInstance, GameState, PlantStack } from './types/game';
import {
  applyTargetPlantForActor,
  calculateScore,
  chooseAiDiscardUid,
  createInitialGameState,
  discardCardFromHand,
  endTurn,
  evaluateCardPlayability,
  executeSingleAiAction,
  getSchiumaTargets,
  initiatePlayerCardPlay,
  performDrawPhase,
  resolveBilanciaEqualize,
  resolvePlayCadeiEDasti,
  resolvePlayMarioSimple,
  resolvePlayMarioWithDiscard,
  resolveSchiumaDraw,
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
  const [showProfile, setShowProfile] = useState(false);
  const [muted, setMuted] = useState(false);
  const [playFx, setPlayFx] = useState<PlayFxPayload | null>(null);
  const [lastReward, setLastReward] = useState<MatchCoinRewardBreakdown | null>(null);
  const [playerDelta, setPlayerDelta] = useState<number | null>(null);
  const [opponentDelta, setOpponentDelta] = useState<number | null>(null);
  const [actionCoinToast, setActionCoinToast] = useState<{ id: number; amount: number } | null>(
    null
  );
  const fxTimerRef = React.useRef<number | null>(null);
  const playerDeltaTimerRef = React.useRef<number | null>(null);
  const opponentDeltaTimerRef = React.useRef<number | null>(null);
  const actionCoinTimerRef = React.useRef<number | null>(null);
  const prevPlayerScoreRef = React.useRef<number>(0);
  const prevOpponentScoreRef = React.useRef<number>(0);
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

  const profile = usePlayerProfile();

  const triggerPlayFx = React.useCallback((cardId: CardId) => {
    if (fxTimerRef.current) {
      window.clearTimeout(fxTimerRef.current);
    }
    setPlayFx({ id: Date.now() + Math.random(), cardId });
    fxTimerRef.current = window.setTimeout(() => {
      setPlayFx(null);
    }, 660);
  }, []);

  useEffect(() => {
    return () => {
      if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
      if (playerDeltaTimerRef.current) window.clearTimeout(playerDeltaTimerRef.current);
      if (opponentDeltaTimerRef.current) window.clearTimeout(opponentDeltaTimerRef.current);
      if (actionCoinTimerRef.current) window.clearTimeout(actionCoinTimerRef.current);
    };
  }, []);

  const mp = useMultiplayer(profile.equipped, profile.bio, () => {
    // Avvio automatico con animazione quando una sfida viene accettata
    setShowMultiplayer(false);
    setShowShop(false);
    setShowProfile(false);
    setShowRules(false);
    setShowGallery(false);
    setInspectCards(null);
    setLastReward(null);
    setMatchMode('MULTIPLAYER');
    setDealtCount(0);
    setScreen('DEALING');
    soundFX.play('turn');
  });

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
      const lilyCount = gameState.player.plants.filter((p) => Boolean(p.lilyCard)).length;
      const reward = calculateMatchCoinsReward(gameState.winner, playerScore.total, lilyCount);
      recordMatchOutcome(gameState.winner === 'player', reward.total);
      setLastReward(reward);
      soundFX.play('victory');
      window.setTimeout(() => soundFX.play('coin'), 380);
    }
  }, [
    gameState.status,
    gameState.winner,
    gameState.player.plants,
    screen,
    currentMatchKey,
    playerScore.total,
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
        if (topCard.cardId === 'giglio') soundFX.play('bloom');
        else if (topCard.cardId === 'schiuma') soundFX.play('foam');
        else if (topCard.cardId === 'membrana' || topCard.cardId === 'placca')
          soundFX.play('shield');
        else soundFX.play('action');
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
              if (playedCard.cardId === 'giglio') soundFX.play('bloom');
              else if (playedCard.cardId === 'germoglio') soundFX.play('sprout');
              else if (playedCard.cardId === 'bulbo') soundFX.play('plant');
              else if (
                playedCard.cardId === 'membrana' ||
                playedCard.cardId === 'placca' ||
                playedCard.cardId === 'radice'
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
      }, 480);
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
    setLastReward(null);
    setActionCoinToast(null);
    setInspectCards(null);
    setShowShop(false);
    setShowProfile(false);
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
    setActionCoinToast(null);
    setInspectCards(null);
    setShowShop(false);
    setShowProfile(false);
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

    if (card.cardId === 'bulbo') soundFX.play('plant');
    else if (card.cardId === 'giglio') soundFX.play('bloom');
    else if (card.cardId === 'placca' || card.cardId === 'membrana') soundFX.play('shield');
    else if (card.cardId === 'schiuma') soundFX.play('foam');
    else soundFX.play('action');

    const immediateCards: CardId[] = [
      'bulbo',
      'piano_dastyano',
      'placca',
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
    } else if (pt.type === 'PLACE_MEMBRANA') {
      soundFX.play('shield');
      triggerPlayFx('membrana');
    } else if (pt.type === 'PLACE_SPROUT') {
      soundFX.play('sprout');
      triggerPlayFx('germoglio');
    } else if (pt.type === 'CADEI_PLACE_SPROUT') {
      soundFX.play('sprout');
      triggerPlayFx('cadei');
    } else if (pt.type === 'SCHIUMA_TARGET') {
      soundFX.play('foam');
      triggerPlayFx('schiuma');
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

  const inspectPlantStack = (plant: PlantStack) => {
    const ids: CardId[] = [];
    if (plant.lilyCard) ids.push('giglio');
    if (plant.sproutCard) ids.push('germoglio');
    ids.push('bulbo');
    if (plant.rootCard) ids.push('radice');
    if (plant.membraneCard) ids.push('membrana');
    setInspectCards(ids);
  };

  const isPlantValidTarget = (plantId: string, owner: 'player' | 'ai'): boolean => {
    const pt = gameState.pendingTargeting;
    if (!pt) return false;
    if (pt.type === 'PLACE_ROOT' || pt.type === 'PLACE_SPROUT' || pt.type === 'PLACE_LILY') {
      return owner === 'player' && pt.validPlantIds.includes(plantId);
    }
    if (pt.type === 'PLACE_MEMBRANA') {
      return pt.validPlantIds.includes(plantId);
    }
    if (pt.type === 'SCHIUMA_TARGET') {
      return (
        pt.validMembranePlantIds.includes(plantId) ||
        (owner === 'ai' && pt.validSproutPlantIds.includes(plantId))
      );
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
      showProfile ||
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
    showProfile,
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
    if (gameState.pendingTargeting) return 'Scegli una pianta!';
    if (mustDiscard) {
      const extra = gameState.player.hand.length - MAX_HAND_SIZE;
      return `Scarta ${extra} ${extra === 1 ? 'carta' : 'carte'}`;
    }
    if (gameState.currentTurn === 'ai') {
      return matchMode === 'MULTIPLAYER' ? `Turno di ${opponentLabel}` : 'Turno avversario';
    }
    if (gameState.phase === 'DRAW') return 'Tocca il mazzo';
    if (gameState.actionsRemaining === 0) return 'Fine turno!';
    if (
      gameState.player.plants.length === 0 &&
      gameState.player.hand.some((c) => c.cardId === 'bulbo')
    ) {
      return 'Pianta il Bulbo';
    }
    return 'Gioca una carta';
  })();

  // =========================================================================
  // SCHERMATA INIZIALE CON MARIO & DASTI ANIMATI IN 2D
  // =========================================================================
  if (screen === 'START') {
    return (
      <>
        <StartScene
          coins={profile.coins}
          playerName={mp.playerName}
          bio={profile.bio}
          equipped={profile.equipped}
          onlineCount={mp.otherPlayers.length}
          notice={mp.notice}
          onPlaySolo={startSoloDeal}
          onOpenMultiplayer={() => setShowMultiplayer(true)}
          onOpenShop={() => setShowShop(true)}
          onOpenProfile={() => setShowProfile(true)}
          onOpenRules={() => setShowRules(true)}
          onOpenGallery={() => setShowGallery(true)}
        />

        <ChallengeNotifications
          challenges={mp.incomingChallenges}
          onRespond={mp.respondChallenge}
        />

        {showShop && (
          <ShopModal
            coins={profile.coins}
            playerName={mp.playerName}
            bio={profile.bio}
            equipped={profile.equipped}
            isUnlocked={profile.isUnlocked}
            isEquipped={profile.isEquipped}
            onBuyAndEquip={profile.buyAndEquip}
            onEquip={profile.equipItem}
            onOpenProfile={() => {
              setShowShop(false);
              setShowProfile(true);
            }}
            onClose={() => setShowShop(false)}
          />
        )}

        {showProfile && (
          <ProfileModal
            playerName={mp.playerName}
            bio={profile.bio}
            coins={profile.coins}
            gamesPlayed={profile.gamesPlayed}
            wins={profile.wins}
            equipped={profile.equipped}
            isUnlocked={profile.isUnlocked}
            onRename={mp.renamePlayer}
            onSaveBio={profile.setBio}
            onEquip={profile.equipItem}
            onOpenShop={() => {
              setShowProfile(false);
              setShowShop(true);
            }}
            onClose={() => setShowProfile(false)}
          />
        )}

        {showMultiplayer && (
          <MultiplayerModal
            connected={mp.connected}
            playerName={mp.playerName}
            bio={profile.bio}
            equipped={profile.equipped}
            otherPlayers={mp.otherPlayers}
            sentChallenge={mp.sentChallenge}
            notice={mp.notice}
            onClearNotice={mp.clearNotice}
            onOpenProfile={() => {
              setShowMultiplayer(false);
              setShowProfile(true);
            }}
            onOpenShop={() => {
              setShowMultiplayer(false);
              setShowShop(true);
            }}
            onSendChallenge={mp.sendChallenge}
            onCancelChallenge={mp.cancelChallenge}
            onClose={() => setShowMultiplayer(false)}
          />
        )}

        {showRules && <RulesModal onClose={() => setShowRules(false)} />}
        {showGallery && (
          <DeckGalleryModal
            onSelectInspect={(id) => setInspectCards([id])}
            onClose={() => setShowGallery(false)}
          />
        )}
        {inspectCards && (
          <CardInspectModal cards={inspectCards} onClose={() => setInspectCards(null)} />
        )}
      </>
    );
  }

  // =========================================================================
  // TAVOLO DA GIOCO PULITO, DINAMICO E MINIMALE
  // =========================================================================
  return (
    <div className="relative min-h-screen flex flex-col bg-[radial-gradient(circle_at_50%_30%,#233627_0%,#162119_70%,#101812_100%)] text-[#f6efe0] selection:bg-[#d99b26]/30">
      <img
        src="/src/assets/images/botanical_table_backdrop_1796918927746.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-[0.11]"
      />
      {/* TOP BAR PULITA */}
      <header className="relative z-10 flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-8 py-3 bg-[#17120c]/80 border-b border-[#b8893f]/25 backdrop-blur-xs">
        <span className="font-display font-bold text-base sm:text-xl text-[#f7dca1] whitespace-nowrap shrink-0">
          Gioco dei Bulbi
        </span>

        <nav className="flex items-center gap-3.5 sm:gap-6 text-xs sm:text-sm text-[#e6d5b8]">
          <button
            type="button"
            onClick={() => setShowRules(true)}
            className="inline-flex items-center gap-1.5 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden md:inline">Regole</span>
          </button>
          <button
            type="button"
            onClick={() => setShowGallery(true)}
            className="inline-flex items-center gap-1.5 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Library className="w-4 h-4" />
            <span className="hidden md:inline">Carte</span>
          </button>
          {matchMode === 'SOLO' && (
            <>
              <button
                type="button"
                onClick={() => setShowMultiplayer(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">
                  Giocatori{mp.otherPlayers.length > 0 ? ` (${mp.otherPlayers.length})` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={startSoloDeal}
                className="inline-flex items-center gap-1.5 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Ricomincia</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={matchMode === 'MULTIPLAYER' ? handleLeaveOrRestart : handleExitToMenu}
            className="inline-flex items-center gap-1.5 hover:text-[#f7dca1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Esci</span>
          </button>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#241a10]/90 border border-[#b8893f]/45 text-[#ffe08a] shrink-0">
            <CoinIcon className="w-4 h-4 shrink-0" />
            <span className="font-mono-num text-xs sm:text-sm font-bold">{profile.coins}</span>
            <AnimatePresence>
              {actionCoinToast && (
                <motion.span
                  key={actionCoinToast.id}
                  initial={{ opacity: 0, y: 8, scale: 0.8 }}
                  animate={{ opacity: 1, y: 26, scale: 1.08 }}
                  exit={{ opacity: 0, y: 36, scale: 0.9 }}
                  transition={{ duration: 0.28 }}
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
            className="w-9 h-9 rounded-lg bg-[#281e14] border border-[#b8893f]/30 text-[#e8d5b0] flex items-center justify-center hover:bg-[#38291b] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {isPlayerTurn && gameState.phase === 'DRAW' ? (
            <motion.button
              type="button"
              onClick={handleDrawClick}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="px-5 py-2 rounded-lg bg-[#d99b26] text-[#1c1309] font-semibold text-sm hover:bg-[#ebb142] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pesca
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
              className={`px-5 py-2 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap shrink-0 ${
                isPlayerTurn && !mustDiscard && !gameState.pendingTargeting
                  ? gameState.actionsRemaining === 0
                    ? 'bg-[#d99b26] text-[#1c1309] hover:bg-[#ebb142] cursor-pointer'
                    : 'bg-[#2e5f3b] text-[#f5f0e1] border border-[#78a363] hover:bg-[#3a7549] cursor-pointer'
                  : 'bg-[#28211a] text-[#8f826f] border border-[#4a3e2e] cursor-not-allowed'
              }`}
            >
              Termina Turno
            </motion.button>
          )}
        </div>
      </header>

      {/* TAVOLO DA GIOCO */}
      <LayoutGroup>
        <main className="relative z-10 flex-1 max-w-[1260px] w-full mx-auto px-4 sm:px-8 py-4 flex flex-col justify-between gap-5">
          {/* 1. AVVERSARIO */}
          <section aria-label="Avversario" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 text-sm text-[#dce5d5]">
                {matchMode === 'MULTIPLAYER' && mp.activeMatch?.opponentProfile && (
                  <ProfileAvatar
                    avatarId={mp.activeMatch.opponentProfile.avatarId}
                    frameId={mp.activeMatch.opponentProfile.frameId}
                    size="sm"
                  />
                )}
                <div className="min-w-0">
                  <span
                    className="font-display font-bold text-base block truncate"
                    style={{
                      color:
                        matchMode === 'MULTIPLAYER' && mp.activeMatch?.opponentProfile
                          ? getNameColorHex(mp.activeMatch.opponentProfile.nameColorId)
                          : '#f5e7c8',
                    }}
                  >
                    {opponentLabel}
                  </span>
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
                        <CardBack compact />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <span className="text-xs text-[#9eb098] font-mono-num sm:hidden">
                  {visibleOpponentCardCount} carte
                </span>
                {gameState.ai.placche.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInspectCards(['placca'])}
                    className="inline-flex items-center gap-1 text-xs text-[#ebd08a] hover:underline"
                  >
                    <Award className="w-3.5 h-3.5" />
                    Placca
                  </button>
                )}
                {gameState.ai.characters.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#e6d5b5]">
                    <User className="w-3.5 h-3.5" />
                    {gameState.ai.characters
                      .map((c) => CARD_DEFINITIONS[c.cardId].name)
                      .join(', ')}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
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

            <div className="flex items-end justify-between gap-3 min-h-[112px] rounded-2xl bg-[#0d160f]/45 border border-[#7c9670]/15 p-3">
              <div className="flex-1 flex flex-wrap items-center gap-3">
                {gameState.ai.plants.length === 0 ? (
                  <div className="w-full py-7 rounded-xl border-2 border-dashed border-[#5c735a]/25 text-center text-sm font-display font-semibold text-[#7d9479]">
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
            className={`flex flex-col items-center gap-3.5 py-3.5 px-4 rounded-2xl border-y transition-colors duration-500 ${
              pianoActive
                ? 'border-[#e6b34d]/40 bg-[#433015]/25'
                : 'border-[#9c783f]/20'
            }`}
          >
            <div className="w-full flex flex-wrap items-center justify-center gap-6 sm:gap-12">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              >
                <CardBack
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
                    className="flex items-center gap-3.5 px-5 py-3 rounded-2xl bg-[#382714]/90 border border-[#e6b34d]/75 hover:border-[#ffd875] transition-colors text-left cursor-pointer"
                  >
                    <div className="w-18 h-14 rounded-lg overflow-hidden border border-[#d6aa4e] shrink-0">
                      <CardArtwork cardId="piano_dastyano" />
                    </div>
                    <div>
                      <div className="font-display font-bold text-sm sm:text-base text-[#fff1cb]">
                        Piano Dastyano
                      </div>
                      <div className="text-xs text-[#ebd9b5]">Bulbi ×2 · Schiuma vietata</div>
                    </div>
                  </motion.button>
                ) : (
                  <motion.div
                    key="piano-empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="px-7 py-5 rounded-2xl border-2 border-dashed border-[#7c9477]/30 text-center text-sm font-display font-semibold text-[#9cb098]"
                  >
                    <Sun className="w-5 h-5 mx-auto mb-1 opacity-70 text-[#d6aa4e]" />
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
                  className="rounded-[14px] bg-[#f4ebd6] p-[4px] border border-[#d6c29b] w-[106px] h-[132px] text-left cursor-pointer shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
                >
                  <div className="bg-[#faf4e6] w-full h-full rounded-[8px] overflow-hidden border border-[#7d5b2e]/55 flex flex-col">
                    <div className="flex-1 overflow-hidden">
                      <CardArtwork cardId={gameState.discardPile[0].cardId} />
                    </div>
                    <div className="px-2 py-1 bg-[#f4ead4] text-[#3a2614] text-xs font-display font-bold border-t border-[#d6c29b] flex items-center justify-between">
                      <span>Scarti</span>
                      <span className="font-mono-num">{gameState.discardPile.length}</span>
                    </div>
                  </div>
                </motion.button>
              ) : (
                <div className="w-[106px] h-[132px] rounded-[14px] border-2 border-dashed border-[#7c9477]/30 flex flex-col items-center justify-center text-sm font-display font-semibold text-[#8fa48b]">
                  <Layers className="w-5 h-5 mb-1 opacity-60" />
                  <span>Scarti</span>
                </div>
              )}
            </div>

            {/* Indicazione grande, bold e con pallini mosse */}
            <div className="flex items-center justify-center gap-3.5 min-h-[34px]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={simpleStepHint}
                  initial={{ opacity: 0, y: 6, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.94 }}
                  transition={{ duration: 0.16 }}
                  className="font-display text-lg sm:text-xl font-bold text-[#ffe699] tracking-wide"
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
                    {[1, 2].map((step) => {
                      const active = gameState.actionsRemaining >= step;
                      return (
                        <motion.span
                          key={step}
                          animate={{ scale: active ? 1 : 0.78 }}
                          className={`w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                            active
                              ? 'bg-[#ffd257] border-[#fff0b8] shadow-[0_0_8px_rgba(255,210,87,0.7)]'
                              : 'bg-transparent border-[#6e7e67]'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              {gameState.pendingTargeting && (
                <button
                  type="button"
                  onClick={handleCancelTargeting}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#7a2e25] text-[#fdebe8] text-xs font-display font-bold hover:bg-[#94382d] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Annulla
                </button>
              )}
            </div>
          </section>

          {/* 3. IL TUO GIARDINO & MANO */}
          <section aria-label="Il tuo Giardino e Mano" className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 text-sm text-[#dce5d5]">
                <ProfileAvatar
                  avatarId={profile.equipped.avatarId}
                  frameId={profile.equipped.frameId}
                  size="sm"
                />
                <h2
                  className="font-display font-bold text-base sm:text-lg"
                  style={{ color: getNameColorHex(profile.equipped.nameColorId) }}
                >
                  {mp.playerName || 'Il Tuo Giardino'}
                </h2>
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
                    className="inline-flex items-center gap-1 text-xs text-[#99e0a6] hover:underline"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Protetto
                  </button>
                )}
                {gameState.player.characters.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setInspectCards(gameState.player.characters.map((c) => c.cardId))
                    }
                    className="inline-flex items-center gap-1 text-xs text-[#f3d9a4] hover:underline"
                  >
                    <User className="w-3.5 h-3.5" />
                    {gameState.player.characters
                      .map((c) => CARD_DEFINITIONS[c.cardId].name)
                      .join(', ')}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3.5">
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
                  className="font-mono-num text-2xl sm:text-3xl font-bold text-[#ffe08a]"
                >
                  {playerScore.total} / {TARGET_SYNERGY_POINTS}
                </motion.span>
              </div>
            </div>

            <div className="flex items-end justify-between gap-3 min-h-[112px] rounded-2xl bg-[#0d160f]/45 border border-[#7c9670]/20 p-3">
              <div className="flex-1 flex flex-wrap items-center gap-3">
                {gameState.player.plants.length === 0 ? (
                  <div className="w-full py-7 rounded-xl border-2 border-dashed border-[#698765]/35 text-center text-sm sm:text-base font-display font-bold text-[#9cb098]">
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
            <div className="pt-1">
              <div className="flex items-end justify-start sm:justify-center gap-2.5 sm:gap-3 overflow-x-auto pb-3 pt-4 px-2 botanical-scroll min-h-[246px]">
                <AnimatePresence initial>
                  {visiblePlayerHand.map((card, idx) => {
                    const check = evaluateCardPlayability(card, gameState, 'player');
                    const centerOffset = idx - (visiblePlayerHand.length - 1) / 2;
                    const fanRotate = screen === 'PLAYING' ? centerOffset * 1.45 : 0;
                    const fanArcY =
                      screen === 'PLAYING' ? Math.abs(centerOffset) * Math.abs(centerOffset) * 1.15 : 0;

                    return (
                      <motion.div
                        key={card.uid}
                        layout
                        initial={{
                          opacity: 0,
                          y: -110,
                          scale: 0.72,
                          rotate: idx % 2 === 0 ? -4 : 4,
                        }}
                        animate={{
                          opacity: 1,
                          y: fanArcY,
                          scale: 1,
                          rotate: fanRotate,
                        }}
                        exit={{ opacity: 0, y: -40, scale: 0.8 }}
                        transition={{
                          type: 'spring',
                          stiffness: 360,
                          damping: 25,
                        }}
                        className="shrink-0 hover:z-20"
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
          </section>
        </main>
      </LayoutGroup>

      {/* EFFETTO VISIVO QUANDO VIENE GIOCATA UNA CARTA */}
      <CardPlayFX fx={playFx} />

      {/* NOTIFICHE SFIDA IN TEMPO REALE */}
      <ChallengeNotifications
        challenges={mp.incomingChallenges}
        onRespond={mp.respondChallenge}
      />

      {/* MODALI */}
      {showMultiplayer && (
        <MultiplayerModal
          connected={mp.connected}
          playerName={mp.playerName}
          bio={profile.bio}
          equipped={profile.equipped}
          otherPlayers={mp.otherPlayers}
          sentChallenge={mp.sentChallenge}
          notice={mp.notice}
          onClearNotice={mp.clearNotice}
          onOpenProfile={() => {
            setShowMultiplayer(false);
            setShowProfile(true);
          }}
          onOpenShop={() => {
            setShowMultiplayer(false);
            setShowShop(true);
          }}
          onSendChallenge={mp.sendChallenge}
          onCancelChallenge={mp.cancelChallenge}
          onClose={() => setShowMultiplayer(false)}
        />
      )}

      {showProfile && (
        <ProfileModal
          playerName={mp.playerName}
          bio={profile.bio}
          coins={profile.coins}
          gamesPlayed={profile.gamesPlayed}
          wins={profile.wins}
          equipped={profile.equipped}
          isUnlocked={profile.isUnlocked}
          onRename={mp.renamePlayer}
          onSaveBio={profile.setBio}
          onEquip={profile.equipItem}
          onOpenShop={() => {
            setShowProfile(false);
            setShowShop(true);
          }}
          onClose={() => setShowProfile(false)}
        />
      )}

      {showShop && (
        <ShopModal
          coins={profile.coins}
          playerName={mp.playerName}
          bio={profile.bio}
          equipped={profile.equipped}
          isUnlocked={profile.isUnlocked}
          isEquipped={profile.isEquipped}
          onBuyAndEquip={profile.buyAndEquip}
          onEquip={profile.equipItem}
          onOpenProfile={() => {
            setShowShop(false);
            setShowProfile(true);
          }}
          onClose={() => setShowShop(false)}
        />
      )}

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
            const { validSproutPlantIds, validMembranePlantIds } = getSchiumaTargets(
              gameState,
              'player'
            );
            setSoloState((prev) => ({
              ...prev,
              pendingChoice: null,
              pendingTargeting: {
                type: 'SCHIUMA_TARGET',
                handCardUid: uid,
                validSproutPlantIds,
                validMembranePlantIds,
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
              .filter((p) => !p.sproutCard && !p.membraneCard)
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
            const validOwnPlantIds = gameState.player.plants
              .filter((p) => !p.lilyCard)
              .map((p) => p.id);
            const enemyHasPlacca = gameState.ai.placche.length > 0;
            const validEnemyPlantIds = enemyHasPlacca
              ? []
              : gameState.ai.plants
                  .filter((p) => !p.lilyCard && !p.rootCard && !p.membraneCard)
                  .map((p) => p.id);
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

      {gameState.status === 'GAME_OVER' && gameState.winner && (
        <VictoryModal
          winner={gameState.winner}
          winReason={gameState.winReason || ''}
          playerScore={playerScore}
          aiScore={opponentScore}
          turnNumber={gameState.turnNumber}
          opponentName={opponentLabel}
          coinReward={lastReward}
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
