import { matchingNations } from '../filters/filters.js'

// Partida multijugador. Lógica pura: el azar llega resuelto (naciones ya barajadas).
//   config = { count, each, filters, names }                 lo que se elige en "Players & nations"
//   game   = { filters, players: [{ options, nation }], first }  el reparto, en orden de mesa
// `each` es cuántas naciones recibe cada jugador: 1, o 2 para elegir una. `options` son las que
// recibió y `nation` la suya, o null hasta que elige.
// `names` tiene siempre un lugar por asiento posible, '' si no se escribió nada. Es de la mesa, no
// del reparto: corregir un nombre no obliga a repartir de nuevo.
// `first` es el índice de quien empieza, o null hasta que se sortea.
// Los filtros son los de la partida, separados de los del sorteo de la portada. La cantidad de
// jugadores es la que el reglamento prepara (p. 13).
export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 4
export const MAX_EACH = 2
export const MAX_NAME_LENGTH = 24

export const NO_NAMES = Object.freeze(Array(MAX_PLAYERS).fill(''))

export const defaultName = (index) => `Player ${index + 1}`

export const playerName = (names, index) => names[index].trim() || defaultName(index)

// Índices de los nombres escritos que ya usa otro jugador, sin distinguir mayúsculas. De dos
// iguales se marca el segundo, salvo que el otro sea el nombre por defecto de un campo vacío.
export function repeatedNames({ count, names }) {
  const shown = names.slice(0, count).map((_, index) => playerName(names, index).toLowerCase())
  const typed = (index) => names[index].trim() !== ''
  return shown.flatMap((name, index) =>
    typed(index) && shown.some((other, j) => other === name && j !== index && (j < index || !typed(j))) ? [index] : [],
  )
}

// Nombres para mostrar en la mesa. Un repetido (se puede volver sin corregirlo) usa el de por
// defecto: dos iguales no dirían a quién le tocó cada nación.
export function tableNames({ count, names }) {
  const repeated = repeatedNames({ count, names })
  return names.slice(0, count).map((_, i) => (repeated.includes(i) ? defaultName(i) : playerName(names, i)))
}

// Cuántas naciones faltan para que cada jugador tenga las suyas, sin repetir. 0 si alcanzan.
export function missingNations({ count, each, filters }) {
  return Math.max(0, count * each - matchingNations(filters).length)
}

export function dealGame({ count, each, filters }, shuffledNations) {
  if (shuffledNations.length < count * each) throw new Error('No alcanzan las naciones para repartir')
  const players = Array.from({ length: count }, (_, i) => {
    const options = shuffledNations.slice(i * each, (i + 1) * each)
    return { options, nation: each === 1 ? options[0] : null }
  })
  return { filters, players, first: null }
}

// Índice del jugador al que le toca elegir, en orden de mesa; -1 si ya tienen todos.
export const nextPicker = (game) => game.players.findIndex(({ nation }) => nation === null)

// Elige para un jugador la nación con ese id, entre las suyas. Con null, vuelve a quedar sin elegir.
export function pickNation(game, index, id) {
  const pick = ({ options }) => options.find((nation) => nation.id === id) ?? null
  return { ...game, players: game.players.map((player, i) => (i === index ? { ...player, nation: pick(player) } : player)) }
}
