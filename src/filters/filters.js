import { Deck } from '../game/deck.js'

// Filtros del sorteo: { boxes: ids de caja elegidos, tradeRoutes: si la partida usa Trade Routes }.
// Trade Routes es una regla de la partida: vale con cualquier caja y nunca suma naciones de una
// caja no elegida.
export const BOX_IDS = Object.freeze(['horizons', 'classics', 'legends'])

export const DEFAULT_FILTERS = Object.freeze({ boxes: BOX_IDS, tradeRoutes: true })

export function matchingNations({ boxes, tradeRoutes }) {
  return Deck.filter((nation) => boxes.includes(nation.box) && (tradeRoutes || !nation.tradeRoutes))
}

// Las cajas quedan siempre en el orden de BOX_IDS, así que dos filtros iguales se comparan directo.
export function toggleBox(filters, box) {
  const boxes = BOX_IDS.filter((id) => (id === box) !== filters.boxes.includes(id))
  return { ...filters, boxes }
}

export function sameFilters(a, b) {
  return a.tradeRoutes === b.tradeRoutes && a.boxes.join() === b.boxes.join()
}

// ¿Los dos filtros dan el mismo mazo? (p. ej. Trade Routes sin Horizons no cambia las naciones)
export function sameNations(a, b) {
  const ids = (filters) => matchingNations(filters).map((nation) => nation.id).join()
  return ids(a) === ids(b)
}
