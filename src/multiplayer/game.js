import { matchingNations } from '../filters/filters.js'

// Partida de 1 a 4 jugadores. Lógica pura: el azar llega resuelto (naciones ya barajadas).
//   config = { count, each, filters, names }                 lo que se elige en "Players & nations"
//   game   = { mode, filters, players: [{ options, nation }], first }  el reparto, en orden de mesa
// `mode` es 'group' (de 2 a 4) o 'practice' (1 jugador, que suma `turn` y `finished`: ver practice.js).
// `each` es cuántas naciones recibe cada jugador: 1, o 2 para elegir una. `options` son las que
// recibió y `nation` la suya, o null hasta que elige.
// `names` tiene siempre un lugar por asiento posible, '' si no se escribió nada. Es de la mesa, no
// del reparto: corregir un nombre no obliga a repartir de nuevo.
// `first` es el índice de quien empieza, o null hasta que se sortea.
// Los filtros son los de la partida, separados de los del sorteo de la portada. La cantidad de
// jugadores es la que el reglamento prepara (p. 13); con 1, Practice Mode (p. 24).
export const MIN_PLAYERS = 1
export const DEFAULT_PLAYERS = 2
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

// Lo que recibe un jugador: con una sola nación no hay nada que elegir.
const seat = (options) => ({ options, nation: options.length === 1 ? options[0] : null })

export function dealGame({ count, each, filters }, shuffledNations) {
  if (shuffledNations.length < count * each) throw new Error('No alcanzan las naciones para repartir')
  const players = Array.from({ length: count }, (_, i) => seat(shuffledNations.slice(i * each, (i + 1) * each)))
  const mode = count === 1 ? { mode: 'practice', turn: null, finished: false } : { mode: 'group' }
  return { ...mode, filters, players, first: null }
}

// Índice del jugador al que le toca elegir, en orden de mesa; -1 si ya tienen todos.
export const nextPicker = (game) => game.players.findIndex(({ nation }) => nation === null)

const replacePlayer = (game, index, player) => ({
  ...game,
  players: game.players.map((current, i) => (i === index ? player : current)),
})

// Naciones que pueden salir al volver a sortear: las de los filtros que no se repartieron a nadie.
export function redrawPool({ filters, players }) {
  const dealt = players.flatMap(({ options }) => options)
  return matchingNations(filters).filter((nation) => !dealt.includes(nation))
}

// Si alcanzan para darle a un jugador tantas como recibió.
export const canRedraw = (game) => redrawPool(game).length >= game.players[0].options.length

// Le da a un jugador naciones nuevas, de `shuffledPool` (redrawPool ya barajado). Si eran dos,
// vuelve a elegir. No toca a los demás ni al jugador inicial.
export function redrawNation(game, index, shuffledPool) {
  return replacePlayer(game, index, seat(shuffledPool.slice(0, game.players[index].options.length)))
}

// Devuelve a un jugador lo que tenía en otro momento de la misma partida.
export const restorePlayer = (game, index, previous) => replacePlayer(game, index, previous.players[index])

// Elige para un jugador la nación con ese id, entre las suyas. Con null, vuelve a quedar sin elegir.
export function pickNation(game, index, id) {
  const player = game.players[index]
  return replacePlayer(game, index, { ...player, nation: player.options.find((nation) => nation.id === id) ?? null })
}
