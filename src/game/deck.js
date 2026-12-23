// Las 30 naciones de Imperium: Horizons, Classics y Legends (ver rulebook/nations.md).
// Solo datos factuales; nunca texto ni arte del juego.
//   complexity:    1 a 5; 6 = más allá de 5 (se muestra "5+").
//   aggression:    clave de AGGRESSION (design-system/components/aggression.js).
//   tradeRoutes:   true si la nación exige jugar con Trade Routes. Se omite si no.
//   exhaustTokens: tokens de Exhaust sin Trade Routes, si no son los 5 habituales. Se omite si son 5.
const NATIONS = [
  // Horizons (14)
  { id: 'a-01', name: 'Abbasids', box: 'horizons', complexity: 2, aggression: 'peaceful', tradeRoutes: true },
  { id: 'a-02', name: 'Aksumites', box: 'horizons', complexity: 2, aggression: 'peaceful', tradeRoutes: true },
  { id: 'a-03', name: 'Cultists', box: 'horizons', complexity: 6, aggression: 'ruthless', exhaustTokens: 3 },
  { id: 'a-04', name: 'Guptas', box: 'horizons', complexity: 2, aggression: 'peaceful', tradeRoutes: true },
  { id: 'a-05', name: 'Inuit', box: 'horizons', complexity: 4, aggression: 'peaceful', exhaustTokens: 3 },
  { id: 'a-06', name: 'Japanese', box: 'horizons', complexity: 2, aggression: 'peaceful' },
  { id: 'a-07', name: 'Magyars', box: 'horizons', complexity: 1, aggression: 'ruthless' },
  { id: 'a-08', name: 'Martians', box: 'horizons', complexity: 5, aggression: 'mostly-peaceful' },
  { id: 'a-09', name: 'Mayans', box: 'horizons', complexity: 4, aggression: 'mostly-peaceful' },
  { id: 'a-10', name: 'Polynesians', box: 'horizons', complexity: 5, aggression: 'peaceful', exhaustTokens: 3 },
  { id: 'a-11', name: 'Sassanids', box: 'horizons', complexity: 4, aggression: 'aggressive', tradeRoutes: true },
  { id: 'a-12', name: 'Taino', box: 'horizons', complexity: 3, aggression: 'mostly-peaceful', exhaustTokens: 3 },
  { id: 'a-13', name: 'Tang', box: 'horizons', complexity: 3, aggression: 'peaceful', tradeRoutes: true },
  { id: 'a-14', name: 'Wagadou', box: 'horizons', complexity: 3, aggression: 'peaceful', tradeRoutes: true },
  // Classics (8)
  { id: 'b-01', name: 'Carthaginians', box: 'classics', complexity: 2, aggression: 'aggressive' },
  { id: 'b-02', name: 'Celts', box: 'classics', complexity: 2, aggression: 'ruthless' },
  { id: 'b-03', name: 'Greeks', box: 'classics', complexity: 3, aggression: 'aggressive' },
  { id: 'b-04', name: 'Macedonians', box: 'classics', complexity: 1, aggression: 'mostly-peaceful' },
  { id: 'b-05', name: 'Persians', box: 'classics', complexity: 1, aggression: 'aggressive' },
  { id: 'b-06', name: 'Romans', box: 'classics', complexity: 1, aggression: 'aggressive' },
  { id: 'b-07', name: 'Scythians', box: 'classics', complexity: 2, aggression: 'aggressive' },
  { id: 'b-08', name: 'Vikings', box: 'classics', complexity: 3, aggression: 'ruthless' },
  // Legends (8)
  { id: 'c-01', name: 'Arthurians', box: 'legends', complexity: 5, aggression: 'aggressive' },
  { id: 'c-02', name: 'Atlanteans', box: 'legends', complexity: 3, aggression: 'ruthless' },
  { id: 'c-03', name: 'Egyptians', box: 'legends', complexity: 3, aggression: 'aggressive' },
  { id: 'c-04', name: 'Mauryans', box: 'legends', complexity: 2, aggression: 'aggressive' },
  { id: 'c-05', name: 'Minoans', box: 'legends', complexity: 2, aggression: 'mostly-peaceful' },
  { id: 'c-06', name: 'Olmecs', box: 'legends', complexity: 4, aggression: 'mostly-peaceful' },
  { id: 'c-07', name: 'Qin', box: 'legends', complexity: 2, aggression: 'mostly-peaceful' },
  { id: 'c-08', name: 'Utopians', box: 'legends', complexity: 6, aggression: 'peaceful', exhaustTokens: 3 },
]

export const Deck = Object.freeze(NATIONS.map((nation) => Object.freeze(nation)))

// Naciones que se pueden jugar. Sin Trade Routes no se pueden elegir las que lo exigen.
export function playableNations({ tradeRoutes }) {
  return tradeRoutes ? Deck : Deck.filter((nation) => !nation.tradeRoutes)
}

const USUAL_EXHAUST_TOKENS = 5

// Tokens de Exhaust de una nación que no usa los habituales, o null si usa los habituales.
// Jugando con Trade Routes, todos los jugadores suman uno: 3 de 5 pasa a ser 4 de 6.
export function specialExhaust(nation, { tradeRoutes }) {
  if (!nation.exhaustTokens) return null
  const extra = tradeRoutes ? 1 : 0
  return { tokens: nation.exhaustTokens + extra, usual: USUAL_EXHAUST_TOKENS + extra }
}

// Fisher-Yates shuffle
export function shuffleDeck(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
