import {
  ACTIONS_PER_TURN,
  CARD_DEFINITIONS,
  createShuffledDeck,
  INITIAL_HAND_SIZE,
  MAX_HAND_SIZE,
  SEME_ETERNO_DRAW_PROBABILITY,
  TARGET_SYNERGY_POINTS,
  TEOREMA_DASTI_DRAW_PROBABILITY,
  TOKEN_DASTI_DRAW_PROBABILITY,
} from '../data/cards.ts';
import type {
  CardInstance,
  GameState,
  LogEntry,
  PlantStack,
  PlayerState,
  ScoreBreakdown,
  StructureTargetKind,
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
      cartongessi: [],
      edifici: [],
      plugs: [],
      pedane: [],
      gallerie: [],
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
      cartongessi: [],
      edifici: [],
      plugs: [],
      pedane: [],
      gallerie: [],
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
    if (plant.siliconeCard) {
      base += 2;
    }
    if (plant.crustCard) {
      base += 2;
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
  const pedanaLilyBonus = player.pedane.length > 0 ? lilyCount : 0;
  const objectsPts =
    player.placche.length * 2 +
    player.cartongessi.length * 2 +
    player.edifici.length * 3 +
    player.plugs.length * 2 +
    player.pedane.length * 2 +
    pedanaLilyBonus +
    player.gallerie.length * 3;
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
  return (
    owner.placche.length > 0 ||
    Boolean(plant.rootCard) ||
    Boolean(plant.siliconeCard) ||
    Boolean(plant.crustCard)
  );
}

export function isCycleProtectedFromEnemy(plant: PlantStack, owner: PlayerState): boolean {
  return (
    owner.placche.length > 0 ||
    Boolean(plant.rootCard) ||
    Boolean(plant.siliconeCard) ||
    Boolean(plant.crustCard)
  );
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
    const popped = deck.shift()!;
    const roll = Math.random();
    const card: CardInstance =
      roll < TOKEN_DASTI_DRAW_PROBABILITY
        ? { uid: nextId('token_dasti'), cardId: 'token_dasti' }
        : roll < TOKEN_DASTI_DRAW_PROBABILITY + SEME_ETERNO_DRAW_PROBABILITY
        ? { uid: nextId('seme_eterno'), cardId: 'seme_eterno' }
        : roll <
          TOKEN_DASTI_DRAW_PROBABILITY +
            SEME_ETERNO_DRAW_PROBABILITY +
            TEOREMA_DASTI_DRAW_PROBABILITY
        ? { uid: nextId('teorema_dasti'), cardId: 'teorema_dasti' }
        : popped;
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
      const valid = self.plants.some((p) => !p.sproutCard);
      return valid
        ? { playable: true }
        : { playable: false, reason: 'Serve un Bulbo libero senza Germoglio' };
    }

    case 'giglio': {
      const valid = self.plants.some((p) => p.sproutCard && !p.lilyCard);
      return valid
        ? { playable: true }
        : { playable: false, reason: 'Serve un Germoglio da far fiorire' };
    }

    case 'schiuma': {
      if (pianoActive) {
        return { playable: false, reason: 'Vietata dal Piano Dastyano attivo' };
      }
      return { playable: true };
    }

    case 'piano_dastyano':
    case 'mario':
    case 'dasti':
    case 'cadei':
    case 'cadei_dasti':
    case 'placca':
    case 'bilancia':
    case 'cartongesso':
    case 'gradiente':
    case 'plug':
      return { playable: true };

    case 'edificio':
      return self.plants.length > 0
        ? { playable: true }
        : { playable: false, reason: 'Serve almeno 1 pianta nel tuo giardino' };

    case 'silicone':
      return self.plants.some((p) => !p.siliconeCard)
        ? { playable: true }
        : { playable: false, reason: 'Serve una tua pianta senza Il Silicone' };

    case 'crosta':
      return self.plants.some((p) => !p.crustCard)
        ? { playable: true }
        : { playable: false, reason: 'Serve una tua pianta senza La Crosta' };

    case 'raggio':
      return getRaggioTargets(state, actor).length > 0
        ? { playable: true }
        : { playable: false, reason: 'Nessuna pianta avversaria non protetta da colpire' };

    case 'teorema_dasti':
      return enemy.plants.length > 0
        ? { playable: true }
        : { playable: false, reason: 'L’avversario non ha piante da rubare' };

    case 'seme_eterno':
      return { playable: true };

    case 'trapano': {
      const targets = getTrapanoTargets(state, actor);
      const hasAny =
        targets.canBreakCartongesso ||
        targets.canBreakEdificio ||
        targets.canBreakPlacca ||
        targets.canBreakPlug ||
        targets.canBreakPedana ||
        targets.canBreakGalleria ||
        targets.validEnemyPlantIds.length > 0;
      return hasAny
        ? { playable: true }
        : { playable: false, reason: 'Nessuna struttura o pianta avversaria forabile' };
    }

    case 'mario_dasti': {
      const hasLily = self.plants.some((p) => Boolean(p.lilyCard));
      return hasLily
        ? { playable: true }
        : { playable: false, reason: 'Richiede almeno 1 Giglio fiorito in campo' };
    }

    case 'bulbo_inutile':
      return { playable: false, reason: 'Bulbo Inutile: non fa nulla!' };

    case 'galassia_bulbonica':
    case 'pedana_dasti':
    case 'marmitta_dasti':
    case 'galleria_dasti':
    case 'token_dasti':
      return { playable: true };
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

  const enemyHasEdificio = enemy.edifici.length > 0;
  const validSproutPlantIds = enemyHasEdificio
    ? []
    : enemy.plants
        .filter(
          (p) =>
            p.sproutCard &&
            !p.lilyCard &&
            !isCycleProtectedFromEnemy(p, enemy)
        )
        .map((p) => p.id);

  return { validSproutPlantIds };
}

export function getCadeiTargets(state: GameState, actor: TurnOwner) {
  const self = actor === 'player' ? state.player : state.ai;
  const enemy = actor === 'player' ? state.ai : state.player;

  const validOwnPlantIds = self.plants
    .filter((p) => !p.sproutCard)
    .map((p) => p.id);

  const validEnemyPlantIds =
    enemy.cartongessi.length > 0
      ? []
      : enemy.plants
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

  const validEnemyPlantIds =
    enemy.cartongessi.length > 0
      ? []
      : enemy.plants
          .filter((p) => !p.lilyCard && !isCycleProtectedFromEnemy(p, enemy))
          .map((p) => p.id);

  return { validOwnPlantIds, validEnemyPlantIds };
}

export function getRaggioTargets(state: GameState, actor: TurnOwner): string[] {
  const enemy = actor === 'player' ? state.ai : state.player;
  return enemy.plants
    .filter((p) => !isCycleProtectedFromEnemy(p, enemy))
    .map((p) => p.id);
}

export function getTrapanoTargets(state: GameState, actor: TurnOwner) {
  const enemy = actor === 'player' ? state.ai : state.player;
  const canBreakCartongesso = enemy.cartongessi.length > 0;
  const canBreakEdificio = enemy.edifici.length > 0;
  const canBreakPlacca = enemy.placche.length > 0;
  const canBreakPlug = enemy.plugs.length > 0;
  const canBreakPedana = enemy.pedane.length > 0;
  const canBreakGalleria = enemy.gallerie.length > 0;
  const rootsProtectedByGalleria = enemy.gallerie.length > 0;

  const validEnemyPlantIds = enemy.plants
    .filter(
      (p) =>
        !p.siliconeCard &&
        (Boolean(p.crustCard) ||
          (Boolean(p.rootCard) && !rootsProtectedByGalleria) ||
          (Boolean(p.sproutCard) && !p.lilyCard))
    )
    .map((p) => p.id);

  return {
    canBreakCartongesso,
    canBreakEdificio,
    canBreakPlacca,
    canBreakPlug,
    canBreakPedana,
    canBreakGalleria,
    validEnemyPlantIds,
  };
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
        .filter((p) => !p.sproutCard)
        .map((p) => p.id);
      return {
        ...state,
        pendingTargeting: { type: 'PLACE_SPROUT', handCardUid: cardUid, validPlantIds },
        lastEventBanner: 'Seleziona un tuo Bulbo libero su cui far crescere Il Germoglio.',
      };
    }

    case 'giglio': {
      const validPlantIds = self.plants
        .filter((p) => p.sproutCard && !p.lilyCard)
        .map((p) => p.id);
      return {
        ...state,
        pendingTargeting: { type: 'PLACE_LILY', handCardUid: cardUid, validPlantIds },
        lastEventBanner: 'Seleziona un tuo Germoglio pronto per far fiorire Il Giglio!',
      };
    }

    case 'silicone': {
      const validPlantIds = self.plants.filter((p) => !p.siliconeCard).map((p) => p.id);
      return {
        ...state,
        pendingTargeting: { type: 'PLACE_SILICONE', handCardUid: cardUid, validPlantIds },
        lastEventBanner: 'Seleziona una tua pianta da sigillare con Il Silicone (+2 PT).',
      };
    }

    case 'crosta': {
      const validPlantIds = self.plants.filter((p) => !p.crustCard).map((p) => p.id);
      return {
        ...state,
        pendingTargeting: { type: 'PLACE_CROSTA', handCardUid: cardUid, validPlantIds },
        lastEventBanner: 'Seleziona una tua pianta da rivestire con La Crosta (+2 PT).',
      };
    }

    case 'raggio': {
      const validEnemyPlantIds = getRaggioTargets(state, actor);
      return {
        ...state,
        pendingTargeting: { type: 'RAGGIO_TARGET', handCardUid: cardUid, validEnemyPlantIds },
        lastEventBanner: 'Seleziona una pianta avversaria non protetta da colpire con Il Raggio!',
      };
    }

    case 'teorema_dasti':
      return resolvePlayTeoremaDasti(state, actor, cardUid);

    case 'seme_eterno':
      return resolvePlaySemeEterno(state, actor, cardUid);

    case 'galassia_bulbonica':
      return resolvePlayGalassiaBulbonica(state, actor, cardUid);

    case 'token_dasti':
      return resolvePlayTokenDasti(state, actor, cardUid);

    case 'pedana_dasti':
      return resolvePlayPedanaDasti(state, actor, cardUid);

    case 'marmitta_dasti':
      return resolvePlayMarmittaDasti(state, actor, cardUid);

    case 'galleria_dasti':
      return resolvePlayGalleriaDasti(state, actor, cardUid);

    case 'plug':
      return resolvePlayPlug(state, actor, cardUid);

    case 'cartongesso':
      return resolvePlayCartongesso(state, actor, cardUid);

    case 'edificio':
      return resolvePlayEdificio(state, actor, cardUid);

    case 'gradiente':
      return resolvePlayGradiente(state, actor, cardUid);

    case 'trapano': {
      const targets = getTrapanoTargets(state, actor);
      return {
        ...state,
        pendingTargeting: {
          type: 'TRAPANO_TARGET',
          handCardUid: cardUid,
          ...targets,
        },
        lastEventBanner: 'Seleziona una struttura o una pianta avversaria da forare!',
      };
    }

    case 'schiuma': {
      const { validSproutPlantIds } = getSchiumaTargets(state, actor);
      const canTargetField = validSproutPlantIds.length > 0;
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
      const canPlaceSprout = self.plants.some((p) => !p.sproutCard);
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

    case 'bulbo_inutile':
    default:
      return state;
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

    case 'PLACE_SILICONE':
      if (!pt.validPlantIds.includes(plantId)) return state;
      return resolvePlaySilicone(state, actor, pt.handCardUid, plantId);

    case 'PLACE_CROSTA':
      if (!pt.validPlantIds.includes(plantId)) return state;
      return resolvePlayCrosta(state, actor, pt.handCardUid, plantId);

    case 'RAGGIO_TARGET':
      if (!pt.validEnemyPlantIds.includes(plantId)) return state;
      return resolvePlayRaggio(state, actor, pt.handCardUid, plantId);

    case 'TRAPANO_TARGET':
      if (!pt.validEnemyPlantIds.includes(plantId)) return state;
      return resolveTrapanoPlant(state, actor, pt.handCardUid, plantId);

    case 'SCHIUMA_TARGET':
      if (!pt.validSproutPlantIds.includes(plantId)) {
        return state;
      }
      return resolveSchiumaTarget(state, actor, pt.handCardUid, plantId);

    case 'CADEI_STEAL_SPROUT': {
      if (!pt.validEnemyPlantIds.includes(plantId)) return state;
      const validOwnPlantIds = self.plants
        .filter((p) => !p.sproutCard)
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

export function applyTargetStructureForActor(
  state: GameState,
  actor: TurnOwner,
  structureKind: StructureTargetKind
): GameState {
  const pt = state.pendingTargeting;
  if (!pt || pt.type !== 'TRAPANO_TARGET') return state;
  if (structureKind === 'cartongesso' && !pt.canBreakCartongesso) return state;
  if (structureKind === 'edificio' && !pt.canBreakEdificio) return state;
  if (structureKind === 'placca' && !pt.canBreakPlacca) return state;
  if (structureKind === 'plug' && !pt.canBreakPlug) return state;
  if (structureKind === 'pedana' && !pt.canBreakPedana) return state;
  if (structureKind === 'galleria' && !pt.canBreakGalleria) return state;
  return resolveTrapanoStructure(state, actor, pt.handCardUid, structureKind);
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
  const targetOnEnemy = enemy.plants.find((p) => p.id === plantId);

  if (targetOnEnemy?.sproutCard && !targetOnEnemy.lilyCard) {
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

export function resolvePlayCartongesso(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    cartongessi: [...updatedPlayer.cartongessi, removedCard],
  };

  const msg =
    actor === 'player'
      ? 'Posi Il Cartongesso (+2 PT e riparo da furti e scambi).'
      : 'L’avversario posa Il Cartongesso davanti al giardino (+2 PT).';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayEdificio(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    edifici: [...updatedPlayer.edifici, removedCard],
  };

  const msg =
    actor === 'player'
      ? 'Costruisci L’Edificio (+3 PT e riparo da La Schiuma)!'
      : 'L’avversario costruisce L’Edificio (+3 PT e riparo da La Schiuma)!';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayGradiente(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const hasBulbStage = updatedPlayer.plants.some((p) => !p.sproutCard && !p.lilyCard);
  const hasSproutStage = updatedPlayer.plants.some((p) => p.sproutCard && !p.lilyCard);
  const hasLilyStage = updatedPlayer.plants.some((p) => Boolean(p.lilyCard));
  const stagesCount = (hasBulbStage ? 1 : 0) + (hasSproutStage ? 1 : 0) + (hasLilyStage ? 1 : 0);
  const gainedPts = Math.max(1, Math.min(3, stagesCount));

  const nextActor: PlayerState = {
    ...updatedPlayer,
    bonusPoints: updatedPlayer.bonusPoints + gainedPts,
  };

  const preDraw: GameState = {
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    discardPile: [removedCard, ...state.discardPile],
  };

  const { nextState: drawnState, deckRanOut } = drawCardsForActor(preDraw, actor, 1);
  const msg =
    actor === 'player'
      ? `Il Gradiente! Guadagni +${gainedPts} PT e peschi 1 carta.`
      : `L’avversario gioca Il Gradiente (+${gainedPts} PT e pesca 1 carta).`;

  const withLogs: GameState = {
    ...drawnState,
    lastEventBanner: msg,
    logs: addLog(drawnState.logs, drawnState.turnNumber, actor, msg),
  };

  if (deckRanOut || withLogs.status === 'GAME_OVER') return checkVictoryCondition(withLogs);
  return consumeActionAndAdvance(withLogs);
}

export function resolvePlaySilicone(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  plantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const plants = updatedPlayer.plants.map((p) => {
    if (p.id !== plantId) return p;
    return {
      ...p,
      siliconeCard: removedCard,
    };
  });

  const nextActor: PlayerState = { ...updatedPlayer, plants };
  const msg =
    actor === 'player'
      ? 'Il Silicone sigilla la tua pianta (+2 PT e protezione totale)!'
      : 'L’avversario sigilla una pianta con Il Silicone (+2 PT).';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolveTrapanoStructure(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  structureKind: StructureTargetKind
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const enemyState = actor === 'player' ? state.ai : state.player;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  let brokenCard: CardInstance | undefined;
  let nextEnemy = { ...enemyState };
  let label = '';

  if (structureKind === 'cartongesso' && enemyState.cartongessi.length > 0) {
    brokenCard = enemyState.cartongessi[0];
    nextEnemy = { ...enemyState, cartongessi: enemyState.cartongessi.slice(1) };
    label = 'Il Cartongesso';
  } else if (structureKind === 'edificio' && enemyState.edifici.length > 0) {
    brokenCard = enemyState.edifici[0];
    nextEnemy = { ...enemyState, edifici: enemyState.edifici.slice(1) };
    label = 'L’Edificio';
  } else if (structureKind === 'placca' && enemyState.placche.length > 0) {
    brokenCard = enemyState.placche[0];
    nextEnemy = { ...enemyState, placche: enemyState.placche.slice(1) };
    label = 'La Placca';
  } else if (structureKind === 'plug' && enemyState.plugs.length > 0) {
    brokenCard = enemyState.plugs[0];
    nextEnemy = { ...enemyState, plugs: enemyState.plugs.slice(1) };
    label = 'Il Plug';
  } else if (structureKind === 'pedana' && enemyState.pedane.length > 0) {
    brokenCard = enemyState.pedane[0];
    nextEnemy = { ...enemyState, pedane: enemyState.pedane.slice(1) };
    label = 'La Pedana del Dasti';
  } else if (structureKind === 'galleria' && enemyState.gallerie.length > 0) {
    brokenCard = enemyState.gallerie[0];
    nextEnemy = { ...enemyState, gallerie: enemyState.gallerie.slice(1) };
    label = 'La Galleria del Dasti';
  }

  if (!brokenCard) return state;

  const discard = [removedCard, brokenCard, ...state.discardPile];
  const msg =
    actor === 'player'
      ? `Il Trapano sfonda e scarta ${label} avversario!`
      : `L’avversario usa Il Trapano per sfondare ${label}!`;

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? updatedPlayer : nextEnemy,
    ai: actor === 'ai' ? updatedPlayer : nextEnemy,
    discardPile: discard,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolveTrapanoPlant(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  plantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const enemyState = actor === 'player' ? state.ai : state.player;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const target = enemyState.plants.find((p) => p.id === plantId);
  if (!target || target.siliconeCard) return state;

  let brokenCard: CardInstance | undefined;
  let updatedPlant: PlantStack = target;
  let label = '';

  if (target.crustCard) {
    brokenCard = target.crustCard;
    updatedPlant = { ...target, crustCard: undefined };
    label = 'una Crosta';
  } else if (target.rootCard && enemyState.gallerie.length === 0) {
    brokenCard = target.rootCard;
    updatedPlant = { ...target, rootCard: undefined };
    label = 'una Radice';
  } else if (target.sproutCard && !target.lilyCard) {
    brokenCard = target.sproutCard;
    updatedPlant = { ...target, sproutCard: undefined };
    label = 'un Germoglio';
  }

  if (!brokenCard) return state;

  const nextEnemy: PlayerState = {
    ...enemyState,
    plants: enemyState.plants.map((p) => (p.id === plantId ? updatedPlant : p)),
  };

  const msg =
    actor === 'player'
      ? `Il Trapano fora la pianta avversaria e scarta ${label}!`
      : `L’avversario usa Il Trapano e scarta ${label} dalla tua pianta!`;

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? updatedPlayer : nextEnemy,
    ai: actor === 'ai' ? updatedPlayer : nextEnemy,
    discardPile: [removedCard, brokenCard, ...state.discardPile],
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayTeoremaDasti(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const enemyState = actor === 'player' ? state.ai : state.player;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const stolenCount = enemyState.plants.length;
  const nextActor: PlayerState = {
    ...updatedPlayer,
    plants: [...updatedPlayer.plants, ...enemyState.plants],
  };
  const nextEnemy: PlayerState = {
    ...enemyState,
    plants: [],
  };

  const msg =
    actor === 'player'
      ? `Il Teorema di Dasti si compie! Rubi tutte le ${stolenCount} piante dal giardino avversario!`
      : `L’avversario gioca Il Teorema di Dasti e ruba tutte le tue ${stolenCount} piante!`;

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : nextEnemy,
    ai: actor === 'ai' ? nextActor : nextEnemy,
    discardPile: [removedCard, ...state.discardPile],
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlaySemeEterno(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const mythicPlant: PlantStack = {
    id: nextId('plant'),
    bulbCard: { uid: nextId('seme_bulbo'), cardId: 'bulbo' },
    rootCard: { uid: nextId('seme_radice'), cardId: 'radice' },
    sproutCard: { uid: nextId('seme_germoglio'), cardId: 'germoglio' },
    lilyCard: { uid: nextId('seme_giglio'), cardId: 'giglio' },
  };

  const nextActor: PlayerState = {
    ...updatedPlayer,
    plants: [...updatedPlayer.plants, mythicPlant],
    bonusPoints: updatedPlayer.bonusPoints + 3,
  };

  const preDraw: GameState = {
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    discardPile: [removedCard, ...state.discardPile],
  };

  const { nextState: drawnState, deckRanOut } = drawCardsForActor(preDraw, actor, 2);
  const msg =
    actor === 'player'
      ? 'Il Seme Eterno sboccia! Genera subito un Giglio radicato (+6 PT), +3 PT bonus e peschi 2 carte!'
      : 'L’avversario gioca Il Seme Eterno: sboccia un Giglio radicato (+6 PT), +3 PT bonus e pesca 2 carte!';

  const withLogs: GameState = {
    ...drawnState,
    lastEventBanner: msg,
    logs: addLog(drawnState.logs, drawnState.turnNumber, actor, msg),
  };

  if (deckRanOut || withLogs.status === 'GAME_OVER') return checkVictoryCondition(withLogs);
  return consumeActionAndAdvance(withLogs);
}

export function resolvePlayPedanaDasti(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    pedane: [...updatedPlayer.pedane, removedCard],
  };

  const msg =
    actor === 'player'
      ? 'Piazzi La Pedana del Dasti (+2 PT e +1 PT extra per ogni tuo Giglio)!'
      : 'L’avversario piazza La Pedana del Dasti davanti al proprio giardino!';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayMarmittaDasti(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    bonusPoints: updatedPlayer.bonusPoints + 1,
  };

  const preDraw: GameState = {
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    discardPile: [removedCard, ...state.discardPile],
    actionsRemaining: Math.min(4, state.actionsRemaining + 1),
  };

  const { nextState: drawnState, deckRanOut } = drawCardsForActor(preDraw, actor, 1);
  const msg =
    actor === 'player'
      ? 'La Marmitta del Dasti ruggisce! +1 PT bonus, peschi 1 carta e ottieni +1 Azione extra!'
      : 'L’avversario attiva La Marmitta del Dasti (+1 PT, pesca 1 carta, +1 Azione)!';

  const withLogs: GameState = {
    ...drawnState,
    lastEventBanner: msg,
    logs: addLog(drawnState.logs, drawnState.turnNumber, actor, msg),
  };

  if (deckRanOut || withLogs.status === 'GAME_OVER') return checkVictoryCondition(withLogs);
  return consumeActionAndAdvance(withLogs);
}

export function resolvePlayGalleriaDasti(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const bulbIdx = state.discardPile.findIndex((c) => c.cardId === 'bulbo');
  let nextDiscard = state.discardPile;
  let nextPlants = updatedPlayer.plants;
  let recoveredBulb = false;

  if (bulbIdx !== -1) {
    const recoveredCard = state.discardPile[bulbIdx];
    nextDiscard = [
      ...state.discardPile.slice(0, bulbIdx),
      ...state.discardPile.slice(bulbIdx + 1),
    ];
    nextPlants = [
      ...updatedPlayer.plants,
      {
        id: nextId('plant'),
        bulbCard: recoveredCard,
      },
    ];
    recoveredBulb = true;
  }

  const nextActor: PlayerState = {
    ...updatedPlayer,
    plants: nextPlants,
    gallerie: [...updatedPlayer.gallerie, removedCard],
  };

  const msg = recoveredBulb
    ? actor === 'player'
      ? 'Scavi La Galleria del Dasti (+3 PT, Radici al sicuro) e recuperi 1 Bulbo dagli scarti!'
      : 'L’avversario attiva La Galleria del Dasti (+3 PT) e recupera 1 Bulbo dagli scarti!'
    : actor === 'player'
    ? 'Scavi La Galleria del Dasti (+3 PT e Radici al sicuro da Il Trapano)!'
    : 'L’avversario attiva La Galleria del Dasti (+3 PT e Radici protette)!';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    discardPile: nextDiscard,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayTokenDasti(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const tokenPlant: PlantStack = {
    id: nextId('plant'),
    bulbCard: { uid: nextId('token_bulbo'), cardId: 'bulbo' },
    rootCard: { uid: nextId('token_radice'), cardId: 'radice' },
    sproutCard: { uid: nextId('token_germoglio'), cardId: 'germoglio' },
    lilyCard: { uid: nextId('token_giglio'), cardId: 'giglio' },
    siliconeCard: { uid: nextId('token_silicone'), cardId: 'silicone' },
  };

  const nextActor: PlayerState = {
    ...updatedPlayer,
    plants: [...updatedPlayer.plants, tokenPlant],
    bonusPoints: updatedPlayer.bonusPoints + 6,
  };

  const preDraw: GameState = {
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    discardPile: [removedCard, ...state.discardPile],
    actionsRemaining: Math.min(4, state.actionsRemaining + 1),
  };

  const { nextState: drawnState, deckRanOut } = drawCardsForActor(preDraw, actor, 2);
  const msg =
    actor === 'player'
      ? 'IL TOKEN DEL DASTI! +6 PT bonus, Giglio Sigillato (+8 PT), +1 Azione e peschi 2 carte!'
      : 'L’avversario attiva IL TOKEN DEL DASTI! +6 PT, Giglio Sigillato (+8 PT), +1 Azione e pesca 2 carte!';

  const withLogs: GameState = {
    ...drawnState,
    lastEventBanner: msg,
    logs: addLog(drawnState.logs, drawnState.turnNumber, actor, msg),
  };

  if (deckRanOut || withLogs.status === 'GAME_OVER') return checkVictoryCondition(withLogs);
  return consumeActionAndAdvance(withLogs);
}

export function resolvePlayGalassiaBulbonica(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const winLabel = `${updatedPlayer.name} ha evocato La Galassia Bulbonica!`;
  const msg =
    actor === 'player'
      ? 'La Galassia Bulbonica avvolge l’intera serra: vittoria istantanea!'
      : `${updatedPlayer.name} evoca La Galassia Bulbonica: vittoria istantanea!`;

  return {
    ...state,
    status: 'GAME_OVER',
    winner: actor,
    winReason: winLabel,
    player: actor === 'player' ? updatedPlayer : state.player,
    ai: actor === 'ai' ? updatedPlayer : state.ai,
    discardPile: [removedCard, ...state.discardPile],
    pendingTargeting: null,
    pendingChoice: null,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
    galassiaWinEvent: {
      id: nextId('galassia_win'),
      winner: actor,
    },
  };
}

export function triggerAdminTroll(state: GameState, actor: TurnOwner): GameState {
  if (state.status !== 'PLAYING') return state;

  const actorState = actor === 'player' ? state.player : state.ai;
  const enemyState = actor === 'player' ? state.ai : state.player;

  const uselessHand: CardInstance[] = enemyState.hand.map(() => ({
    uid: nextId('bulbo_inutile'),
    cardId: 'bulbo_inutile',
  }));

  const galassiaCard: CardInstance = {
    uid: nextId('galassia_bulbonica'),
    cardId: 'galassia_bulbonica',
  };

  const nextActor: PlayerState = {
    ...actorState,
    hand: [...actorState.hand, galassiaCard],
  };

  const nextEnemy: PlayerState = {
    ...enemyState,
    hand: uselessHand,
  };

  const shouldGrantAction =
    state.currentTurn === actor &&
    (state.phase === 'DISCARD' || (state.phase === 'ACTION' && state.actionsRemaining <= 0));

  const msg = `${actorState.name} attiva Archive: mario si è trasformato in archive! Le carte avversarie diventano Bulbi Inutili e compare La Galassia Bulbonica!`;

  return {
    ...state,
    player: actor === 'player' ? nextActor : nextEnemy,
    ai: actor === 'ai' ? nextActor : nextEnemy,
    phase: shouldGrantAction ? 'ACTION' : state.phase,
    actionsRemaining: shouldGrantAction ? Math.max(1, state.actionsRemaining) : state.actionsRemaining,
    pendingTargeting: null,
    pendingChoice: null,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
    trollEvent: {
      id: nextId('troll'),
      by: actor,
    },
  };
}

export function resolvePlayRaggio(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  plantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const enemyState = actor === 'player' ? state.ai : state.player;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const target = enemyState.plants.find((p) => p.id === plantId);
  if (!target || isCycleProtectedFromEnemy(target, enemyState)) return state;

  const discardedPieces: CardInstance[] = [removedCard];
  let nextEnemyPlants: PlantStack[];
  let effectDesc = '';

  if (target.lilyCard || target.sproutCard) {
    if (target.lilyCard) discardedPieces.push(target.lilyCard);
    if (target.sproutCard) discardedPieces.push(target.sproutCard);
    nextEnemyPlants = enemyState.plants.map((p) =>
      p.id === plantId ? { ...p, sproutCard: undefined, lilyCard: undefined } : p
    );
    effectDesc = 'brucia la crescita della pianta avversaria riportandola a Bulbo';
  } else {
    discardedPieces.push(target.bulbCard);
    nextEnemyPlants = enemyState.plants.filter((p) => p.id !== plantId);
    effectDesc = 'incenerisce un Bulbo nudo avversario';
  }

  const nextActor: PlayerState = {
    ...updatedPlayer,
    bonusPoints: updatedPlayer.bonusPoints + 1,
  };
  const nextEnemy: PlayerState = {
    ...enemyState,
    plants: nextEnemyPlants,
  };

  const msg =
    actor === 'player'
      ? `Il Raggio ${effectDesc} (+1 PT)!`
      : `L’avversario lancia Il Raggio e ${effectDesc} (+1 PT)!`;

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : nextEnemy,
    ai: actor === 'ai' ? nextActor : nextEnemy,
    discardPile: [...discardedPieces, ...state.discardPile],
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayCrosta(
  state: GameState,
  actor: TurnOwner,
  cardUid: string,
  plantId: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const plants = updatedPlayer.plants.map((p) =>
    p.id === plantId ? { ...p, crustCard: removedCard } : p
  );
  const nextActor: PlayerState = { ...updatedPlayer, plants };
  const msg =
    actor === 'player'
      ? 'Rivesti la tua pianta con La Crosta (+2 PT e protezione da Schiuma, Furti e Raggio).'
      : 'L’avversario applica La Crosta su una propria pianta (+2 PT).';

  return consumeActionAndAdvance({
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
    lastEventBanner: msg,
    logs: addLog(state.logs, state.turnNumber, actor, msg),
  });
}

export function resolvePlayPlug(
  state: GameState,
  actor: TurnOwner,
  cardUid: string
): GameState {
  const actorState = actor === 'player' ? state.player : state.ai;
  const { updatedPlayer, removedCard } = removeCardFromHand(actorState, cardUid);
  if (!removedCard) return state;

  const nextActor: PlayerState = {
    ...updatedPlayer,
    plugs: [...updatedPlayer.plugs, removedCard],
  };

  const preDraw: GameState = {
    ...state,
    player: actor === 'player' ? nextActor : state.player,
    ai: actor === 'ai' ? nextActor : state.ai,
  };

  const { nextState: drawnState, deckRanOut } = drawCardsForActor(preDraw, actor, 1);
  const msg =
    actor === 'player'
      ? 'Collegamento attivo! Il Plug vale +2 PT davanti al tuo giardino e peschi 1 carta.'
      : 'L’avversario collega Il Plug (+2 PT e pesca 1 carta).';

  const withLogs: GameState = {
    ...drawnState,
    lastEventBanner: msg,
    logs: addLog(drawnState.logs, drawnState.turnNumber, actor, msg),
  };

  if (deckRanOut || withLogs.status === 'GAME_OVER') return checkVictoryCondition(withLogs);
  return consumeActionAndAdvance(withLogs);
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

  // 0. Il Token del Dasti, Il Seme Eterno (Mitica) o Il Teorema di Dasti
  const tokenDasti = findInHand('token_dasti');
  if (tokenDasti) {
    return { nextState: resolvePlayTokenDasti(state, 'ai', tokenDasti.uid), played: true };
  }

  const semeEterno = findInHand('seme_eterno');
  if (semeEterno) {
    return { nextState: resolvePlaySemeEterno(state, 'ai', semeEterno.uid), played: true };
  }

  const teorema = findInHand('teorema_dasti');
  if (teorema && player.plants.length > 0) {
    return { nextState: resolvePlayTeoremaDasti(state, 'ai', teorema.uid), played: true };
  }

  // 1. Mario e Dasti se disponibile
  const marioDasti = findInHand('mario_dasti');
  if (marioDasti && evaluateCardPlayability(marioDasti, state, 'ai').playable) {
    return { nextState: resolvePlayMarioEDasti(state, 'ai', marioDasti.uid), played: true };
  }

  // 2. Giglio su un Germoglio pronto
  const giglio = findInHand('giglio');
  if (giglio) {
    const target = ai.plants.find((p) => p.sproutCard && !p.lilyCard);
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
    const target = ai.plants.find((p) => !p.sproutCard);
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
    const freeBulb = ai.plants.find((p) => !p.sproutCard);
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
    const { validSproutPlantIds } = getSchiumaTargets(state, 'ai');
    if (validSproutPlantIds.length > 0) {
      return {
        nextState: resolveSchiumaTarget(state, 'ai', schiuma.uid, validSproutPlantIds[0]),
        played: true,
      };
    }
    if (ai.hand.length <= 4) {
      return { nextState: resolveSchiumaDraw(state, 'ai', schiuma.uid), played: true };
    }
  }

  // 10. Il Piano Dastyano se ha >= 2 Bulbi e non è già attivo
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

  // 14. Nuove carte: Silicone, Edificio, Gradiente, Trapano, Cartongesso
  const silicone = findInHand('silicone');
  if (silicone) {
    const target =
      ai.plants.find((p) => p.lilyCard && !p.siliconeCard) ||
      ai.plants.find((p) => p.sproutCard && !p.siliconeCard) ||
      ai.plants.find((p) => !p.siliconeCard);
    if (target) {
      return { nextState: resolvePlaySilicone(state, 'ai', silicone.uid, target.id), played: true };
    }
  }

  const edificio = findInHand('edificio');
  if (edificio && ai.plants.length > 0 && ai.edifici.length === 0) {
    return { nextState: resolvePlayEdificio(state, 'ai', edificio.uid), played: true };
  }

  const trapano = findInHand('trapano');
  if (trapano) {
    const targets = getTrapanoTargets(state, 'ai');
    if (targets.canBreakEdificio) {
      return { nextState: resolveTrapanoStructure(state, 'ai', trapano.uid, 'edificio'), played: true };
    }
    if (targets.canBreakPlacca) {
      return { nextState: resolveTrapanoStructure(state, 'ai', trapano.uid, 'placca'), played: true };
    }
    if (targets.canBreakCartongesso) {
      return {
        nextState: resolveTrapanoStructure(state, 'ai', trapano.uid, 'cartongesso'),
        played: true,
      };
    }
    if (targets.canBreakPlug) {
      return {
        nextState: resolveTrapanoStructure(state, 'ai', trapano.uid, 'plug'),
        played: true,
      };
    }
    if (targets.canBreakPedana) {
      return {
        nextState: resolveTrapanoStructure(state, 'ai', trapano.uid, 'pedana'),
        played: true,
      };
    }
    if (targets.canBreakGalleria) {
      return {
        nextState: resolveTrapanoStructure(state, 'ai', trapano.uid, 'galleria'),
        played: true,
      };
    }
    if (targets.validEnemyPlantIds.length > 0) {
      return {
        nextState: resolveTrapanoPlant(state, 'ai', trapano.uid, targets.validEnemyPlantIds[0]),
        played: true,
      };
    }
  }

  const raggio = findInHand('raggio');
  if (raggio) {
    const raggioIds = getRaggioTargets(state, 'ai');
    if (raggioIds.length > 0) {
      const target =
        player.plants.find((p) => raggioIds.includes(p.id) && p.lilyCard) ||
        player.plants.find((p) => raggioIds.includes(p.id) && p.sproutCard) ||
        player.plants.find((p) => raggioIds.includes(p.id));
      if (target) {
        return { nextState: resolvePlayRaggio(state, 'ai', raggio.uid, target.id), played: true };
      }
    }
  }

  const galleriaDasti = findInHand('galleria_dasti');
  if (galleriaDasti) {
    return { nextState: resolvePlayGalleriaDasti(state, 'ai', galleriaDasti.uid), played: true };
  }

  const marmittaDasti = findInHand('marmitta_dasti');
  if (marmittaDasti) {
    return { nextState: resolvePlayMarmittaDasti(state, 'ai', marmittaDasti.uid), played: true };
  }

  const pedanaDasti = findInHand('pedana_dasti');
  if (pedanaDasti) {
    return { nextState: resolvePlayPedanaDasti(state, 'ai', pedanaDasti.uid), played: true };
  }

  const crosta = findInHand('crosta');
  if (crosta) {
    const target =
      ai.plants.find((p) => p.lilyCard && !p.crustCard) ||
      ai.plants.find((p) => p.sproutCard && !p.crustCard) ||
      ai.plants.find((p) => !p.crustCard);
    if (target) {
      return { nextState: resolvePlayCrosta(state, 'ai', crosta.uid, target.id), played: true };
    }
  }

  const plug = findInHand('plug');
  if (plug) {
    return { nextState: resolvePlayPlug(state, 'ai', plug.uid), played: true };
  }

  const gradiente = findInHand('gradiente');
  if (gradiente) {
    return { nextState: resolvePlayGradiente(state, 'ai', gradiente.uid), played: true };
  }

  const cartongesso = findInHand('cartongesso');
  if (cartongesso) {
    return { nextState: resolvePlayCartongesso(state, 'ai', cartongesso.uid), played: true };
  }

  // 15. Cadei e Dasti se ha mano scarsa o pianta debole da scambiare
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
    galassia_bulbonica: 999,
    token_dasti: 200,
    seme_eterno: 150,
    teorema_dasti: 120,
    giglio: 100,
    mario_dasti: 95,
    dasti: 90,
    germoglio: 85,
    bulbo: 80,
    edificio: 78,
    galleria_dasti: 77,
    silicone: 76,
    placca: 75,
    raggio: 74,
    marmitta_dasti: 74,
    plug: 73,
    pedana_dasti: 73,
    cartongesso: 72,
    gradiente: 71,
    crosta: 70,
    cadei: 69,
    trapano: 68,
    mario: 65,
    radice: 55,
    schiuma: state.pianoDastyano ? 10 : 50,
    piano_dastyano: state.pianoDastyano ? 15 : 48,
    cadei_dasti: 40,
    bilancia: 35,
    bulbo_inutile: 1,
  };

  const sorted = [...state.ai.hand].sort((a, b) => priority[a.cardId] - priority[b.cardId]);
  return sorted[0]?.uid ?? null;
}
