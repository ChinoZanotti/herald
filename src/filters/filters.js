import { Deck } from '../game/deck.js'

// Filtros del sorteo:
//   boxes, complexity, aggression: lo elegido de cada grupo de OPTIONS
//   tradeRoutes: si la partida usa Trade Routes
// Trade Routes es una regla de la partida: vale con cualquier caja y nunca suma naciones de una
// caja no elegida.
export const BOX_IDS = Object.freeze(['horizons', 'classics', 'legends'])

// Todas las opciones de cada grupo, en orden. Complejidad 6 es "5+".
export const OPTIONS = Object.freeze({
  boxes: BOX_IDS,
  complexity: Object.freeze([1, 2, 3, 4, 5, 6]),
  aggression: Object.freeze(['peaceful', 'mostly-peaceful', 'aggressive', 'ruthless']),
})

// Trade Routes empieza apagado: hace falta la caja Horizons y el reglamento sugiere jugar primero sin él
// (p. 26; decisión del usuario, 2026-12-24).
export const DEFAULT_FILTERS = Object.freeze({ ...OPTIONS, tradeRoutes: false })

export function matchingNations({ boxes, tradeRoutes, complexity, aggression }) {
  return Deck.filter(
    (nation) =>
      boxes.includes(nation.box) &&
      (tradeRoutes || !nation.tradeRoutes) &&
      complexity.includes(nation.complexity) &&
      aggression.includes(nation.aggression),
  )
}

// Prende o apaga una opción. Quedan siempre en el orden de OPTIONS, así que dos filtros iguales se
// comparan directo.
export function toggleOption(filters, group, option) {
  return { ...filters, [group]: OPTIONS[group].filter((id) => (id === option) !== filters[group].includes(id)) }
}

export function resetLevels(filters) {
  return { ...filters, complexity: OPTIONS.complexity, aggression: OPTIONS.aggression }
}

export function sameFilters(a, b) {
  return (
    a.tradeRoutes === b.tradeRoutes && Object.keys(OPTIONS).every((group) => a[group].join() === b[group].join())
  )
}

// ¿Los dos filtros dan el mismo mazo? (p. ej. Trade Routes sin Horizons no cambia las naciones)
export function sameNations(a, b) {
  const ids = (filters) => matchingNations(filters).map((nation) => nation.id).join()
  return ids(a) === ids(b)
}
