import type { CardDefinition, CardId, CardInstance } from '../types/game.ts';

export const TARGET_SYNERGY_POINTS = 16;
export const MAX_HAND_SIZE = 6;
export const INITIAL_HAND_SIZE = 5;
export const ACTIONS_PER_TURN = 2;

export const CARD_DEFINITIONS: Record<CardId, CardDefinition> = {
  bulbo: {
    id: 'bulbo',
    code: '01/54',
    name: 'Il Bulbo',
    category: 'Ciclo del Bulbo',
    subtype: 'Base della Pianta',
    badgeText: '1 PT',
    rarity: 'Comune',
    effectTitle: 'Radicamento Vitale',
    ruleText:
      'Pianta un nuovo Bulbo nel tuo giardino (vale 1 Punto Sintonia). È la base indispensabile per far crescere Germogli e Gigli.',
    shortHint: 'Crea una nuova pianta base (1 PT).',
    flavorText:
      '«Nel silenzio della terra scura dorme già il profumo del domani.»',
    copiesInDeck: 11,
  },
  radice: {
    id: 'radice',
    code: '02/54',
    name: 'La Radice',
    category: 'Ciclo del Bulbo',
    subtype: 'Ancoraggio Sotterraneo',
    badgeText: '+1 PT',
    rarity: 'Comune',
    effectTitle: 'Presa Profonda',
    ruleText:
      'Si gioca sotto un tuo Bulbo in campo. Protegge quella pianta dagli effetti negativi degli avversari e aggiunge +1 Punto Sintonia.',
    shortHint: 'Protegge una pianta e aggiunge +1 PT.',
    flavorText:
      '«Ciò che si intreccia nell’ombra non teme il vento della superficie.»',
    copiesInDeck: 6,
  },
  germoglio: {
    id: 'germoglio',
    code: '03/54',
    name: 'Il Germoglio',
    category: 'Ciclo del Bulbo',
    subtype: 'Crescita Verde',
    badgeText: '+2 PT',
    rarity: 'Comune',
    effectTitle: 'Slancio verso il Sole',
    ruleText:
      'Si gioca sopra un tuo Bulbo in campo privo di Membrana. Fa crescere la pianta verso la fioritura e aggiunge +2 Punti Sintonia.',
    shortHint: 'Cresce sopra un tuo Bulbo (+2 PT).',
    flavorText:
      '«Due foglioline tenere bastano a rompere la quiete del muschio.»',
    copiesInDeck: 8,
  },
  giglio: {
    id: 'giglio',
    code: '04/54',
    name: 'Il Giglio',
    category: 'Ciclo del Bulbo',
    subtype: 'Fioritura Completa',
    badgeText: '5 PT',
    rarity: 'Raro',
    effectTitle: 'Corona di Sintonia',
    ruleText:
      'Si gioca sopra un tuo Germoglio privo di Membrana. Completa la pianta: vale 5 Punti Sintonia totali e ti fa pescare 1 carta extra.',
    shortHint: 'Completa la pianta (5 PT tot.) e pesca 1 carta.',
    flavorText:
      '«Quando il calice d’avorio si apre, l’intera serra trattiene il respiro.»',
    copiesInDeck: 5,
    imagePath: '/src/assets/images/card_giglio_bloom_1796918929825.jpg',
  },
  schiuma: {
    id: 'schiuma',
    code: '05/54',
    name: 'La Schiuma',
    category: 'Elemento',
    subtype: 'Azione · Flusso Iridescente',
    badgeText: 'Azione',
    rarity: 'Comune',
    effectTitle: 'Onda Purificatrice',
    ruleText:
      'Scegli: rimuovi e scarta un Germoglio avversario o una Membrana dal tavolo, oppure giocala su di te per pescare 2 carte. Vietata se è attivo Il Piano Dastyano.',
    shortHint: 'Scarta Germoglio/Membrana o pesca 2 carte.',
    flavorText:
      '«Bolle leggere come vetro soffiato sciolgono ogni sigillo troppo rigido.»',
    copiesInDeck: 5,
  },
  membrana: {
    id: 'membrana',
    code: '06/54',
    name: 'La Membrana',
    category: 'Elemento',
    subtype: 'Difesa · Velo Botanico',
    badgeText: 'Scudo',
    rarity: 'Non Comune',
    effectTitle: 'Guscio di Quiete',
    ruleText:
      'Si applica a una pianta in gioco: finché è attiva, non può essere colpita da carte avversarie, ma non può crescere finché non viene rimossa.',
    shortHint: 'Protegge una pianta ma ne blocca la crescita.',
    flavorText:
      '«Una cupola di rugiada sospesa custodisce la linfa, fermando il tempo.»',
    copiesInDeck: 4,
  },
  piano_dastyano: {
    id: 'piano_dastyano',
    code: '07/54',
    name: 'Il Piano Dastyano',
    category: 'Ambiente',
    subtype: 'Serra Centrale',
    badgeText: '×2 Bulbi',
    rarity: 'Raro',
    effectTitle: 'Regola della Serra d’Oro',
    ruleText:
      'Resta al centro del tavolo (sostituisce un Piano precedente). Tutti i Bulbi raddoppiano il loro valore in Punti Sintonia, ma nessuno può giocare carte «Schiuma».',
    shortHint: 'Raddoppia il valore dei Bulbi, vieta La Schiuma.',
    flavorText:
      '«Sotto i vetri ambrati di Dasti la luce nutre i bulbi e placa ogni spuma.»',
    copiesInDeck: 2,
    imagePath: '/src/assets/images/card_piano_dastyano_1796918927893.jpg',
  },
  mario: {
    id: 'mario',
    code: '08/54',
    name: 'Mario',
    category: 'Personaggio',
    subtype: '16 anni · Amante dei Bulbi',
    badgeText: '+1 PT',
    rarity: 'Raro',
    effectTitle: 'Mani nella Terra',
    ruleText:
      'Vale +1 Punto Sintonia nel tuo giardino. Quando lo giochi, cerca un Bulbo o un Germoglio nella pila degli scarti e mettilo subito in campo.',
    shortHint: '+1 PT e recupera un Bulbo o Germoglio dagli scarti.',
    flavorText:
      '«Nessun bulbo dimenticato resta mai indietro finché Mario ha le mani sporche di terra.»',
    copiesInDeck: 2,
    imagePath: '/src/assets/images/card_mario_portrait_1796918928483.jpg',
  },
  dasti: {
    id: 'dasti',
    code: '09/54',
    name: 'Dasti',
    category: 'Personaggio',
    subtype: '30 anni · Esperto di Sintonia',
    badgeText: '+1 PT',
    rarity: 'Raro',
    effectTitle: 'Armonia dei Gigli',
    ruleText:
      'Vale +1 Punto Sintonia base. Finché è nel tuo giardino, ogni tuo Giglio fiorito vale +2 Punti Sintonia bonus aggiuntivi.',
    shortHint: '+1 PT base e +2 PT extra per ogni tuo Giglio.',
    flavorText:
      '«La vera sintonia non forza il fiore: ne accorda il respiro alla luce.»',
    copiesInDeck: 2,
    imagePath: '/src/assets/images/card_dasti_portrait_1796918929099.jpg',
  },
  cadei: {
    id: 'cadei',
    code: '10/54',
    name: 'Cadei (Francy)',
    category: 'Personaggio',
    subtype: 'L’Imprevisto del Giardino',
    badgeText: '+1 PT',
    rarity: 'Raro',
    effectTitle: 'Colpo di Vento Birichino',
    ruleText:
      'Vale +1 Punto Sintonia base. Quando la giochi, puoi rubare un Germoglio (non fiorito e non protetto) all’avversario e spostarlo su un tuo Bulbo libero.',
    shortHint: '+1 PT e ruba un Germoglio avversario su un tuo Bulbo.',
    flavorText:
      '«Un sorriso tra le felci e il germoglio più bello ha già cambiato vaso.»',
    copiesInDeck: 2,
    imagePath: '/src/assets/images/card_cadei_portrait_1796918929196.jpg',
  },
  cadei_dasti: {
    id: 'cadei_dasti',
    code: '11/54',
    name: 'Cadei e Dasti',
    category: 'Carta Coppia',
    subtype: 'Sintonia e Intrigo',
    badgeText: '+2 PT',
    rarity: 'Raro',
    effectTitle: 'Scambio di Giardini',
    ruleText:
      'Guadagni +2 Punti Sintonia e peschi 3 carte. Inoltre, entrambi i giocatori passano una propria pianta (completa o in crescita) all’avversario.',
    shortHint: '+2 PT, pesca 3 carte e scambia una pianta.',
    flavorText:
      '«Tra una regola perfetta e un gioco astuto, i sentieri dei due giardini si incrociano.»',
    copiesInDeck: 1,
  },
  mario_dasti: {
    id: 'mario_dasti',
    code: '12/54',
    name: 'Mario e Dasti',
    category: 'Carta Coppia',
    subtype: 'Il Legame Più Forte',
    badgeText: '+3 PT',
    rarity: 'Raro',
    effectTitle: 'Fioritura Unisona',
    ruleText:
      'Giocabile solo se hai già almeno un Giglio fiorito in campo. Guadagni +3 Punti Sintonia immediati e raddoppi i punti di tutte le tue piante complete.',
    shortHint: 'Richiede 1 Giglio: +3 PT e raddoppia le piante complete.',
    flavorText:
      '«L’entusiasmo di chi pianta e la saggezza di chi ascolta fioriscono insieme.»',
    copiesInDeck: 1,
  },
  placca: {
    id: 'placca',
    code: '13/54',
    name: 'La Placca',
    category: 'Oggetto',
    subtype: 'Protezione ed Encomio',
    badgeText: '+2 PT',
    rarity: 'Non Comune',
    effectTitle: 'Sigillo «Sintonia e Terra»',
    ruleText:
      'Resta a protezione del tuo giardino: nessun avversario può rubare o distruggere le tue carte Ciclo del Bulbo. Aggiunge +2 Punti Sintonia.',
    shortHint: 'Protegge il giardino dai furti/distruzioni (+2 PT).',
    flavorText:
      '«Sul bronzo inciso resta scolpito l’antico patto tra la mano e il suolo.»',
    copiesInDeck: 2,
  },
  bilancia: {
    id: 'bilancia',
    code: '14/54',
    name: 'La Bilancia',
    category: 'Oggetto',
    subtype: 'Equilibrio e Scambio',
    badgeText: 'Scambio',
    rarity: 'Non Comune',
    effectTitle: 'Ago d’Equilibrio',
    ruleText:
      'Scegli: entrambi i giocatori pareggiano le carte in mano pescando fino al valore più alto, oppure scambiate una pianta in crescita non fiorita.',
    shortHint: 'Pareggia le mani o scambia una crescita non fiorita.',
    flavorText:
      '«Un bulbo e un giglio trovano pace soltanto quando i piatti smettono di oscillare.»',
    copiesInDeck: 3,
  },
};

export const ALL_CARD_IDS: CardId[] = [
  'bulbo',
  'radice',
  'germoglio',
  'giglio',
  'schiuma',
  'membrana',
  'piano_dastyano',
  'mario',
  'dasti',
  'cadei',
  'cadei_dasti',
  'mario_dasti',
  'placca',
  'bilancia',
];

export function createShuffledDeck(): CardInstance[] {
  const deck: CardInstance[] = [];
  let counter = 1;

  for (const id of ALL_CARD_IDS) {
    const def = CARD_DEFINITIONS[id];
    for (let i = 0; i < def.copiesInDeck; i++) {
      deck.push({
        uid: `${id}_${counter++}_${Math.random().toString(36).slice(2, 6)}`,
        cardId: id,
      });
    }
  }

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}
