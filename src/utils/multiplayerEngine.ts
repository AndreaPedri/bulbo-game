import { MAX_HAND_SIZE } from '../data/cards.ts';
import type { PlayerCosmetics } from '../data/shop.ts';
import type { GameState, TurnOwner } from '../types/game.ts';
import type { ClientWsMessage } from '../types/multiplayer.ts';
import {
  applyTargetPlantForActor,
  applyTargetStructureForActor,
  discardCardFromHand,
  endTurn,
  getBilanciaSwapTargets,
  getSchiumaTargets,
  initiateCardPlayForActor,
  performDrawPhase,
  resolveBilanciaEqualize,
  resolvePlayCadeiEDasti,
  resolvePlayMarioSimple,
  resolvePlayMarioWithDiscard,
  resolveSchiumaDraw,
  triggerAdminTroll,
} from './gameEngine.ts';

export const MAX_WS_PAYLOAD_BYTES = 64 * 1024;
export const CHALLENGE_TTL_MS = 90_000;

export interface ClientProfileMeta {
  id: string;
  name: string;
  bio: string;
  profile: PlayerCosmetics;
  isAdmin?: boolean;
  matchId: string | null;
}

export interface ChallengeRecord {
  id: string;
  fromId: string;
  toId: string;
  createdAt: number;
}

export interface MatchRecord {
  id: string;
  p1Id: string; // maps to 'player' in GameState
  p2Id: string; // maps to 'ai' in GameState
  state: GameState;
}

export function sanitizeName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20);
  return cleaned.length >= 2 ? cleaned : fallback;
}

export function redactCards(count: number, prefix: string) {
  return Array.from({ length: count }, (_, idx) => ({
    uid: `${prefix}_${idx}`,
    cardId: 'bulbo' as const,
  }));
}

export function projectStateForSeat(
  state: GameState,
  seat: 'p1' | 'p2',
  selfName: string,
  opponentName: string
): GameState {
  const isP1 = seat === 'p1';
  const myTurn =
    (isP1 && state.currentTurn === 'player') || (!isP1 && state.currentTurn === 'ai');

  const selfState = isP1 ? state.player : state.ai;
  const oppState = isP1 ? state.ai : state.player;

  let projectedWinner: GameState['winner'] = state.winner;
  if (!isP1 && state.winner && state.winner !== 'draw') {
    projectedWinner = state.winner === 'player' ? 'ai' : 'player';
  }

  const projectedTrollEvent = state.trollEvent
    ? {
        id: state.trollEvent.id,
        by: !isP1
          ? ((state.trollEvent.by === 'player' ? 'ai' : 'player') as TurnOwner)
          : state.trollEvent.by,
      }
    : undefined;

  const projectedGalassiaWinEvent = state.galassiaWinEvent
    ? {
        id: state.galassiaWinEvent.id,
        winner: !isP1
          ? ((state.galassiaWinEvent.winner === 'player' ? 'ai' : 'player') as TurnOwner)
          : state.galassiaWinEvent.winner,
      }
    : undefined;

  return {
    ...state,
    currentTurn: myTurn ? 'player' : 'ai',
    deck: redactCards(state.deck.length, 'deck_hidden'),
    player: {
      ...selfState,
      id: 'player',
      name: selfName,
    },
    ai: {
      ...oppState,
      id: 'ai',
      name: opponentName,
      hand: redactCards(oppState.hand.length, 'opp_hidden'),
    },
    pendingTargeting: myTurn ? state.pendingTargeting : null,
    pendingChoice: myTurn ? state.pendingChoice : null,
    winner: projectedWinner,
    trollEvent: projectedTrollEvent,
    galassiaWinEvent: projectedGalassiaWinEvent,
    lastEventBanner: null,
  };
}

export function applyAuthoritativeMatchAction(
  currentState: GameState,
  actor: TurnOwner,
  msg: ClientWsMessage,
  options?: { actorIsAdmin?: boolean }
): { nextState: GameState; handled: boolean } {
  if (currentState.status !== 'PLAYING') {
    return { nextState: currentState, handled: false };
  }

  if (msg.type === 'mp:admin_troll') {
    if (!options?.actorIsAdmin) {
      return { nextState: currentState, handled: false };
    }
    return { nextState: triggerAdminTroll(currentState, actor), handled: true };
  }

  if (currentState.currentTurn !== actor) {
    return { nextState: currentState, handled: false };
  }

  let nextState = currentState;

  switch (msg.type) {
    case 'mp:draw':
      nextState = performDrawPhase(currentState);
      return { nextState, handled: true };

    case 'mp:end_turn':
      nextState = endTurn(currentState);
      return { nextState, handled: true };

    case 'mp:discard': {
      const actorState = actor === 'player' ? currentState.player : currentState.ai;
      if (
        (currentState.phase === 'DISCARD' || currentState.actionsRemaining === 0) &&
        actorState.hand.length > MAX_HAND_SIZE &&
        typeof msg.cardUid === 'string'
      ) {
        nextState = discardCardFromHand(currentState, actor, msg.cardUid);
      }
      return { nextState, handled: true };
    }

    case 'mp:play_card':
      if (typeof msg.cardUid === 'string') {
        nextState = initiateCardPlayForActor(currentState, actor, msg.cardUid);
      }
      return { nextState, handled: true };

    case 'mp:target_plant':
      if (typeof msg.plantId === 'string') {
        nextState = applyTargetPlantForActor(currentState, actor, msg.plantId);
      }
      return { nextState, handled: true };

    case 'mp:target_structure':
      if (
        msg.structureKind === 'cartongesso' ||
        msg.structureKind === 'edificio' ||
        msg.structureKind === 'placca' ||
        msg.structureKind === 'plug' ||
        msg.structureKind === 'pedana' ||
        msg.structureKind === 'galleria'
      ) {
        nextState = applyTargetStructureForActor(currentState, actor, msg.structureKind);
      }
      return { nextState, handled: true };

    case 'mp:cancel_pending':
      nextState = {
        ...currentState,
        pendingTargeting: null,
        pendingChoice: null,
      };
      return { nextState, handled: true };

    case 'mp:schiuma_draw':
      if (
        currentState.pendingChoice?.type === 'SCHIUMA_CHOICE' &&
        currentState.pendingChoice.handCardUid === msg.handCardUid
      ) {
        nextState = resolveSchiumaDraw(currentState, actor, msg.handCardUid);
      }
      return { nextState, handled: true };

    case 'mp:schiuma_target_mode':
      if (
        currentState.pendingChoice?.type === 'SCHIUMA_CHOICE' &&
        currentState.pendingChoice.handCardUid === msg.handCardUid
      ) {
        const { validSproutPlantIds } = getSchiumaTargets(
          currentState,
          actor
        );
        nextState = {
          ...currentState,
          pendingChoice: null,
          pendingTargeting: {
            type: 'SCHIUMA_TARGET',
            handCardUid: msg.handCardUid,
            validSproutPlantIds,
          },
        };
      }
      return { nextState, handled: true };

    case 'mp:mario_pick_discard': {
      if (
        currentState.pendingChoice?.type !== 'MARIO_DISCARD_PICK' ||
        currentState.pendingChoice.handCardUid !== msg.handCardUid
      ) {
        return { nextState, handled: true };
      }
      const discardCard = currentState.discardPile.find((c) => c.uid === msg.discardCardUid);
      if (!discardCard) return { nextState, handled: true };

      if (discardCard.cardId === 'bulbo') {
        nextState = resolvePlayMarioWithDiscard(
          currentState,
          actor,
          msg.handCardUid,
          discardCard.uid
        );
      } else {
        const selfState = actor === 'player' ? currentState.player : currentState.ai;
        const validOwnPlantIds = selfState.plants
          .filter((p) => !p.sproutCard)
          .map((p) => p.id);
        if (validOwnPlantIds.length === 1) {
          nextState = resolvePlayMarioWithDiscard(
            currentState,
            actor,
            msg.handCardUid,
            discardCard.uid,
            validOwnPlantIds[0]
          );
        } else if (validOwnPlantIds.length > 1) {
          nextState = {
            ...currentState,
            pendingChoice: {
              type: 'MARIO_SPROUT_TARGET',
              handCardUid: msg.handCardUid,
              chosenDiscardCardUid: discardCard.uid,
              validOwnPlantIds,
            },
          };
        } else {
          nextState = resolvePlayMarioSimple(currentState, actor, msg.handCardUid);
        }
      }
      return { nextState, handled: true };
    }

    case 'mp:mario_pick_bulb':
      if (
        currentState.pendingChoice?.type === 'MARIO_SPROUT_TARGET' &&
        currentState.pendingChoice.handCardUid === msg.handCardUid &&
        typeof msg.discardCardUid === 'string' &&
        typeof msg.plantId === 'string'
      ) {
        nextState = resolvePlayMarioWithDiscard(
          currentState,
          actor,
          msg.handCardUid,
          msg.discardCardUid,
          msg.plantId
        );
      }
      return { nextState, handled: true };

    case 'mp:bilancia_equalize':
      if (
        currentState.pendingChoice?.type === 'BILANCIA_CHOICE' &&
        currentState.pendingChoice.handCardUid === msg.handCardUid
      ) {
        nextState = resolveBilanciaEqualize(currentState, actor, msg.handCardUid);
      }
      return { nextState, handled: true };

    case 'mp:bilancia_swap_mode':
      if (
        currentState.pendingChoice?.type === 'BILANCIA_CHOICE' &&
        currentState.pendingChoice.handCardUid === msg.handCardUid
      ) {
        const { validOwnPlantIds, validEnemyPlantIds } = getBilanciaSwapTargets(
          currentState,
          actor
        );
        nextState = {
          ...currentState,
          pendingChoice: null,
          pendingTargeting: {
            type: 'BILANCIA_SWAP_OWN',
            handCardUid: msg.handCardUid,
            validOwnPlantIds,
            validEnemyPlantIds,
          },
        };
      }
      return { nextState, handled: true };

    case 'mp:cadei_dasti_plant':
      if (
        currentState.pendingChoice?.type === 'CADEI_DASTI_GIVE_PLANT' &&
        currentState.pendingChoice.handCardUid === msg.handCardUid &&
        typeof msg.plantId === 'string'
      ) {
        nextState = resolvePlayCadeiEDasti(currentState, actor, msg.handCardUid, msg.plantId);
      }
      return { nextState, handled: true };

    default:
      return { nextState: currentState, handled: false };
  }
}
