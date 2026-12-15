import React, { useState } from 'react';
import {
  BookOpen,
  Crown,
  Droplets,
  Flower2,
  Home,
  Library,
  RotateCcw,
  Scale,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  ALL_CARD_IDS,
  CARD_DEFINITIONS,
  TARGET_SYNERGY_POINTS,
  TOTAL_DECK_CARDS,
} from '../data/cards';
import { formatCoins, type MatchCoinRewardBreakdown } from '../data/shop';
import {
  CardCategory,
  CardId,
  CardInstance,
  GameState,
  PendingModalChoice,
  PlantStack,
  ScoreBreakdown,
} from '../types/game';
import { GameCard } from './GameCard';
import { PlantSlot } from './PlantSlot';
import { CoinIcon } from './ProfileCosmetics';

interface InspectModalProps {
  cards: CardId[];
  initialIndex?: number;
  onClose: () => void;
}

export const CardInspectModal: React.FC<InspectModalProps> = ({
  cards,
  initialIndex = 0,
  onClose,
}) => {
  const [activeIdx, setActiveIdx] = useState(initialIndex);
  const activeCardId = cards[activeIdx] ?? cards[0];
  if (!activeCardId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col items-center gap-3 max-w-md w-full animate-card-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between px-2">
          {cards.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {cards.map((cid, idx) => (
                <button
                  key={`${cid}_${idx}`}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    idx === activeIdx
                      ? 'bg-[#d99b26] text-[#1c1309] font-semibold'
                      : 'bg-[#2a1d11] text-[#f0dec0] hover:bg-[#3d2b1a]'
                  }`}
                >
                  {cid === 'galassia_bulbonica' ? '???' : CARD_DEFINITIONS[cid].name}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-xs text-[#e8d9be]">Ispezione Carta</span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi ispezione"
            className="w-9 h-9 rounded-lg bg-[#2a1d11] border border-[#b8893f]/50 text-[#f5e7c8] flex items-center justify-center hover:bg-[#422e1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c050]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <GameCard
          cardId={activeCardId}
          variant="full"
          mysteryMode={activeCardId === 'galassia_bulbonica'}
        />
      </div>
    </div>
  );
};

export const RulesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="wood-frame rounded-[16px] p-2.5 max-w-2xl w-full max-h-[88vh] flex flex-col animate-card-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[10px] border border-[#5e3d20] flex flex-col max-h-[calc(88vh-20px)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-[#e9d9b8] border-b border-[#c9b38c]">
            <div className="flex items-center gap-2.5 text-[#2d1e10]">
              <BookOpen className="w-5 h-5 text-[#7a4b14]" />
              <h2 className="font-display font-bold text-lg sm:text-xl">
                Regole del Gioco — Sintonia e Terra
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi regole"
              className="w-9 h-9 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto botanical-scroll space-y-4 text-[#2c2015] text-[14px] leading-relaxed">
            <section className="space-y-1">
              <h3 className="font-display font-bold text-base text-[#5a3614]">
                1. Obiettivo e Semi d’Oro
              </h3>
              <p>
                Il mazzo conta <strong>{TOTAL_DECK_CARDS} carte</strong>. Inizi con{' '}
                <strong>5 carte</strong>. Vince chi arriva per primo a{' '}
                <strong>{TARGET_SYNERGY_POINTS} Punti Sintonia</strong> (o chi ha più punti a mazzo
                finito). Ogni giocata frutta Semi d’Oro; a fine partita ottieni{' '}
                <strong>+200</strong> per la vittoria o <strong>-500</strong> per la sconfitta (mai
                sotto 0).
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="font-display font-bold text-base text-[#5a3614]">
                2. Il Ciclo del Bulbo
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>La Radice (+1 PT):</strong> ancora e protegge un Bulbo.
                </li>
                <li>
                  <strong>Il Bulbo (1 PT):</strong> base di ogni pianta.
                </li>
                <li>
                  <strong>Il Germoglio (+2 PT):</strong> cresce su un Bulbo libero.
                </li>
                <li>
                  <strong>Il Giglio (5 PT totali):</strong> sboccia sul Germoglio e fa pescare 1
                  carta.
                </li>
              </ul>
            </section>

            <section className="space-y-1">
              <h3 className="font-display font-bold text-base text-[#5a3614]">
                3. Flusso del Turno
              </h3>
              <ol className="list-decimal pl-5 space-y-1">
                <li>
                  <strong>Pesca:</strong> tocca il mazzo per pescare 1 carta.
                </li>
                <li>
                  <strong>Azione:</strong> gioca fino a <strong>2 carte</strong> dalla mano.
                </li>
                <li>
                  <strong>Fine Turno:</strong> scarta l’eccesso oltre 6 carte e premi{' '}
                  <strong>Termina Turno</strong>.
                </li>
              </ol>
            </section>

            <section className="space-y-1">
              <h3 className="font-display font-bold text-base text-[#5a3614]">
                4. Difese, Ambiente e Strutture
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Piano Dastyano / Edificio / Gradiente:</strong> il Piano raddoppia i
                  Bulbi e vieta la Schiuma; <strong>L’Edificio (+3 PT)</strong> protegge dalla
                  Schiuma; <strong>Il Gradiente</strong> dà +1 PT per ogni stadio diverso presente
                  in campo e fa pescare 1 carta.
                </li>
                <li>
                  <strong>Schiuma, Crosta, Raggio e Silicone:</strong> la Schiuma rimuove un
                  Germoglio avversario o fa pescare 2 carte; <strong>La Crosta (+2 PT)</strong>{' '}
                  protegge lasciando crescere; <strong>Il Raggio (+1 PT)</strong> brucia piante non
                  protette; <strong>Il Silicone (+2 PT)</strong> sigilla totalmente una tua pianta.
                </li>
                <li>
                  <strong>Placca, Cartongesso, Plug, Trapano e Nuove Opere di Dasti:</strong> Placca
                  (+2 PT) e Cartongesso (+2 PT) proteggono da furti; <strong>Il Plug (+2 PT)</strong>{' '}
                  fa pescare 1 carta; <strong>La Pedana del Dasti (+2 PT)</strong> dà +1 PT extra
                  per ogni Giglio fiorito; <strong>La Marmitta del Dasti (+1 PT)</strong> fa pescare
                  1 carta e dona <strong>+1 Azione extra</strong> nel turno;{' '}
                  <strong>La Galleria del Dasti (+3 PT)</strong> protegge le Radici dal Trapano e
                  recupera 1 Bulbo dagli scarti. <strong>Il Trapano</strong> abbatte
                  strutture/difese non al Silicone.
                </li>
                <li>
                  <strong>Carte Ultra-Rare &amp; Token Supremo:</strong>{' '}
                  <strong>Il Teorema di Dasti</strong> (1 su 40 pescate) ruba tutte le piante
                  avversarie; <strong>Il Seme Eterno</strong> (1 su 100 pescate) genera un Giglio
                  radicato (+6 PT), +3 PT bonus e fa pescare 2 carte;{' '}
                  <strong>Il Token del Dasti</strong> (raro <strong>1 su 137 mila</strong>!) genera
                  un Giglio al Silicone (+8 PT), +6 PT bonus, +1 Azione extra e fa pescare 2 carte.
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DeckGalleryModal: React.FC<{
  onSelectInspect: (cardId: CardId) => void;
  onClose: () => void;
}> = ({ onSelectInspect, onClose }) => {
  const [filter, setFilter] = useState<'Tutte' | CardCategory>('Tutte');
  const [searchQuery, setSearchQuery] = useState('');

  const categories: Array<'Tutte' | CardCategory> = [
    'Tutte',
    'Ciclo del Bulbo',
    'Elemento',
    'Ambiente',
    'Personaggio',
    'Carta Coppia',
    'Oggetto',
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleIds = ALL_CARD_IDS.filter((id) => {
    const matchesCategory = filter === 'Tutte' || CARD_DEFINITIONS[id].category === filter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const def = CARD_DEFINITIONS[id];
    return (
      def.name.toLowerCase().includes(normalizedQuery) ||
      def.category.toLowerCase().includes(normalizedQuery) ||
      (id === 'galassia_bulbonica' && normalizedQuery.includes('???'))
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="wood-frame rounded-[16px] p-2.5 max-w-5xl w-full max-h-[90vh] flex flex-col animate-card-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="parchment-surface rounded-[10px] border border-[#5e3d20] flex flex-col max-h-[calc(90vh-20px)] overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-[#e9d9b8] border-b border-[#c9b38c]">
            <div className="flex items-center gap-2.5 text-[#2d1e10] min-w-0">
              <Library className="w-5 h-5 text-[#7a4b14] shrink-0" />
              <h2 className="font-display font-bold text-base sm:text-lg truncate">
                Erbario ({ALL_CARD_IDS.length} Tipi · {TOTAL_DECK_CARDS} Carte)
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi galleria"
              className="w-11 h-11 rounded-lg bg-[#3a2614] text-[#f7dca1] flex items-center justify-center hover:bg-[#4e341c] shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search bar + category tabs */}
          <div className="px-4 sm:px-5 py-2.5 bg-[#efe2c6] border-b border-[#d4be96] space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7a6144] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca carta per nome..."
                className="w-full min-h-[38px] pl-9 pr-8 py-1.5 rounded-lg bg-[#faf4e8] border border-[#c5ab7f] text-xs sm:text-sm text-[#2a1d12] placeholder:text-[#8c7355] focus:outline-none focus:ring-2 focus:ring-[#d99b26]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Pulisci ricerca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6e5234] hover:text-[#2a1d12] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    filter === cat
                      ? 'bg-[#3a2614] text-[#f7dca1]'
                      : 'bg-[#e3d1ae] text-[#46321e] hover:bg-[#d8c196]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 overflow-y-auto botanical-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 justify-items-center bg-[#1e2d22]/95">
            {visibleIds.length === 0 ? (
              <div className="col-span-full py-12 text-center text-sm text-[#c7d6be]">
                Nessuna carta trovata per «{searchQuery.trim()}».
              </div>
            ) : (
              visibleIds.map((id) => {
                const isMystery = id === 'galassia_bulbonica';
                return (
                  <div key={id} className="flex flex-col items-center gap-1.5">
                    <div
                      onClick={() => onSelectInspect(id)}
                      className="cursor-pointer transition-transform duration-300 hover:-translate-y-1.5"
                    >
                      <GameCard cardId={id} variant="full" mysteryMode={isMystery} />
                    </div>
                    <span className="text-xs text-[#e5d5b5]">
                      {isMystery ? (
                        <span className="text-[#e7a6ff] font-bold tracking-widest">???</span>
                      ) : id === 'token_dasti' ? (
                        <span className="text-[#7cf6ff] font-bold">
                          Token Supremo · 1 su 137 mila
                        </span>
                      ) : id === 'seme_eterno' ? (
                        <span className="text-[#ffe38a] font-bold">
                          Mitica suprema · 1 su 100 pescate
                        </span>
                      ) : id === 'teorema_dasti' ? (
                        <span className="text-[#a6fff1] font-semibold">
                          Olografica rara · 1 su 40 pescate
                        </span>
                      ) : (
                        <>
                          Copie nel mazzo:{' '}
                          <strong className="font-mono-num">
                            {CARD_DEFINITIONS[id].copiesInDeck}
                          </strong>
                        </>
                      )}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ChoiceActionModalProps {
  choice: PendingModalChoice;
  gameState: GameState;
  onCancel: () => void;
  onSchiumaDraw: (handCardUid: string) => void;
  onSchiumaTargetMode: (handCardUid: string) => void;
  onMarioPickDiscard: (handCardUid: string, discardCard: CardInstance) => void;
  onMarioPickBulbTarget: (
    handCardUid: string,
    discardCardUid: string,
    plantId: string
  ) => void;
  onBilanciaEqualize: (handCardUid: string) => void;
  onBilanciaSwapMode: (handCardUid: string) => void;
  onCadeiDastiSelectPlant: (handCardUid: string, plantId: string) => void;
}

export const ChoiceActionModal: React.FC<ChoiceActionModalProps> = ({
  choice,
  gameState,
  onCancel,
  onSchiumaDraw,
  onSchiumaTargetMode,
  onMarioPickDiscard,
  onMarioPickBulbTarget,
  onBilanciaEqualize,
  onBilanciaSwapMode,
  onCadeiDastiSelectPlant,
}) => {
  const pianoActive = Boolean(gameState.pianoDastyano);
  const dastiCount = gameState.player.characters.filter((c) => c.cardId === 'dasti').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="wood-frame rounded-[16px] p-2.5 max-w-lg w-full animate-card-enter">
        <div className="parchment-surface rounded-[10px] border border-[#5e3d20] p-5 space-y-4">
          {choice.type === 'SCHIUMA_CHOICE' && (
            <>
              <div className="flex items-center gap-2 text-[#254b4d]">
                <Droplets className="w-5 h-5" />
                <h3 className="font-display font-bold text-lg">La Schiuma — Scegli Effetto</h3>
              </div>
              <p className="text-sm text-[#3b2c1d]">
                Puoi usare La Schiuma per rimuovere un Germoglio avversario dal campo, oppure
                giocarla su di te per pescare 2 carte.
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={!choice.canTargetField}
                  onClick={() => onSchiumaTargetMode(choice.handCardUid)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium text-left border transition-colors ${
                    choice.canTargetField
                      ? 'bg-[#254b4d] text-[#f1faf9] border-[#5ba39f] hover:bg-[#2f5f61]'
                      : 'bg-[#d8cbb0] text-[#786a56] border-[#bfa984] cursor-not-allowed'
                  }`}
                >
                  Rimuovi un Germoglio avversario
                  {!choice.canTargetField && ' (Nessun bersaglio valido sul campo)'}
                </button>
                <button
                  type="button"
                  onClick={() => onSchiumaDraw(choice.handCardUid)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-left bg-[#3a2614] text-[#f7dca1] border border-[#b8893f] hover:bg-[#4e341c] transition-colors"
                >
                  Gioca su di te e pesca 2 carte dal mazzo
                </button>
              </div>
            </>
          )}

          {choice.type === 'MARIO_DISCARD_PICK' && (
            <>
              <div className="flex items-center gap-2 text-[#5a3622]">
                <Sparkles className="w-5 h-5" />
                <h3 className="font-display font-bold text-lg">
                  Mario — Recupera dagli Scarti
                </h3>
              </div>
              <p className="text-sm text-[#3b2c1d]">
                Scegli un Bulbo o un Germoglio dalla pila degli scarti da mettere subito nel tuo
                giardino.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto botanical-scroll p-1">
                {choice.eligibleDiscardCards.map((card) => (
                  <button
                    key={card.uid}
                    type="button"
                    onClick={() => onMarioPickDiscard(choice.handCardUid, card)}
                    className="p-2.5 rounded-lg bg-[#e6d5b3] border border-[#7c5328] hover:border-[#d99b26] hover:bg-[#efe1c4] text-left transition-colors"
                  >
                    <div className="font-display font-bold text-sm text-[#2d1e10]">
                      {CARD_DEFINITIONS[card.cardId].name}
                    </div>
                    <div className="text-xs text-[#61472c] mt-0.5">
                      {CARD_DEFINITIONS[card.cardId].badgeText}
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {choice.type === 'MARIO_SPROUT_TARGET' && (
            <>
              <div className="flex items-center gap-2 text-[#2d522f]">
                <Flower2 className="w-5 h-5" />
                <h3 className="font-display font-bold text-lg">
                  Scegli dove innestare il Germoglio
                </h3>
              </div>
              <p className="text-sm text-[#3b2c1d]">
                Seleziona uno dei tuoi Bulbi liberi per ricevere il Germoglio recuperato da Mario.
              </p>
              <div className="flex flex-wrap gap-3 justify-center py-2 bg-[#1c2b20] rounded-lg p-3">
                {gameState.player.plants
                  .filter((p) => choice.validOwnPlantIds.includes(p.id))
                  .map((plant) => (
                    <PlantSlot
                      key={plant.id}
                      plant={plant}
                      pianoActive={pianoActive}
                      marioDastiActive={gameState.player.marioDastiActive}
                      dastiCount={dastiCount}
                      ownerHasPlacca={gameState.player.placche.length > 0}
                      isValidTarget
                      onSelectTarget={() =>
                        onMarioPickBulbTarget(
                          choice.handCardUid,
                          choice.chosenDiscardCardUid,
                          plant.id
                        )
                      }
                    />
                  ))}
              </div>
            </>
          )}

          {choice.type === 'BILANCIA_CHOICE' && (
            <>
              <div className="flex items-center gap-2 text-[#463a24]">
                <Scale className="w-5 h-5" />
                <h3 className="font-display font-bold text-lg">La Bilancia — Scegli Equilibrio</h3>
              </div>
              <p className="text-sm text-[#3b2c1d]">
                Puoi pareggiare il numero di carte in mano con Avversario oppure scambiare una tua
                pianta non fiorita con una sua pianta in crescita non protetta.
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onBilanciaEqualize(choice.handCardUid)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-left bg-[#3a2614] text-[#f7dca1] border border-[#b8893f] hover:bg-[#4e341c] transition-colors"
                >
                  Pareggia le mani (pesca fino al valore più alto tra i due)
                </button>
                <button
                  type="button"
                  disabled={!choice.canSwapGrowth}
                  onClick={() => onBilanciaSwapMode(choice.handCardUid)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium text-left border transition-colors ${
                    choice.canSwapGrowth
                      ? 'bg-[#2c4e34] text-[#f1faf1] border-[#6ca853] hover:bg-[#376141]'
                      : 'bg-[#d8cbb0] text-[#786a56] border-[#bfa984] cursor-not-allowed'
                  }`}
                >
                  Scambia una pianta in crescita non fiorita
                  {!choice.canSwapGrowth && ' (Scambio non disponibile ora)'}
                </button>
              </div>
            </>
          )}

          {choice.type === 'CADEI_DASTI_GIVE_PLANT' && (
            <>
              <div className="flex items-center gap-2 text-[#632929]">
                <Shield className="w-5 h-5" />
                <h3 className="font-display font-bold text-lg">
                  Cadei e Dasti — Scegli la pianta da passare
                </h3>
              </div>
              <p className="text-sm text-[#3b2c1d]">
                Guadagni +2 PT e peschi 3 carte, ma devi passare una tua pianta all’avversario (e
                riceverne una sua).
              </p>
              <div className="flex flex-wrap gap-3 justify-center py-3 bg-[#1c2b20] rounded-lg">
                {gameState.player.plants.map((plant) => (
                  <PlantSlot
                    key={plant.id}
                    plant={plant}
                    pianoActive={pianoActive}
                    marioDastiActive={gameState.player.marioDastiActive}
                    dastiCount={dastiCount}
                    ownerHasPlacca={gameState.player.placche.length > 0}
                    isValidTarget
                    onSelectTarget={() =>
                      onCadeiDastiSelectPlant(choice.handCardUid, plant.id)
                    }
                  />
                ))}
              </div>
            </>
          )}

          <div className="flex justify-end pt-2 border-t border-[#d8c5a0]">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-[#e3d1ae] text-[#3a2614] hover:bg-[#d5bf94]"
            >
              Annulla
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface VictoryModalProps {
  winner: 'player' | 'ai' | 'draw';
  winReason: string;
  playerScore: ScoreBreakdown;
  aiScore: ScoreBreakdown;
  turnNumber: number;
  opponentName?: string;
  coinReward?: MatchCoinRewardBreakdown | null;
  isAdmin?: boolean;
  actionLabel?: string;
  onNewGame: () => void;
  onReturnMenu?: () => void;
  onOpenShop?: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  winner,
  winReason,
  playerScore,
  aiScore,
  turnNumber,
  opponentName = 'Avversario',
  coinReward,
  isAdmin = false,
  actionLabel = 'Nuova Partita',
  onNewGame,
  onReturnMenu,
  onOpenShop,
}) => {
  const headline =
    winner === 'player'
      ? 'Vittoria del Giardino!'
      : winner === 'ai'
      ? `Vince ${opponentName}`
      : 'Sintonia in Parità!';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-sm">
      <div className="wood-frame rounded-[18px] p-2 sm:p-3 max-w-xl w-full max-h-[92dvh] flex flex-col animate-card-enter">
        <div className="parchment-surface rounded-[12px] border border-[#5e3d20] p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto botanical-scroll">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-12 h-12 rounded-full bg-[#3a2614] text-[#f7dca1] border-2 border-[#d99b26] flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#2a1d12]">{headline}</h2>
            <p className="text-xs sm:text-sm text-[#4e3823] max-w-md">{winReason}</p>
            <div className="text-xs text-[#6d543a]">
              Partita conclusa al Turno {turnNumber}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Il Tuo Giardino', score: playerScore, isWinner: winner === 'player' },
              { title: opponentName, score: aiScore, isWinner: winner === 'ai' },
            ].map((side) => (
              <div
                key={side.title}
                className={`rounded-lg p-3.5 border ${
                  side.isWinner
                    ? 'bg-[#f4e7c6] border-[#b8893f]'
                    : 'bg-[#ede0c3] border-[#cbb48c]'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#cbb48c] pb-2 mb-2">
                  <span className="font-display font-bold text-sm text-[#2a1d12]">
                    {side.title}
                  </span>
                  <span className="font-mono-num font-bold text-lg text-[#6d451c]">
                    {side.score.total} PT
                  </span>
                </div>
                <dl className="space-y-1 text-xs text-[#3b2c1d]">
                  <div className="flex justify-between">
                    <dt>Piante &amp; Ciclo</dt>
                    <dd className="font-mono-num">{side.score.plantsPts} PT</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Bonus Gigli (Dasti)</dt>
                    <dd className="font-mono-num">{side.score.dastiBonusPts} PT</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Personaggi</dt>
                    <dd className="font-mono-num">{side.score.charactersPts} PT</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Strutture &amp; Oggetti</dt>
                    <dd className="font-mono-num">{side.score.objectsPts} PT</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Bonus Coppia</dt>
                    <dd className="font-mono-num">{side.score.instantBonusPts} PT</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          {coinReward && (
            <div className="rounded-xl px-4 py-3.5 bg-[#f4e5c0] border border-[#c99b44] space-y-2 animate-card-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#3a2614]">
                  <CoinIcon className="w-5 h-5 shrink-0" />
                  <span className="font-display font-bold text-sm">Bilancio Semi d’Oro</span>
                </div>
                <span
                  className={`font-mono-num font-bold text-base ${
                    coinReward.netMatchDelta >= 0 ? 'text-[#21592b]' : 'text-[#8c271c]'
                  }`}
                >
                  {coinReward.netMatchDelta >= 0
                    ? `+${coinReward.netMatchDelta}`
                    : coinReward.netMatchDelta}{' '}
                  Semi netti
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11.5px] font-mono-num pt-1 border-t border-[#d4ba84]">
                <div className="rounded-md bg-[#faf2dc] px-2.5 py-1.5 text-[#4e3823]">
                  <div className="text-[10px] opacity-80">Giocate</div>
                  <div className="font-bold text-[#2f633a]">+{coinReward.actionCoins}</div>
                </div>
                <div className="rounded-md bg-[#faf2dc] px-2.5 py-1.5 text-[#4e3823]">
                  <div className="text-[10px] opacity-80">Esito Finale</div>
                  <div
                    className={`font-bold ${
                      coinReward.outcomeDelta > 0
                        ? 'text-[#21592b]'
                        : coinReward.outcomeDelta < 0
                        ? 'text-[#8c271c]'
                        : 'text-[#5c4329]'
                    }`}
                  >
                    {coinReward.outcomeDelta > 0
                      ? `+${coinReward.outcomeDelta}`
                      : coinReward.outcomeDelta}
                  </div>
                </div>
                <div className="rounded-md bg-[#2a1d11] px-2.5 py-1.5 text-[#ffe08a]">
                  <div className="text-[10px] text-[#d6be8a]">Saldo Attuale</div>
                  <div className="font-bold">
                    {formatCoins(coinReward.finalBalance, isAdmin)}
                  </div>
                </div>
              </div>
              {typeof coinReward.passXpGained === 'number' && coinReward.passXpGained > 0 && (
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#d4ba84] text-xs">
                  <span className="inline-flex items-center gap-1.5 font-display font-bold text-[#3a2614]">
                    <Crown className="w-4 h-4 text-[#b37412]" />
                    Bulbo Pass
                    {typeof coinReward.newPassLevel === 'number' &&
                      typeof coinReward.prevPassLevel === 'number' &&
                      coinReward.newPassLevel > coinReward.prevPassLevel && (
                        <span className="px-1.5 py-0.5 rounded bg-[#2c4e34] text-[#b4f5a8] text-[10px]">
                          Livello {coinReward.newPassLevel}!
                        </span>
                      )}
                  </span>
                  <span className="font-mono-num font-bold text-[#2d6238]">
                    +{coinReward.passXpGained} PE
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onNewGame}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#2c4e34] text-[#faf5e6] border border-[#78a363] font-medium text-sm hover:bg-[#386242] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {actionLabel}
            </button>
            {onReturnMenu && (
              <button
                type="button"
                onClick={onReturnMenu}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#e3d1ae] text-[#3a2614] border border-[#b8893f]/75 font-medium text-sm hover:bg-[#d5bf94] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Menu
              </button>
            )}
            {onOpenShop && (
              <button
                type="button"
                onClick={onOpenShop}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#523519] text-[#fbe3a6] border border-[#b8893f]/75 font-medium text-sm hover:bg-[#664220] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#ffd773]" />
                Shop
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
