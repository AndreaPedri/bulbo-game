import type { CardDefinition, CardId, CardInstance } from '../types/game.ts';

export const TARGET_SYNERGY_POINTS = 20;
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
      'Si gioca sopra un tuo Bulbo in campo. Fa crescere la pianta verso la fioritura e aggiunge +2 Punti Sintonia.',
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
      'Si gioca sopra un tuo Germoglio. Completa la pianta: vale 5 Punti Sintonia totali e ti fa pescare 1 carta extra.',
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
      'Scegli: rimuovi e scarta un Germoglio avversario dal tavolo, oppure giocala su di te per pescare 2 carte. Vietata se è attivo Il Piano Dastyano.',
    shortHint: 'Scarta un Germoglio nemico o pesca 2 carte.',
    flavorText:
      '«Bolle leggere come vetro soffiato sciolgono ogni crescita non protetta.»',
    copiesInDeck: 5,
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
    code: '14/23',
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
  cartongesso: {
    id: 'cartongesso',
    code: '15/23',
    name: 'Il Cartongesso',
    category: 'Oggetto',
    subtype: 'Parete Leggera',
    badgeText: '+2 PT',
    rarity: 'Comune',
    effectTitle: 'Riparo Rapido',
    ruleText:
      'Resta davanti al tuo giardino: vale +2 PT e protegge le tue piante da Cadei e La Bilancia, ma può essere sfondato da Il Trapano.',
    shortHint: '+2 PT e protegge da furti e scambi.',
    flavorText: '«Un pannello leggero che ripara il giardino senza pesare.»',
    copiesInDeck: 2,
  },
  gradiente: {
    id: 'gradiente',
    code: '16/23',
    name: 'Il Gradiente',
    category: 'Elemento',
    subtype: 'Scala Cromatica',
    badgeText: 'Armonia',
    rarity: 'Raro',
    effectTitle: 'Fioritura Progressiva',
    ruleText:
      'Guadagni +1 PT per ogni stadio diverso presente nel tuo giardino (Bulbo, Germoglio, Giglio — minimo +1 PT, massimo +3 PT) e peschi 1 carta.',
    shortHint: '+1/+3 PT per stadi in campo e pesca 1 carta.',
    flavorText: '«Dal verde tenero al bianco puro, ogni sfumatura conta.»',
    copiesInDeck: 2,
  },
  trapano: {
    id: 'trapano',
    code: '17/23',
    name: 'Il Trapano',
    category: 'Oggetto',
    subtype: 'Punta d’Acciaio',
    badgeText: 'Fora',
    rarity: 'Raro',
    effectTitle: 'Breccia Netta',
    ruleText:
      'Distrugge e scarta una struttura avversaria (Cartongesso, Edificio, Placca, Plug, Pedana o Galleria) oppure rimuove una Radice, Crosta o Germoglio non sigillato dal Silicone.',
    shortHint: 'Fora strutture o protezioni avversarie.',
    flavorText: '«Nessun muro resiste quando serve far passare nuova luce.»',
    copiesInDeck: 2,
  },
  edificio: {
    id: 'edificio',
    code: '18/23',
    name: 'L’Edificio',
    category: 'Ambiente',
    subtype: 'Serra in Muratura',
    badgeText: '+3 PT',
    rarity: 'Raro',
    effectTitle: 'Dimora Stabile',
    ruleText:
      'Richiede almeno 1 pianta nel tuo giardino. Vale +3 PT e protegge tutte le tue piante da La Schiuma avversaria (vulnerabile a Il Trapano).',
    shortHint: 'Richiede 1 pianta: +3 PT e riparo da La Schiuma.',
    flavorText: '«Mura solide dove i gigli sbocciano al riparo dal vento.»',
    copiesInDeck: 2,
  },
  silicone: {
    id: 'silicone',
    code: '19/23',
    name: 'Il Silicone',
    category: 'Elemento',
    subtype: 'Sigillo Elastico',
    badgeText: '+2 PT',
    rarity: 'Comune',
    effectTitle: 'Sigillo Totale',
    ruleText:
      'Applicalo su una tua pianta: aggiunge +2 PT e la rende immune a Schiuma, Cadei, Bilancia, Raggio e Trapano.',
    shortHint: '+2 PT e sigillo totale su una tua pianta.',
    flavorText: '«Chiude ogni fessura e custodisce il germoglio per sempre.»',
    copiesInDeck: 2,
  },
  teorema_dasti: {
    id: 'teorema_dasti',
    code: '20/24',
    name: 'Il Teorema di Dasti',
    category: 'Carta Coppia',
    subtype: 'Olografica · 1 su 40 Pescate',
    badgeText: 'Ruba Tutto',
    rarity: 'Raro',
    effectTitle: 'Legge Suprema della Serra',
    ruleText:
      'Carta leggendaria rarissima (1 possibilità su 40 ad ogni pescata). Quando la giochi, rubi TUTTE le piante piazzate nel giardino avversario e le sposti nel tuo!',
    shortHint: 'Ruba tutte le piante dal giardino avversario!',
    flavorText:
      '«Ogni radice e ogni giglio obbediscono all’equazione aurea tracciata da Dasti.»',
    copiesInDeck: 0,
  },
  raggio: {
    id: 'raggio',
    code: '21/23',
    name: 'Il Raggio',
    category: 'Elemento',
    subtype: 'Fascio Solare',
    badgeText: 'Colpo +1',
    rarity: 'Non Comune',
    effectTitle: 'Vampata Botanica',
    ruleText:
      'Colpisce una pianta avversaria non protetta (no Radice, Crosta, Silicone o Placca): ne brucia Germoglio e Giglio (o il Bulbo se è nudo) e guadagni +1 PT.',
    shortHint: 'Brucia crescita nemica non protetta (+1 PT).',
    flavorText: '«Troppa luce in un solo punto trasforma il rigoglio in cenere dorata.»',
    copiesInDeck: 2,
  },
  crosta: {
    id: 'crosta',
    code: '22/23',
    name: 'La Crosta',
    category: 'Elemento',
    subtype: 'Corteccia Minerale',
    badgeText: '+2 PT',
    rarity: 'Comune',
    effectTitle: 'Guscio di Terracotta',
    ruleText:
      'Si applica su una tua pianta in campo: aggiunge +2 PT e la protegge da Schiuma, Cadei, Bilancia e Il Raggio senza bloccarne la crescita (vulnerabile a Il Trapano).',
    shortHint: 'Protegge una tua pianta (+2 PT) lasciandola crescere.',
    flavorText: '«Terra indurita dal sole che abbraccia lo stelo come una corazza.»',
    copiesInDeck: 3,
  },
  plug: {
    id: 'plug',
    code: '23/24',
    name: 'Il Plug',
    category: 'Oggetto',
    subtype: 'Innesco Rapido',
    badgeText: '+2 PT',
    rarity: 'Non Comune',
    effectTitle: 'Connessione Vitale',
    ruleText:
      'Resta davanti al tuo giardino: vale +2 PT e ti fa pescare subito 1 carta dal mazzo (può essere scollegato da Il Trapano).',
    shortHint: '+2 PT davanti al giardino e pesca 1 carta.',
    flavorText: '«Un innesto preciso collega la serra al battito vivo del sottobosco.»',
    copiesInDeck: 2,
  },
  seme_eterno: {
    id: 'seme_eterno',
    code: '24/24',
    name: 'Il Seme Eterno',
    category: 'Ciclo del Bulbo',
    subtype: 'Mitica Suprema · 1 su 100 Pescate',
    badgeText: 'Genesi +9 PT',
    rarity: 'Mitico',
    effectTitle: 'Giglio Primordiale della Sintonia',
    ruleText:
      'La carta più rara del gioco (1 possibilità su 100 ad ogni pescata). Fa sbocciare istantaneamente un Giglio completo con Radice nel tuo giardino (+6 PT), aggiunge +3 PT bonus e ti fa pescare 2 carte!',
    shortHint: 'Crea un Giglio radicato (+6 PT), +3 PT bonus e pesca 2 carte!',
    flavorText:
      '«Custodito nel cuore d’ambra della serra: dove cade, la terra fiorisce all’istante.»',
    copiesInDeck: 0,
  },
  bulbo_inutile: {
    id: 'bulbo_inutile',
    code: '00/25',
    name: 'Il Bulbo Inutile',
    category: 'Ciclo del Bulbo',
    subtype: 'Bulbo Prosciugato',
    badgeText: '0 PT',
    rarity: 'Comune',
    effectTitle: 'Inutilità Totale',
    ruleText:
      'Non fa assolutamente nulla e non può essere giocato. Resta in mano finché non viene scartato.',
    shortHint: 'Non fa assolutamente nulla.',
    flavorText:
      '«Quando Mario si trasforma in Archive, i bulbi avversari perdono ogni scintilla.»',
    copiesInDeck: 0,
  },
  galassia_bulbonica: {
    id: 'galassia_bulbonica',
    code: '30/30',
    name: 'La Galassia Bulbonica',
    category: 'Ambiente',
    subtype: 'Mitica Suprema · Galassia',
    badgeText: 'VINCI',
    rarity: 'Mitico',
    effectTitle: 'Ascensione Galattica',
    ruleText:
      'La carta più rara dell’intero gioco: piazzandola trasformi tutta la serra nella Galassia Bulbonica e vinci immediatamente la partita!',
    shortHint: 'Piazzandola vinci immediatamente la partita!',
    flavorText:
      '«Oltre la terra e le stelle sboccia l’infinita Galassia Bulbonica.»',
    copiesInDeck: 0,
  },
  pedana_dasti: {
    id: 'pedana_dasti',
    code: '26/30',
    name: 'La Pedana del Dasti',
    category: 'Oggetto',
    subtype: 'Base Rialzata',
    badgeText: '+2 PT',
    rarity: 'Non Comune',
    effectTitle: 'Palco di Sintonia',
    ruleText:
      'Resta davanti al tuo giardino: vale +2 PT e ogni tuo Giglio fiorito ottiene +1 PT bonus finché è in campo (vulnerabile a Il Trapano).',
    shortHint: '+2 PT davanti al giardino e +1 PT extra per ogni Giglio.',
    flavorText:
      '«Sollevati di un palmo verso il vetro, i gigli catturano l’ultimo raggio d’ambra.»',
    copiesInDeck: 2,
  },
  marmitta_dasti: {
    id: 'marmitta_dasti',
    code: '27/30',
    name: 'La Marmitta del Dasti',
    category: 'Oggetto',
    subtype: 'Scarico Turbo',
    badgeText: '+1 Azione',
    rarity: 'Raro',
    effectTitle: 'Spinta Botanica',
    ruleText:
      'Accende il turbo nella serra: guadagni +1 PT bonus immediato, peschi 1 carta dal mazzo e ottieni +1 Azione extra in questo turno!',
    shortHint: '+1 PT bonus, pesca 1 carta e +1 Azione extra!',
    flavorText:
      '«Un soffio dorato di linfa compressa accelera ogni fioritura del giardino.»',
    copiesInDeck: 2,
  },
  galleria_dasti: {
    id: 'galleria_dasti',
    code: '28/30',
    name: 'La Galleria del Dasti',
    category: 'Ambiente',
    subtype: 'Tunnel Sotterraneo',
    badgeText: '+3 PT',
    rarity: 'Raro',
    effectTitle: 'Passaggio delle Radici',
    ruleText:
      'Resta davanti al tuo giardino: vale +3 PT, protegge le tue Radici da Il Trapano e recupera 1 Bulbo dagli scarti mettendolo subito in campo (se presente).',
    shortHint: '+3 PT, protegge le Radici e recupera 1 Bulbo dagli scarti.',
    flavorText:
      '«Sotto le aiuole corre un corridoio segreto dove nessun bulbo va mai perduto.»',
    copiesInDeck: 2,
  },
  token_dasti: {
    id: 'token_dasti',
    code: '29/30',
    name: 'Il Token del Dasti',
    category: 'Oggetto',
    subtype: 'Token Supremo · 1 su 137 mila',
    badgeText: 'TOKEN',
    rarity: 'Mitico',
    effectTitle: 'Medaglione della Vittoria',
    ruleText:
      'Raro 1 su 137 mila! La reliquia trovabile più rara del gioco: dona +6 PT bonus immediati, crea un Giglio radicato e sigillato dal Silicone (+8 PT), +1 Azione extra e pesca 2 carte!',
    shortHint: 'Raro 1 su 137 mila: +6 PT, Giglio Sigillato (+8 PT), +1 Azione e pesca 2!',
    flavorText:
      '«Forgiato come un leggendario medaglione d’oro e smeraldo: chi lo trova in partita riscrive il destino.»',
    copiesInDeck: 0,
  },
};

export const ALL_CARD_IDS: CardId[] = [
  'bulbo',
  'radice',
  'germoglio',
  'giglio',
  'schiuma',
  'piano_dastyano',
  'mario',
  'dasti',
  'cadei',
  'cadei_dasti',
  'mario_dasti',
  'placca',
  'bilancia',
  'cartongesso',
  'gradiente',
  'trapano',
  'edificio',
  'silicone',
  'teorema_dasti',
  'raggio',
  'crosta',
  'plug',
  'seme_eterno',
  'pedana_dasti',
  'marmitta_dasti',
  'galleria_dasti',
  'token_dasti',
  'galassia_bulbonica',
];

export const TEOREMA_DASTI_DRAW_PROBABILITY = 1 / 40;
export const SEME_ETERNO_DRAW_PROBABILITY = 1 / 100;
export const TOKEN_DASTI_DRAW_PROBABILITY = 1 / 237;

export const TOTAL_DECK_CARDS: number = ALL_CARD_IDS.reduce(
  (sum, id) => sum + CARD_DEFINITIONS[id].copiesInDeck,
  0
);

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
