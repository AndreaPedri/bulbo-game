import {
  ACTIONS_PER_TURN,
  CARD_DEFINITIONS,
  createShuffledDeck,
  INITIAL_HAND_SIZE,
  MAX_HAND_SIZE,
  TARGET_SYNERGY_POINTS,
} from '../data/cards.ts';
import type {
  CardInstance,
  GameState,
  LogEntry,
  PlantStack,
  PlayerState,
  ScoreBreakdown,
  TurnOwner,
} from '../types/game.ts';

let uidCounter = 1;
const nextId = (prefix: string) => `${prefix}_${uidCounter++}_${Math.random().toString(36).slice(2, 5)}`;

export function createInitialGameState(): GameState {
  const deck = createShuffledDeck();
  const playerHand = deck.splice(0, INITIAL_HAND_SIZE);
  const aiHand = deck.splice(0, INITIAL_HAND_SIZE);

  return {
    status: 'PLAYING',
    turnNumber: 1,
    currentTurn: 'player',
    phase: 'DRAW',
    actionsRemaining: ACTIONS_PER_TURN,
    deck,
    discardPile: [],
    pianoDastyano: null,
    player: {
      id: 'player',
      name: 'Tu (Giardiniere)',
      hand: playerHand,
      plants: [],
      characters: [],
      placche: [],
      bonusPoints: 0,
      marioDastiActive: false,
    },
    ai: {
      id: 'ai',
      name: 'Avversario',
      hand: aiHand,
      plants: [],
      characters: [],
      placche: [],
      bonusPoints: 0,
      marioDastiActive: false,
    },
    pendingTargeting: null,
    pendingChoice: null,
    winner: null,
    winReason: null,
    logs: [
      {
        id: nextId('log'),
        turn: 1,
        actor: 'system',
        text: `Partita iniziata! Distribuite 5 carte a ciascun giocatore. Obiettivo: ${TARGET_SYNERGY_POINTS} Punti Sintonia.`,
      },
    ],
    lastEventBanner: 'Turno 1 · Pesca una carta dal mazzo per iniziare',
  };
}

export function calculateScore(
  player: PlayerState,
  pianoDastyanoActive: boolean
): ScoreBreakdown {
  let plantsPts = 0;
  let lilyCount = 0;

  for (const plant of player.plants) {
    let base = plant.lilyCard ? 5 : 1 + (plant.sproutCard ? 2 : 0);
    if (pianoDastyanoActive) {
      base += 1; // Il Bulbo raddoppia da 1 a 2 PT
    }
    if (plant.rootCard) {
      base += 1;
    }
    if (plant.lilyCard) {
      lilyCount += 1;
      if (player.marioDastiActive) {
        base *= 2;
      }
    }
    plantsPts += base;
  }

  const dastiCount = player.characters.filter((c) => c.cardId === 'dasti').length;
  const dastiBonusPts = lilyCount * 2 * dastiCount;
  const charactersPts = player.characters.length; // Mario, Dasti, Cadei = +1 PT ciascuno
  const objectsPts = player.placche.length * 2; // La Placca = +2 PT ciascuna
  const instantBonusPts = player.bonusPoints;

  return {
    plantsPts,
    dastiBonusPts,
    charactersPts,
    objectsPts,
    instantBonusPts,
    lilyCount,
    total: plantsPts + dastiBonusPts + charactersPts + objectsPts + instantBonusPts,
  };
}

export function isPlantProtectedFromEnemy(plant: PlantStack, owner: PlayerState): boolean {
  return owner.placche.length > 0 || Boolean(plant.rootCard) || Boolean(plant.membraneCard);
}

export function isCycleProtectedFromEnemy(plant: PlantStack, owner: PlayerState): boolean {
  return owner.placche.length > 0 || Boolean(plant.rootCard) || Boolean(plant.membraneCard);
}

export function addLog(
  logs: LogEntry[],
  turn: number,
  actor: 'player' | 'ai' | 'system',
  text: string
): LogEntry[] {
  return [{ id: nextId('log'), turn, actor, text }, ...logs].slice(0, 40);
}

export function checkVictoryCondition(state: GameState): GameState {
  if (state.status === 'GAME_OVER') return state;

  const pianoActive = Boolean(state.pianoDastyano);
  const playerScore = calculateScore(state.player, pianoActive);
  const aiScore = calculateScore(state.ai, pianoActive);

  if (playerScore.total >= TARGET_SYNERGY_POINTS || aiScore.total >= TARGET_SYNERGY_POINTS) {
    let winner: 'player' | 'ai' | 'draw' = 'draw';
    if (playerScore.total > aiScore.total) winner = 'player';
    else if (aiScore.total > playerScore.total) winner = 'ai';
    else if (state.currentTurn === 'player' && playerScore.total >= TARGET_SYNERGY_POINTS) winner = 'player';
    else if (state.currentTurn === 'ai' && aiScore.total >= TARGET_SYNERGY_POINTS) winner = 'ai';

    const reason =
      winner === 'player'
        ? `Hai raggiunto ${playerScore.total} Punti Sintonia superando la soglia di ${TARGET_SYNERGY_POINTS}!`
        : winner === 'ai'
        ? `Dasti Bot ha raggiunto ${aiScore.total} Punti Sintonia completando l’obiettivo!`
        : `Pareggio perfetto a quota ${playerScore.total} Punti Sintonia!`;

    return {
      ...state,
      status: 'GAME_OVER',
      pendingTargeting: null,
      pendingChoice: null,
      winner,
      winReason: reason,
      lastEventBanner: reason,
      logs: addLog(state.logs, state.turnNumber, 'system', reason),
    };
  }

  return state;
}

export function finalizeDeckExhaustion(state: GameState): GameState {
  if (state.status === 'GAME_OVER') return state;

  const pianoActive = Boolean(state.pianoDastyano);
  const pScore = calculateScore(state.player, pianoActive);
  const aScore = calculateScore(state.ai, pianoActive);

  let winner: 'player' | 'ai' | 'draw' = 'draw';
  if (pScore.total > aScore.total) winner = 'player';
  else if (aScore.total > pScore.total) winner = 'ai';
  else if (pScore.lilyCount > aScore.lilyCount) winner = 'player';
  else if (aScore.lilyCount > pScore.lilyCount) winner = 'ai';

  const reason =
    winner === 'player'
      ? `Mazzo esaurito! Vinci il conteggio finale con ${pScore.total} a ${aScore.total} Punti Sintonia.`
      : winner === 'ai'
      ? `Mazzo esaurito! Dasti Bot vince il conteggio finale (${aScore.total} a ${pScore.total}).`
      : `Mazzo esaurito! Parità assoluta a ${pScore.total} Punti Sintonia.`;

  return {
    ...state,
    status: 'GAME_OVER',
    pendingTargeting: null,
    pendingChoice: null,
    winner,
    winReason: reason,
    lastEventBanner: reason,
    logs: addLog(state.logs, state.turnNumber, 'system', reason),
  };
}

export function drawCardsForActor(
  state: GameState,
  actor: TurnOwner,
  count: number
): { nextState: GameState; drawnCount: number; deckRanOut: boolean } {
  let deck = [...state.deck];
  const player = { ...state.player, hand: [...state.player.hand] };
  const ai = { ...state.ai, hand: [...state.ai.hand] };
  const target = actor === 'player' ? player : ai;

  let drawnCount = 0;
  let deckRanOut = false;

  for (let i = 0; i < count; i++) {
    if (deck.length === 0) {
      deckRanOut = true;
      break;
    }
    const card = deck.shift()!;
    target.hand.push(card);
    drawnCount++;
  }

  let nextState: GameState = {
    ...state,
    deck,
    player,
    ai,
  };

  if (deckRanOut) {
    nextState = finalizeDeckExhaustion(nextState);
  }

  return { nextState, drawnCount, deckRanOut };
}

export interface CardPlayability {
  playable: boolean;
  reason?: string;
}

export function evaluateCardPlayability(
  card: CardInstance,
  state: GameState,
  actor: TurnOwner
): CardPlayability {
  if (state.status !== 'PLAYING') {
    return { playable: false, reason: 'Partita terminata' };
  }
  if (state.currentTurn !== actor || state.phase !== 'ACTION' || state.actionsRemaining <= 0) {
    return { playable: false, reason: 'Non puoi giocare carte ora' };
  }

  const self = actor === 'player' ? state.player : state.ai;
  const enemy = actor === 'player' ? state.ai : state.player;
  const pianoActive = Boolean(state.pianoDastyano);

  switch (card.cardId) {
    case 'bulbo':
      return { playable: true };

    case 'radice': {
      const valid = self.plants.some((p) => !p.rootCard);
      return valid
        ? { playable: true }
        : { playable: false, reason: 'Serve un tuo Bulbo senza Radice' };
    }

    case 'germoglio': {
      const valid = self.plants.some((p) => !p.sproutCard && !p.membraneCard);
      return valid
        ? { playable: true }
        : { playable: false, reason: 'Serve un Bulbo libero senza Membrana' };
    }

    case 'giglio': {
      const valid = self.plants.some((p) => p.sproutCard && !p.lilyCard && !p.membraneCard);
      return valid
        ? { playable: true }
        : { playable: false, reason: 'Serve un Germoglio libero senza Membrana' };
    }

    case 'schiuma': {
      if (pianoActive) {
        return { playable: false, reason: 'Vietata dal Piano Dastyano attivo' };
      }
      return { playable: true };
    }

    case 'membrana': {
      const anyValid =
        self.plants.some((p) => !p.membraneCard) || enemy.plants.some((p) => !p.membraneCard);
      return anyValid
        ? { playable: true }
        : { playable: false, reason: 'Serve almeno una pianta senza Membrana' };
    }

    case 'piano_dastyano':
    case 'mario':
    case 'dasti':
    case 'cadei':
    case 'cadei_dasti':
    case 'placca':
    case 'bilancia':
      return { playable: true };

    case 'mario_dasti': {
      const hasLily = self.plants.some((p) => Boolean(p.lilyCard));
      return hasLily
        ? { playable: true }
        : { playable: false, reason: 'Richiede almeno 1 Giglio fiorito in campo' };
    }
  }
}

export function removeCardFromHand(player: PlayerState, cardUid: string): {
  updatedPlayer: PlayerState;
  removedCard: CardInstance | null;
} {
  const idx = player.hand.findIndex((c) => c.uid === cardUid);
  if (idx === -1) return { updatedPlayer: player, removedCard: null };
  const hand = [...player.hand];
  const [removedCard] = hand.splice(idx, 1);
  return {
    updatedPlayer: { ...player, hand },
    removedCard,
  };
}

export function consumeActionAndAdvance(state: GameState): GameState {
  const checked = checkVictoryCondition(state);
  if (checked.status === 'GAME_OVER') return checked;

  const nextActions = checked.actionsRemaining - 1;
  const actorState = checked.currentTurn === 'player' ? checked.player : checked.ai;

  if (nextActions <= 0) {
    if (actorState.hand.length > MAX_HAND_SIZE) {
      return {
        ...checked,
        actionsRemaining: 0,
        phase: 'DISCARD',
        pendingTargeting: null,
        pendingChoice: null,
      };
    }
    return {
      ...checked,
      actionsRemaining: 0,
      phase: 'DISCARD',
      pendingTargeting: null,
      pendingChoice: null,
    };
  }

  return {
    ...checked,
    actionsRemaining: nextActions,
    pendingTargeting: null,
    pendingChoice: null,
  };
}

export function performDrawPhase(state: GameState): GameState {
  if (state.status !== 'PLAYING' || state.phase !== 'DRAW') return state;

  if (state.deck.length === 0) {
    return finalizeDeckExhaustion(state);
  }

  const actor = state.currentTurn;
  const { nextState, deckRanOut } = drawCardsForActor(state, actor, 1);
  if (deckRanOut || nextState.status === 'GAME_OVER') {
    return nextState;
  }

  const label = actor === 'player' ? 'Hai pescato 1 carta.' : 'Dasti Bot pesca 1 carta.';
  return {
    ...nextState,
    phase: 'ACTION',
    actionsRemaining: ACTIONS_PER_TURN,
    lastEventBanner: label,
    logs: addLog(nextState.logs, nextState.turnNumber, actor, label),
  };
}

export function endTurn(state: GameState): GameState {
  if (state.status !== 'PLAYING') return state;

  const actor = state.currentTurn;
  const actorState = actor === 'player' ? state.player : state.ai;
  if (actorState.hand.length > MAX_HAND_SIZE) {
    return {
      ...state,
      phase: 'DISCARD',
      lastEventBanner: `Devi scartare fino a ${MAX_HAND_SIZE} carte prima di passare il turno.`,
    };
  }

  const nextActor: TurnOwner = actor === 'player' ? 'ai' : 'player';
  const nextTurnNumber = nextActor === 'player' ? state.turnNumber + 1 : state.turnNumber;

  const msg =
    nextActor === 'ai'
      ? 'Turno dell’avversario...'
      : `Turno ${nextTurnNumber} · Tocca a te! Pesca 1 carta dal mazzo.`;

  return {
    ...state,
    currentTurn: nextActor,
    turnNumber: nextTurnNumber,
    phase: 'DRAW',
    actionsRemaining: ACTIONS_PER_TURN,
    pendingTargeting: null,
    pendingChoice: null,
    lastEventBanner: msg,
    logs: addLog(state.logs, nextTurnNumber, 'system', msg),
  };
}

export function discardCardFromHand(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const targetPlayer = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(targetPlayer, cardUid);
  if (!removedCard) return state;

  const def = CARD_DEFINITIONS[removedCard.cardId];
  const msg =
    actor === 'player'
      ? `Hai scartato ${def.name}.`
      : `Dasti Bot scarta ${def.name}.`;

  return {
    ...state,
    player: actor === 'player' ? updatedPlayer : state.player,
    ai: actor === 'ai' ? updatedPlayer : state.ai,
    discardPile: [removedCard, ...state.discardPile],
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  };
}

// ============================================================
// RISOLUZIONE CARTE (Umano & IA)
// ============================================================

export function getSchiumaTargets(state: GameState, actor: TurnOwner) {
  const enemy = actor === 'player' ? state.ai : state.player;
  const self = actor === 'player' ? state.player : state.ai;

  const validSproutPlantIds = enemy.plants
    .filter(
      (p) =>
        p.sproutCard &&
        !p.lilyCard &&
        !isCycleProtectedFromEnemy(p, enemy)
    )
    .map((p) => p.id);

  // La Schiuma può rimuovere una Membrana dal campo avversario (o dal proprio se congelata dall'avversario)
  const validMembranePlantIds = [
    ...enemy.plants.filter((p) => Boolean(p.membraneCard)).map((p) => p.id),
    ...self.plants.filter((p) => Boolean(p.membraneCard)).map((p) => p.id),
  ];

  return { validSproutPlantIds, validMembranePlantIds };
}

export function getCadeiTargets(state: GameState, actor: TurnOwner) {
  const self = actor === 'player' ? state.player : state.ai;
  const enemy = actor === 'player' ? state.ai : state.player;

  const validOwnPlantIds = self.plants
    .filter((p) => !p.sproutCard && !p.membraneCard)
    .map((p) => p.id);

  const validEnemyPlantIds = enemy.plants
    .filter(
      (p) =>
        p.sproutCard &&
        !p.lilyCard &&
        !isCycleProtectedFromEnemy(p, enemy)
    )
    .map((p) => p.id);

  return { validOwnPlantIds, validEnemyPlantIds };
}

export function getBilanciaSwapTargets(state: GameState, actor: TurnOwner) {
  const self = actor === 'player' ? state.player : state.ai;
  const enemy = actor === 'player' ? state.ai : state.player;

  const validOwnPlantIds = self.plants
    .filter((p) => !p.lilyCard)
    .map((p) => p.id);

  const validEnemyPlantIds = enemy.plants
    .filter((p) => !p.lilyCard && !isCycleProtectedFromEnemy(p, enemy))
    .map((p) => p.id);

  return { validOwnPlantIds, validEnemyPlantIds };
}

export function initiatePlayerCardPlay(state: GameState, cardUid: string): GameState {
  return initiateCardPlayForActor(state, 'player', cardUid);
}

export function initiateCardPlayForActor(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const self = actor === 'player' ? state.player : state.ai;
  const enemy = actor === 'player' ? state.ai : state.player;
  const card = self.hand.find((c) => c.uid === cardUid);
  if (!card) return state;

  const check = evaluateCardPlayability(card, state, actor);
  if (!check.playable) {
    return {
      ...state,
      lastEventBanner: check.reason || 'Carta non giocabile in questo momento.',
    };
  }

  switch (card.cardId) {
    case 'bulbo':
      return resolvePlayBulb(state, actor, cardUid);

    case 'radice': {
      const validPlantIds = self.plants.filter((p) => !p.rootCard).map((p) => p.id);
      return {
        ...state,
        pendingTargeting: { type: 'PLACE_ROOT', handCardUid: cardUid, validPlantIds },
        lastEventBanner: 'Seleziona un tuo Bulbo sotto cui radicare La Radice.',
      };
    }

    case 'germoglio': {
      const validPlantIds = self.plants
        .filter((p) => !p.sproutCard && !p.membraneCard)
        .map((p) => p.id);
      return {
        ...state,
        pendingTargeting: { type: 'PLACE_SPROUT', handCardUid: cardUid, validPlantIds },
        lastEventBanner: 'Seleziona un tuo Bulbo libero su cui far crescere Il Germoglio.',
      };
    }

    case 'giglio': {
      const validPlantIds = self.plants
        .filter((p) => p.sproutCard && !p.lilyCard && !p.membraneCard)
        .map((p) => p.id);
      return {
        ...state,
        pendingTargeting: { type: 'PLACE_LILY', handCardUid: cardUid, validPlantIds },
        lastEventBanner: 'Seleziona un tuo Germoglio pronto per far fiorire Il Giglio!',
      };
    }

    case 'membrana': {
      const validPlantIds = [
        ...self.plants.filter((p) => !p.membraneCard).map((p) => p.id),
        ...enemy.plants.filter((p) => !p.membraneCard).map((p) => p.id),
      ];
      return {
        ...state,
        pendingTargeting: { type: 'PLACE_MEMBRANA', handCardUid: cardUid, validPlantIds },
        lastEventBanner: 'Seleziona una pianta in campo da avvolgere con La Membrana.',
      };
    }

    case 'schiuma': {
      const { validSproutPlantIds, validMembranePlantIds } = getSchiumaTargets(state, actor);
      const canTargetField = validSproutPlantIds.length > 0 || validMembranePlantIds.length > 0;
      return {
        ...state,
        pendingChoice: {
          type: 'SCHIUMA_CHOICE',
          handCardUid: cardUid,
          canTargetField,
        },
      };
    }

    case 'piano_dastyano':
      return resolvePlayPianoDastyano(state, actor, cardUid);

    case 'mario': {
      const canPlaceSprout = self.plants.some((p) => !p.sproutCard && !p.membraneCard);
      const eligible = state.discardPile.filter(
        (c) => c.cardId === 'bulbo' || (c.cardId === 'germoglio' && canPlaceSprout)
      );
      if (eligible.length === 0) {
        return resolvePlayMarioSimple(state, actor, cardUid);
      }
      return {
        ...state,
        pendingChoice: {
          type: 'MARIO_DISCARD_PICK',
          handCardUid: cardUid,
          eligibleDiscardCards: eligible,
          canPlaceSprout,
        },
      };
    }

    case 'dasti':
      return resolvePlayDasti(state, actor, cardUid);

    case 'cadei': {
      const { validOwnPlantIds, validEnemyPlantIds } = getCadeiTargets(state, actor);
      if (validOwnPlantIds.length > 0 && validEnemyPlantIds.length > 0) {
        return {
          ...state,
          pendingTargeting: {
            type: 'CADEI_STEAL_SPROUT',
            handCardUid: cardUid,
            validEnemyPlantIds,
          },
          lastEventBanner: 'Cadei (Francy): seleziona un Germoglio avversario da rubare!',
        };
      }
      return resolvePlayCadeiNoSteal(state, actor, cardUid);
    }

    case 'cadei_dasti': {
      if (self.plants.length > 1) {
        return {
          ...state,
          pendingChoice: {
            type: 'CADEI_DASTI_GIVE_PLANT',
            handCardUid: cardUid,
          },
        };
      }
      const autoOwnId = self.plants[0]?.id ?? null;
      return resolvePlayCadeiEDasti(state, actor, cardUid, autoOwnId);
    }

    case 'mario_dasti':
      return resolvePlayMarioEDasti(state, actor, cardUid);

    case 'placca':
      return resolvePlayPlacca(state, actor, cardUid);

    case 'bilancia': {
      const { validOwnPlantIds, validEnemyPlantIds } = getBilanciaSwapTargets(state, actor);
      const canSwapGrowth = validOwnPlantIds.length > 0 && validEnemyPlantIds.length > 0;
      return {
        ...state,
        pendingChoice: {
          type: 'BILANCIA_CHOICE',
          handCardUid: cardUid,
          canSwapGrowth,
        },
      };
    }
  }
}

export function applyTargetPlantForActor(
  state: GameState,
  actor: TurnOwner,
  plantId: string
): GameState {
  const pt = state.pendingTargeting;
  if (!pt) return state;

  const self = actor === 'player' ? state.player : state.ai;

  switch (pt.type) {
    case 'PLACE_ROOT':
      if (!pt.validPlantIds.includes(plantId)) return state;
      return resolvePlayRoot(state, actor, pt.handCardUid, plantId);

    case 'PLACE_SPROUT':
      if (!pt.validPlantIds.includes(plantId)) return state;
      return resolvePlaySprout(state, actor, pt.handCardUid, plantId);

    case 'PLACE_LILY':
      if (!pt.validPlantIds.includes(plantId)) return state;
      return resolvePlayLily(state, actor, pt.handCardUid, plantId);

    case 'PLACE_MEMBRANA':
      if (!pt.validPlantIds.includes(plantId)) return state;
      return resolvePlayMembrana(state, actor, pt.handCardUid, plantId);

    case 'SCHIUMA_TARGET':
      if (!pt.validSproutPlantIds.includes(plantId) && !pt.validMembranePlantIds.includes(plantId)) {
        return state;
      }
      return resolveSchiumaTarget(state, actor, pt.handCardUid, plantId);

    case 'CADEI_STEAL_SPROUT': {
      if (!pt.validEnemyPlantIds.includes(plantId)) return state;
      const validOwnPlantIds = self.plants
        .filter((p) => !p.sproutCard && !p.membraneCard)
        .map((p) => p.id);
      if (validOwnPlantIds.length === 1) {
        return resolvePlayCadeiSteal(state, actor, pt.handCardUid, plantId, validOwnPlantIds[0]);
      }
      return {
        ...state,
        pendingTargeting: {
          type: 'CADEI_PLACE_SPROUT',
          handCardUid: pt.handCardUid,
          stolenFromPlantId: plantId,
          validOwnPlantIds,
        },
        lastEventBanner: 'Tocca il tuo Bulbo dove spostare il Germoglio.',
      };
    }

    case 'CADEI_PLACE_SPROUT':
      if (!pt.validOwnPlantIds.includes(plantId)) return state;
      return resolvePlayCadeiSteal(state, actor, pt.handCardUid, pt.stolenFromPlantId, plantId);

    case 'BILANCIA_SWAP_OWN':
      if (!pt.validOwnPlantIds.includes(plantId)) return state;
      return {
        ...state,
        pendingTargeting: {
          type: 'BILANCIA_SWAP_ENEMY',
          handCardUid: pt.handCardUid,
          chosenOwnPlantId: plantId,
          validEnemyPlantIds: pt.validEnemyPlantIds,
        },
        lastEventBanner: 'Ora tocca la pianta avversaria da scambiare.',
      };

    case 'BILANCIA_SWAP_ENEMY':
      if (!pt.validEnemyPlantIds.includes(plantId)) return state;
      return resolveBilanciaSwapGrowth(state, actor, pt.handCardUid, pt.chosenOwnPlantId, plantId);
  }
}

export function resolvePlayBulb(state: GameState, actor: TurnOwner, cardUid: string): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const newPlant: PlantStack = {
    id: nextId('plant'),
    bulbCard: removedCard,
  };
  const nextActorState: PlayerState = {
    ...updatedPlayer,
    plants: [...updatedPlayer.plants, newPlant],
  };

  const msg =
    actor === 'player'
      ? 'Hai piantato Il Bulbo nel tuo giardino.'
      : 'Dasti Bot pianta Il Bulbo nel suo giardino.';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActorState : state.player,
    ai: actor === 'ai' ? nextActorState : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayRoot(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  plantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const plants = updatedPlayer.plants.map((p) =>
    p.id === plantId ? { ...p, rootCard: removedCard } : p
  );
  const nextActorState = { ...updatedPlayer, plants };
  const msg =
    actor === 'player'
      ? 'Hai ancorato La Radice sotto un tuo Bulbo (+1 PT e protezione).'
      : 'Dasti Bot gioca La Radice sotto un proprio Bulbo.';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActorState : state.player,
    ai: actor === 'ai' ? nextActorState : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlaySprout(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  plantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const plants = updatedPlayer.plants.map((p) =>
    p.id === plantId ? { ...p, sproutCard: removedCard } : p
  );
  const nextActorState = { ...updatedPlayer, plants };
  const msg =
    actor === 'player'
      ? 'Il Germoglio spunta sopra il tuo Bulbo (+2 PT).'
      : 'Dasti Bot fa crescere Il Germoglio su un suo Bulbo.';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActorState : state.player,
    ai: actor === 'ai' ? nextActorState : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayLily(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  plantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const plants = updatedPlayer.plants.map((p) =>
    p.id === plantId ? { ...p, lilyCard: removedCard } : p
  );
  const nextActorState = { ...updatedPlayer, plants };

  const afterPlant: GameState = {
    ...state,
    player: actor === 'player' ? nextActorState : state.player,
    ai: actor === 'ai' ? nextActorState : state.ai,
  };

  // Pesca 1 carta extra per la fioritura
  const { nextState: drawnState, deckRanOut } = drawCardsForActor(afterPlant, actor, 1);
  const msg =
    actor === 'player'
      ? 'Fioritura! Il Giglio si schiude (5 PT totali) e peschi 1 carta extra.'
      : 'Dasti Bot fa fiorire Il Giglio (5 PT totali) e pesca 1 carta extra!';

  const withLogs: GameState = {
    ...drawnState,
    lastEventBanner: msg,
    logs: addLog(drawnState.logs, drawnState.turnNumber, actor, msg),
  };

  if (deckRanOut || withLogs.status === 'GAME_OVER') {
    return checkVictoryCondition(withLogs);
  }
  return consumeActionAndAdvance(withLogs);
}

export function resolvePlayMembrana(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  plantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  let nextPlayer = actor === 'player' ? updatedPlayer : state.player;
  let nextAi = actor === 'ai' ? updatedPlayer : state.ai;
  let onEnemy = false;

  if (nextPlayer.plants.some((p) => p.id === plantId)) {
    nextPlayer = {
      ...nextPlayer,
      plants: nextPlayer.plants.map((p) =>
        p.id === plantId ? { ...p, membraneCard: removedCard } : p
      ),
    };
    onEnemy = actor === 'ai';
  } else {
    nextAi = {
      ...nextAi,
      plants: nextAi.plants.map((p) =>
        p.id === plantId ? { ...p, membraneCard: removedCard } : p
      ),
    };
    onEnemy = actor === 'player';
  }

  const msg =
    actor === 'player'
      ? onEnemy
        ? 'Hai applicato La Membrana su una pianta avversaria: la sua crescita è bloccata!'
        : 'Hai protetto una tua pianta con La Membrana.'
      : onEnemy
      ? 'L’avversario applica La Membrana su una tua pianta per bloccarne la crescita!'
      : 'L’avversario protegge una propria pianta con La Membrana.';

  return consumeActionAndAdvance({
    ...state,
    player: nextPlayer,
    ai: nextAi,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolveSchiumaDraw(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const preDraw: GameState = {
    ...state,
    player: actor === 'player' ? updatedPlayer : state.player,
    ai: actor === 'ai' ? updatedPlayer : state.ai,
    discardPile: [removedCard, ...state.discardPile],
  };

  const { nextState, drawnCount, deckRanOut } = drawCardsForActor(preDraw, actor, 2);
  const msg =
    actor === 'player'
      ? `Hai giocato La Schiuma su di te e pescato ${drawnCount} carte.`
      : `L’avversario gioca La Schiuma su di sé e pesca ${drawnCount} carte.`;

  const withLogs: GameState = {
    ...nextState,
    lastEventBanner: msg,
    logs: addLog(nextState.logs, nextState.turnNumber, actor, msg),
  };

  if (deckRanOut || withLogs.status === 'GAME_OVER') return withLogs;
  return consumeActionAndAdvance(withLogs);
}

export function resolveSchiumaTarget(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  plantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  let nextPlayer = actor === 'player' ? updatedPlayer : state.player;
  let nextAi = actor === 'ai' ? updatedPlayer : state.ai;
  let discard = [removedCard, ...state.discardPile];
  let effectDesc = '';

  const enemy = actor === 'player' ? nextAi : nextPlayer;
  const self = actor === 'player' ? nextPlayer : nextAi;

  const targetOnEnemy = enemy.plants.find((p) => p.id === plantId);
  const targetOnSelf = self.plants.find((p) => p.id === plantId);

  if (targetOnEnemy?.membraneCard) {
    discard = [targetOnEnemy.membraneCard, ...discard];
    const updatedEnemyPlants = enemy.plants.map((p) =>
      p.id === plantId ? { ...p, membraneCard: undefined } : p
    );
    if (actor === 'player') nextAi = { ...nextAi, plants: updatedEnemyPlants };
    else nextPlayer = { ...nextPlayer, plants: updatedEnemyPlants };
    effectDesc = 'dissolve una Membrana dal campo avversario';
  } else if (targetOnSelf?.membraneCard) {
    discard = [targetOnSelf.membraneCard, ...discard];
    const updatedSelfPlants = self.plants.map((p) =>
      p.id === plantId ? { ...p, membraneCard: undefined } : p
    );
    if (actor === 'player') nextPlayer = { ...nextPlayer, plants: updatedSelfPlants };
    else nextAi = { ...nextAi, plants: updatedSelfPlants };
    effectDesc = 'dissolve la Membrana dalla propria pianta';
  } else if (targetOnEnemy?.sproutCard && !targetOnEnemy.lilyCard) {
    discard = [targetOnEnemy.sproutCard, ...discard];
    const updatedEnemyPlants = enemy.plants.map((p) =>
      p.id === plantId ? { ...p, sproutCard: undefined } : p
    );
    if (actor === 'player') nextAi = { ...nextAi, plants: updatedEnemyPlants };
    else nextPlayer = { ...nextPlayer, plants: updatedEnemyPlants };
    effectDesc = 'rimuove e scarta un Germoglio avversario';
  }

  const msg =
    actor === 'player'
      ? `La Schiuma ${effectDesc}!`
      : `L’avversario gioca La Schiuma e ${effectDesc}!`;

  return consumeActionAndAdvance({
    ...state,
    player: nextPlayer,
    ai: nextAi,
    discardPile: discard,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayPianoDastyano(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const discard = state.pianoDastyano
    ? [state.pianoDastyano, ...state.discardPile]
    : state.discardPile;

  const msg =
    actor === 'player'
      ? 'Hai attivato Il Piano Dastyano! I Bulbi valgono ×2 e La Schiuma è vietata.'
      : 'L’avversario attiva Il Piano Dastyano! I Bulbi raddoppiano e La Schiuma è bloccata.';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? updatedPlayer : state.player,
    ai: actor === 'ai' ? updatedPlayer : state.ai,
    pianoDastyano: removedCard,
    discardPile: discard,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayMarioSimple(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    characters: [...updatedPlayer.characters, removedCard],
  };

  const msg =
    actor === 'player'
      ? 'Mario entra nel tuo giardino (+1 PT), ma non ci sono Bulbi o Germogli utilizzabili negli scarti.'
      : 'L’avversario gioca Mario (+1 PT).';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayMarioWithDiscard(
  state: GameState,
  actor: TurnOwner,
  marioCardUid: string,
  chosenDiscardUid: string,
  targetOwnPlantId?: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, marioCardUid);
  if (!removedCard) return state;

  const dIdx = state.discardPile.findIndex((c) => c.uid === chosenDiscardUid);
  if (dIdx === -1) return resolvePlayMarioSimple(state, actor, marioCardUid);

  const discard = [...state.discardPile];
  const [recoveredCard] = discard.splice(dIdx, 1);

  let plants = [...updatedPlayer.plants];
  let recoveredText = '';

  if (recoveredCard.cardId === 'bulbo') {
    plants.push({ id: nextId('plant'), bulbCard: recoveredCard });
    recoveredText = 'recupera Il Bulbo dagli scarti e lo pianta!';
  } else if (recoveredCard.cardId === 'germoglio' && targetOwnPlantId) {
    plants = plants.map((p) =>
      p.id === targetOwnPlantId ? { ...p, sproutCard: recoveredCard } : p
    );
    recoveredText = 'recupera Il Germoglio dagli scarti e lo innesta su un Bulbo!';
  }

  const nextActor: PlayerState = {
    ...updatedPlayer,
    plants,
    characters: [...updatedPlayer.characters, removedCard],
  };

  const msg =
    actor === 'player'
      ? `Mario entra in campo (+1 PT) e ${recoveredText}`
      : `L’avversario gioca Mario (+1 PT) e ${recoveredText}`;

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    discardPile: discard,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayDasti(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    characters: [...updatedPlayer.characters, removedCard],
  };

  const msg =
    actor === 'player'
      ? 'Dasti entra in giardino (+1 PT, e +2 PT bonus per ogni tuo Giglio fiorito)!'
      : 'L’avversario schiera Dasti (+1 PT e +2 PT bonus per ogni suo Giglio)!';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayCadeiNoSteal(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    characters: [...updatedPlayer.characters, removedCard],
  };

  const msg =
    actor === 'player'
      ? 'Cadei (Francy) entra in campo (+1 PT), ma non ci sono Germogli rubabili.'
      : 'L’avversario gioca Cadei (Francy) (+1 PT).';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayCadeiSteal(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  enemyPlantId: string,
  ownPlantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const enemyState = actor === 'player' ? state.ai : state.player;

  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const enemyPlant = enemyState.plants.find((p) => p.id === enemyPlantId);
  if (!enemyPlant || !enemyPlant.sproutCard) {
    return resolvePlayCadeiNoSteal(state, actor, cardUid);
  }

  const stolenSprout = enemyPlant.sproutCard;
  const nextEnemyPlants = enemyState.plants.map((p) =>
    p.id === enemyPlantId ? { ...p, sproutCard: undefined } : p
  );
  const nextOwnPlants = updatedPlayer.plants.map((p) =>
    p.id === ownPlantId ? { ...p, sproutCard: stolenSprout } : p
  );

  const nextActor: PlayerState = {
    ...updatedPlayer,
    plants: nextOwnPlants,
    characters: [...updatedPlayer.characters, removedCard],
  };
  const nextEnemy: PlayerState = {
    ...enemyState,
    plants: nextEnemyPlants,
  };

  const msg =
    actor === 'player'
      ? 'Cadei (Francy) entra (+1 PT) e ruba un Germoglio avversario spostandolo sul tuo Bulbo!'
      : 'L’avversario gioca Cadei (Francy) e ruba uno dei tuoi Germogli!';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : nextEnemy,
    ai: actor === 'ai' ? nextActor : nextEnemy,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayCadeiEDasti(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  playerChosenPlantId: string | null
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  let nextPlayer = actor === 'player'
    ? { ...updatedPlayer, bonusPoints: updatedPlayer.bonusPoints + 2 }
    : { ...state.player };
  let nextAi = actor === 'ai'
    ? { ...updatedPlayer, bonusPoints: updatedPlayer.bonusPoints + 2 }
    : { ...state.ai };

  // Ogni giocatore passa 1 propria pianta (se ne ha) all'avversario
  const pickLowestValuePlant = (plants: PlantStack[]) => {
    if (plants.length === 0) return undefined;
    return [...plants].sort((a, b) => {
      const scoreA = (a.lilyCard ? 5 : 1 + (a.sproutCard ? 2 : 0)) + (a.rootCard ? 1 : 0);
      const scoreB = (b.lilyCard ? 5 : 1 + (b.sproutCard ? 2 : 0)) + (b.rootCard ? 1 : 0);
      return scoreA - scoreB;
    })[0];
  };

  let pToGive: PlantStack | undefined;
  let aToGive: PlantStack | undefined;

  if (actor === 'player') {
    pToGive = playerChosenPlantId
      ? nextPlayer.plants.find((p) => p.id === playerChosenPlantId)
      : nextPlayer.plants[0];
    aToGive = pickLowestValuePlant(nextAi.plants);
  } else {
    aToGive = playerChosenPlantId
      ? nextAi.plants.find((p) => p.id === playerChosenPlantId)
      : pickLowestValuePlant(nextAi.plants);
    pToGive = pickLowestValuePlant(nextPlayer.plants);
  }

  const pPlantsRemaining = pToGive
    ? nextPlayer.plants.filter((p) => p.id !== pToGive!.id)
    : [...nextPlayer.plants];
  const aPlantsRemaining = aToGive
    ? nextAi.plants.filter((p) => p.id !== aToGive!.id)
    : [...nextAi.plants];

  if (aToGive) pPlantsRemaining.push(aToGive);
  if (pToGive) aPlantsRemaining.push(pToGive);

  nextPlayer = { ...nextPlayer, plants: pPlantsRemaining };
  nextAi = { ...nextAi, plants: aPlantsRemaining };

  const preDraw: GameState = {
    ...state,
    player: nextPlayer,
    ai: nextAi,
    discardPile: [removedCard, ...state.discardPile],
  };

  const { nextState, drawnCount, deckRanOut } = drawCardsForActor(preDraw, actor, 3);
  const msg =
    actor === 'player'
      ? `Cadei e Dasti! +2 PT, peschi ${drawnCount} carte e i giardini si scambiano una pianta.`
      : `L’avversario gioca Cadei e Dasti (+2 PT, pesca ${drawnCount} carte e scambia una pianta)!`;

  const withLogs: GameState = {
    ...nextState,
    lastEventBanner: msg,
    logs: addLog(nextState.logs, nextState.turnNumber, actor, msg),
  };

  if (deckRanOut || withLogs.status === 'GAME_OVER') return checkVictoryCondition(withLogs);
  return consumeActionAndAdvance(withLogs);
}

export function resolvePlayMarioEDasti(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    bonusPoints: updatedPlayer.bonusPoints + 3,
    marioDastiActive: true,
  };

  const msg =
    actor === 'player'
      ? 'Mario e Dasti! +3 PT e tutte le tue piante complete raddoppiano il loro valore!'
      : 'L’avversario gioca Mario e Dasti (+3 PT e piante complete raddoppiate)!';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    discardPile: [removedCard, ...state.discardPile],
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayPlacca(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    placche: [...updatedPlayer.placche, removedCard],
  };

  const msg =
    actor === 'player'
      ? 'La Placca «Sintonia e Terra» protegge il tuo giardino (+2 PT)!'
      : 'L’avversario posa La Placca a protezione del suo giardino (+2 PT).';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolveBilanciaEqualize(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  let nextState: GameState = {
    ...state,
    player: actor === 'player' ? updatedPlayer : state.player,
    ai: actor === 'ai' ? updatedPlayer : state.ai,
    discardPile: [removedCard, ...state.discardPile],
  };

  const pLen = nextState.player.hand.length;
  const aLen = nextState.ai.hand.length;

  let drawDesc = 'Le mani erano già in equilibrio.';
  if (pLen < aLen) {
    const diff = aLen - pLen;
    const res = drawCardsForActor(nextState, 'player', diff);
    nextState = res.nextState;
    drawDesc = `Peschi ${res.drawnCount} carte per pareggiare la mano avversaria.`;
    if (res.deckRanOut) return nextState;
  } else if (aLen < pLen) {
    const diff = pLen - aLen;
    const res = drawCardsForActor(nextState, 'ai', diff);
    nextState = res.nextState;
    drawDesc = `L’avversario pesca ${res.drawnCount} carte per pareggiare la tua mano.`;
    if (res.deckRanOut) return nextState;
  }

  const msg =
    actor === 'player'
      ? `La Bilancia riequilibra le mani: ${drawDesc}`
      : `L’avversario gioca La Bilancia: ${drawDesc}`;

  return consumeActionAndAdvance({
    ...nextState,
    lastEventBanner: msg,
    logs: addLog(nextState.logs, nextState.turnNumber, actor, msg),
  });
}

export function resolveBilanciaSwapGrowth(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  ownPlantId: string,
  enemyPlantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const enemyState = actor === 'player' ? state.ai : state.player;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const ownPlant = updatedPlayer.plants.find((p) => p.id === ownPlantId);
  const enemyPlant = enemyState.plants.find((p) => p.id === enemyPlantId);
  if (!ownPlant || !enemyPlant) {
    return resolveBilanciaEqualize(state, actor, cardUid);
  }

  const nextOwnPlants = [
    ...updatedPlayer.plants.filter((p) => p.id !== ownPlantId),
    enemyPlant,
  ];
  const nextEnemyPlants = [
    ...enemyState.plants.filter((p) => p.id !== enemyPlantId),
    ownPlant,
  ];

  const nextActor: PlayerState = { ...updatedPlayer, plants: nextOwnPlants };
  const nextEnemy: PlayerState = { ...enemyState, plants: nextEnemyPlants };

  const msg =
    actor === 'player'
      ? 'La Bilancia scambia una tua pianta in crescita con una dell’avversario!'
      : 'L’avversario usa La Bilancia per scambiare una pianta in crescita con la tua!';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : nextEnemy,
    ai: actor === 'ai' ? nextActor : nextEnemy,
    discardPile: [removedCard, ...state.discardPile],
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

// ============================================================
// MOTORE DECISIONALE IA (L’avversario)
// ============================================================

export function executeSingleAiAction(state: GameState): {
  nextState: GameState;
  played: boolean;
} {
  if (
    state.status !== 'PLAYING' ||
    state.currentTurn !== 'ai' ||
    state.phase !== 'ACTION' ||
    state.actionsRemaining <= 0
  ) {
    return { nextState: state, played: false };
  }

  const ai = state.ai;
  const player = state.player;
  const pianoActive = Boolean(state.pianoDastyano);
  const findInHand = (id: CardInstance['cardId']) => ai.hand.find((c) => c.cardId === id);

  // 1. Mario e Dasti se disponibile
  const marioDasti = findInHand('mario_dasti');
  if (marioDasti && evaluateCardPlayability(marioDasti, state, 'ai').playable) {
    return { nextState: resolvePlayMarioEDasti(state, 'ai', marioDasti.uid), played: true };
  }

  // 2. Giglio su un Germoglio pronto
  const giglio = findInHand('giglio');
  if (giglio) {
    const target = ai.plants.find((p) => p.sproutCard && !p.lilyCard && !p.membraneCard);
    if (target) {
      return { nextState: resolvePlayLily(state, 'ai', giglio.uid, target.id), played: true };
    }
  }

  // 3. Dasti se l'IA ha già almeno 1 Giglio o altri in mano
  const dasti = findInHand('dasti');
  if (dasti && (ai.plants.some((p) => p.lilyCard) || ai.hand.some((c) => c.cardId === 'giglio'))) {
    return { nextState: resolvePlayDasti(state, 'ai', dasti.uid), played: true };
  }

  // 4. Germoglio su un Bulbo libero
  const germoglio = findInHand('germoglio');
  if (germoglio) {
    const target = ai.plants.find((p) => !p.sproutCard && !p.membraneCard);
    if (target) {
      return { nextState: resolvePlaySprout(state, 'ai', germoglio.uid, target.id), played: true };
    }
  }

  // 5. Cadei (Francy) per rubare un Germoglio
  const cadei = findInHand('cadei');
  if (cadei) {
    const { validOwnPlantIds, validEnemyPlantIds } = getCadeiTargets(state, 'ai');
    if (validOwnPlantIds.length > 0 && validEnemyPlantIds.length > 0) {
      return {
        nextState: resolvePlayCadeiSteal(
          state,
          'ai',
          cadei.uid,
          validEnemyPlantIds[0],
          validOwnPlantIds[0]
        ),
        played: true,
      };
    }
  }

  // 6. Mario se può recuperare un Germoglio (con Bulbo libero) o un Bulbo dagli scarti
  const mario = findInHand('mario');
  if (mario) {
    const freeBulb = ai.plants.find((p) => !p.sproutCard && !p.membraneCard);
    const discardSprout = freeBulb
      ? state.discardPile.find((c) => c.cardId === 'germoglio')
      : undefined;
    const discardBulb = state.discardPile.find((c) => c.cardId === 'bulbo');
    if (discardSprout && freeBulb) {
      return {
        nextState: resolvePlayMarioWithDiscard(
          state,
          'ai',
          mario.uid,
          discardSprout.uid,
          freeBulb.id
        ),
        played: true,
      };
    }
    if (discardBulb) {
      return {
        nextState: resolvePlayMarioWithDiscard(state, 'ai', mario.uid, discardBulb.uid),
        played: true,
      };
    }
  }

  // 7. La Placca se non ancora protetta
  const placca = findInHand('placca');
  if (placca && ai.placche.length === 0) {
    return { nextState: resolvePlayPlacca(state, 'ai', placca.uid), played: true };
  }

  // 8. Il Bulbo (specialmente se meno di 4 piante o ha Germoglio/Radice)
  const bulbo = findInHand('bulbo');
  if (bulbo && ai.plants.length < 5) {
    return { nextState: resolvePlayBulb(state, 'ai', bulbo.uid), played: true };
  }

  // 9. La Schiuma (se Piano Dastyano non attivo)
  const schiuma = findInHand('schiuma');
  if (schiuma && !pianoActive) {
    const { validSproutPlantIds, validMembranePlantIds } = getSchiumaTargets(state, 'ai');
    // Sblocca una propria pianta congelata oppure distrugge un germoglio avversario
    const ownFrozen = ai.plants.find((p) => Boolean(p.membraneCard));
    if (ownFrozen) {
      return {
        nextState: resolveSchiumaTarget(state, 'ai', schiuma.uid, ownFrozen.id),
        played: true,
      };
    }
    if (validSproutPlantIds.length > 0) {
      return {
        nextState: resolveSchiumaTarget(state, 'ai', schiuma.uid, validSproutPlantIds[0]),
        played: true,
      };
    }
    if (validMembranePlantIds.length > 0) {
      return {
        nextState: resolveSchiumaTarget(state, 'ai', schiuma.uid, validMembranePlantIds[0]),
        played: true,
      };
    }
    if (ai.hand.length <= 4) {
      return { nextState: resolveSchiumaDraw(state, 'ai', schiuma.uid), played: true };
    }
  }

  // 10. La Membrana: congela un Germoglio avversario o protegge un proprio Giglio
  const membrana = findInHand('membrana');
  if (membrana) {
    const enemySprout = player.plants.find((p) => p.sproutCard && !p.lilyCard && !p.membraneCard);
    if (enemySprout) {
      return {
        nextState: resolvePlayMembrana(state, 'ai', membrana.uid, enemySprout.id),
        played: true,
      };
    }
    const ownLily = ai.plants.find((p) => p.lilyCard && !p.membraneCard);
    if (ownLily) {
      return {
        nextState: resolvePlayMembrana(state, 'ai', membrana.uid, ownLily.id),
        played: true,
      };
    }
  }

  // 11. Il Piano Dastyano se ha >= 2 Bulbi e non è già attivo
  const piano = findInHand('piano_dastyano');
  if (piano && !pianoActive && ai.plants.length >= 2) {
    return { nextState: resolvePlayPianoDastyano(state, 'ai', piano.uid), played: true };
  }

  // 12. La Radice su pianta scoperta (priorità a Giglio o Germoglio)
  const radice = findInHand('radice');
  if (radice) {
    const target =
      ai.plants.find((p) => p.lilyCard && !p.rootCard) ||
      ai.plants.find((p) => p.sproutCard && !p.rootCard) ||
      ai.plants.find((p) => !p.rootCard);
    if (target) {
      return { nextState: resolvePlayRoot(state, 'ai', radice.uid, target.id), played: true };
    }
  }

  // 13. La Bilancia
  const bilancia = findInHand('bilancia');
  if (bilancia) {
    const { validOwnPlantIds, validEnemyPlantIds } = getBilanciaSwapTargets(state, 'ai');
    const weakOwn = ai.plants.find((p) => !p.sproutCard && !p.lilyCard);
    const strongEnemy = player.plants.find(
      (p) => p.sproutCard && !p.lilyCard && !isCycleProtectedFromEnemy(p, player)
    );
    if (weakOwn && strongEnemy && validOwnPlantIds.includes(weakOwn.id) && validEnemyPlantIds.includes(strongEnemy.id)) {
      return {
        nextState: resolveBilanciaSwapGrowth(state, 'ai', bilancia.uid, weakOwn.id, strongEnemy.id),
        played: true,
      };
    }
    if (ai.hand.length < player.hand.length) {
      return { nextState: resolveBilanciaEqualize(state, 'ai', bilancia.uid), played: true };
    }
  }

  // 14. Cadei e Dasti se ha mano scarsa o pianta debole da scambiare
  const cadeiDasti = findInHand('cadei_dasti');
  if (cadeiDasti && (ai.hand.length <= 3 || (ai.plants.some((p) => !p.sproutCard) && player.plants.some((p) => p.lilyCard || p.sproutCard)))) {
    return {
      nextState: resolvePlayCadeiEDasti(state, 'ai', cadeiDasti.uid, null),
      played: true,
    };
  }

  // Fallback per personaggi base se ha azioni libere
  if (dasti) return { nextState: resolvePlayDasti(state, 'ai', dasti.uid), played: true };
  if (placca) return { nextState: resolvePlayPlacca(state, 'ai', placca.uid), played: true };
  if (bulbo) return { nextState: resolvePlayBulb(state, 'ai', bulbo.uid), played: true };

  return { nextState: state, played: false };
}

export function chooseAiDiscardUid(state: GameState): string | null {
  if (state.ai.hand.length <= MAX_HAND_SIZE) return null;

  const priority: Record<CardInstance['cardId'], number> = {
    giglio: 100,
    mario_dasti: 95,
    dasti: 90,
    germoglio: 85,
    bulbo: 80,
    placca: 75,
    cadei: 70,
    mario: 65,
    radice: 55,
    schiuma: state.pianoDastyano ? 10 : 50,
    membrana: 45,
    piano_dastyano: state.pianoDastyano ? 15 : 48,
    cadei_dasti: 40,
    bilancia: 35,
  };

  const sorted = [...state.ai.hand].sort((a, b) => priority[a.cardId] - priority[b.cardId]);
  return sorted[0]?.uid ?? null;
}
