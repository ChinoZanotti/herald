import { matchingNations } from '../filters/filters.js'

// Partida multijugador. Lógica pura: el azar llega resuelto (naciones ya barajadas).
//   config = { count, filters }              lo que se elige en "Players & nations"
//   game   = { filters, players: [{ nation }] }  el reparto, en orden de mesa
// Los filtros son los de la partida, separados de los del sorteo de la portada. La cantidad de
// jugadores es la que el reglamento prepara (p. 13).
export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 4

export const playerName = (index) => `Player ${index + 1}`

// Cuántas naciones faltan para que cada jugador tenga la suya, sin repetir. 0 si alcanzan.
export function missingNations({ count, filters }) {
  return Math.max(0, count - matchingNations(filters).length)
}

export function dealGame({ count, filters }, shuffledNations) {
  if (shuffledNations.length < count) throw new Error('No alcanzan las naciones para repartir')
  return { filters, players: shuffledNations.slice(0, count).map((nation) => ({ nation })) }
}
