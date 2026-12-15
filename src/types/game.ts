export type CardId =
  | 'bulbo'
  | 'radice'
  | 'germoglio'
  | 'giglio'
  | 'schiuma'
  | 'piano_dastyano'
  | 'mario'
  | 'dasti'
  | 'cadei'
  | 'cadei_dasti'
  | 'mario_dasti'
  | 'placca'
  | 'bilancia'
  | 'cartongesso'
  | 'gradiente'
  | 'trapano'
  | 'edificio'
  | 'silicone'
  | 'teorema_dasti'
  | 'raggio'
  | 'crosta'
  | 'plug'
  | 'seme_eterno'
  | 'bulbo_inutile'
  | 'galassia_bulbonica'
  | 'pedana_dasti'
  | 'marmitta_dasti'
  | 'galleria_dasti'
  | 'token_dasti';

export type CardCategory =
  | 'Ciclo del Bulbo'
  | 'Elemento'
  | 'Ambiente'
  | 'Personaggio'
  | 'Carta Coppia'
  | 'Oggetto';

export type CardRarity = 'Comune' | 'Non Comune' | 'Raro' | 'Mitico';

export interface CardDefinition {
  id: CardId;
  code: string;
  name: string;
  category: CardCategory;
  subtype: string;
  badgeText: string;
  rarity: CardRarity;
  effectTitle: string;
  ruleText: string;
  shortHint: string;
  flavorText: string;
  copiesInDeck: number;
  imagePath?: string;
}

export interface CardInstance {
  uid: string;
  cardId: CardId;
}

export interface PlantStack {
  id: string;
  bulbCard: CardInstance;
  rootCard?: CardInstance;
  sproutCard?: CardInstance;
  lilyCard?: CardInstance;
  siliconeCard?: CardInstance;
  crustCard?: CardInstance;
}

export interface PlayerState {
  id: 'player' | 'ai';
  name: string;
  hand: CardInstance[];
  plants: PlantStack[];
  characters: CardInstance[];
  placche: CardInstance[];
  cartongessi: CardInstance[];
  edifici: CardInstance[];
  plugs: CardInstance[];
  pedane: CardInstance[];
  gallerie: CardInstance[];
  bonusPoints: number;
  marioDastiActive: boolean;
}

export interface ScoreBreakdown {
  plantsPts: number;
  dastiBonusPts: number;
  charactersPts: number;
  objectsPts: number;
  instantBonusPts: number;
  lilyCount: number;
  total: number;
}

export type TurnOwner = 'player' | 'ai';
export type TurnPhase = 'DRAW' | 'ACTION' | 'DISCARD';

export type StructureTargetKind =
  | 'cartongesso'
  | 'edificio'
  | 'placca'
  | 'plug'
  | 'pedana'
  | 'galleria';

export type PendingTargeting =
  | {
      type: 'PLACE_ROOT';
      handCardUid: string;
      validPlantIds: string[];
    }
  | {
      type: 'PLACE_SPROUT';
      handCardUid: string;
      validPlantIds: string[];
    }
  | {
      type: 'PLACE_LILY';
      handCardUid: string;
      validPlantIds: string[];
    }
  | {
      type: 'PLACE_SILICONE';
      handCardUid: string;
      validPlantIds: string[];
    }
  | {
      type: 'PLACE_CROSTA';
      handCardUid: string;
      validPlantIds: string[];
    }
  | {
      type: 'RAGGIO_TARGET';
      handCardUid: string;
      validEnemyPlantIds: string[];
    }
  | {
      type: 'SCHIUMA_TARGET';
      handCardUid: string;
      validSproutPlantIds: string[];
    }
  | {
      type: 'TRAPANO_TARGET';
      handCardUid: string;
      validEnemyPlantIds: string[];
      canBreakCartongesso: boolean;
      canBreakEdificio: boolean;
      canBreakPlacca: boolean;
      canBreakPlug: boolean;
      canBreakPedana: boolean;
      canBreakGalleria: boolean;
    }
  | {
      type: 'CADEI_STEAL_SPROUT';
      handCardUid: string;
      validEnemyPlantIds: string[];
    }
  | {
      type: 'CADEI_PLACE_SPROUT';
      handCardUid: string;
      stolenFromPlantId: string;
      validOwnPlantIds: string[];
    }
  | {
      type: 'BILANCIA_SWAP_OWN';
      handCardUid: string;
      validOwnPlantIds: string[];
      validEnemyPlantIds: string[];
    }
  | {
      type: 'BILANCIA_SWAP_ENEMY';
      handCardUid: string;
      chosenOwnPlantId: string;
      validEnemyPlantIds: string[];
    };

export type PendingModalChoice =
  | {
      type: 'SCHIUMA_CHOICE';
      handCardUid: string;
      canTargetField: boolean;
    }
  | {
      type: 'MARIO_DISCARD_PICK';
      handCardUid: string;
      eligibleDiscardCards: CardInstance[];
      canPlaceSprout: boolean;
    }
  | {
      type: 'MARIO_SPROUT_TARGET';
      handCardUid: string;
      chosenDiscardCardUid: string;
      validOwnPlantIds: string[];
    }
  | {
      type: 'BILANCIA_CHOICE';
      handCardUid: string;
      canSwapGrowth: boolean;
    }
  | {
      type: 'CADEI_DASTI_GIVE_PLANT';
      handCardUid: string;
    };

export interface LogEntry {
  id: string;
  turn: number;
  actor: 'player' | 'ai' | 'system';
  text: string;
}

export interface GameState {
  status: 'PLAYING' | 'GAME_OVER';
  turnNumber: number;
  currentTurn: TurnOwner;
  phase: TurnPhase;
  actionsRemaining: number;
  deck: CardInstance[];
  discardPile: CardInstance[];
  pianoDastyano: CardInstance | null;
  player: PlayerState;
  ai: PlayerState;
  pendingTargeting: PendingTargeting | null;
  pendingChoice: PendingModalChoice | null;
  winner: 'player' | 'ai' | 'draw' | null;
  winReason: string | null;
  logs: LogEntry[];
  lastEventBanner: string | null;
  trollEvent?: { id: string; by: TurnOwner };
  galassiaWinEvent?: { id: string; winner: TurnOwner };
}
