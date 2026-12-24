import { matchingNations } from '../filters/filters.js'
import { DEFAULT_DIFFICULTY } from '../solo/difficulty.js'

// Partida de 1 a 4 jugadores. Lógica pura: el azar llega resuelto (naciones ya barajadas).
//   config = { count, mode, difficulty, campaignDifficulty, each, filters, names }  lo que se elige en
//            "Players & nations". La dificultad de Solo y la de la campaña van aparte: sus niveles no son los mismos
//   game   = { mode, filters, players: [{ options, nation }], first }  el reparto, en orden de mesa
// `mode` del reparto es 'group' (de 2 a 4) o, con 1 jugador, el de la configuración: 'solo' (contra el Bot;
// suma `bot`, su nación, y `difficulty`) o 'practice' (suma `turn` y `finished`: ver practice.js).
// `each` es cuántas naciones recibe cada jugador: 1, o 2 para elegir una. `options` son las que
// recibió y `nation` la suya, o null hasta que elige.
// `names` tiene siempre un lugar por asiento posible, '' si no se escribió nada. Es de la mesa, no
// del reparto: corregir un nombre no obliga a repartir de nuevo.
// `first` es el índice de quien empieza, o null hasta que se sortea.
// `checklist` es lo marcado al preparar la mesa, si se usó (ver src/checklist/).
// Los filtros son los de la partida, separados de los del sorteo de la portada. La cantidad de
// jugadores es la que el reglamento prepara (p. 13); con 1, Solo (p. 28) o Practice Mode (p. 24).
export const MIN_PLAYERS = 1
export const DEFAULT_PLAYERS = 2
export const MAX_PLAYERS = 4
export const MAX_EACH = 2
export const MAX_NAME_LENGTH = 24

export const NO_NAMES = Object.freeze(Array(MAX_PLAYERS).fill(''))

export const SOLO_MODES = ['solo', 'practice']

// La campaña se elige en el mismo lugar, pero no es un reparto: va aparte (ver src/campaign/).
export const CONFIG_MODES = [...SOLO_MODES, 'campaign']

// Configuración la primera vez.
export const newConfig = (filters) => ({
  count: DEFAULT_PLAYERS,
  mode: 'solo',
  difficulty: DEFAULT_DIFFICULTY,
  campaignDifficulty: DEFAULT_DIFFICULTY,
  each: 1,
  filters,
  names: NO_NAMES,
})

const againstBot = ({ count, mode }) => count === 1 && mode === 'solo'

// Naciones que hacen falta: las de cada jugador y, en Solo, una para el Bot.
const nationsNeeded = (config) => config.count * config.each + (againstBot(config) ? 1 : 0)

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

// Cuántas naciones faltan para el reparto, sin repetir. 0 si alcanzan.
export function missingNations(config) {
  return Math.max(0, nationsNeeded(config) - matchingNations(config.filters).length)
}

// Lo que recibe un jugador: con una sola nación no hay nada que elegir.
const seat = (options) => ({ options, nation: options.length === 1 ? options[0] : null })

// Lo propio de cada modo al empezar.
function newMode(config, shuffledNations) {
  if (config.count > 1) return { mode: 'group' }
  if (!againstBot(config)) return { mode: 'practice', turn: null, finished: false }
  return { mode: 'solo', bot: shuffledNations[config.each], difficulty: config.difficulty }
}

export function dealGame(config, shuffledNations) {
  const { count, each, filters } = config
  if (shuffledNations.length < nationsNeeded(config)) throw new Error('No alcanzan las naciones para repartir')
  const players = Array.from({ length: count }, (_, i) => seat(shuffledNations.slice(i * each, (i + 1) * each)))
  return { ...newMode(config, shuffledNations), filters, players, first: null }
}

// Índice del jugador al que le toca elegir, en orden de mesa; -1 si ya tienen todos.
export const nextPicker = (game) => game.players.findIndex(({ nation }) => nation === null)

const replacePlayer = (game, index, player) => ({
  ...game,
  players: game.players.map((current, i) => (i === index ? player : current)),
})

// Naciones que pueden salir al volver a sortear: las de los filtros que no se repartieron a nadie, tampoco al Bot.
export function redrawPool({ filters, players, bot }) {
  const dealt = [...players.flatMap(({ options }) => options), bot]
  return matchingNations(filters).filter((nation) => !dealt.includes(nation))
}

// Si alcanzan para darle a un jugador tantas como recibió.
export const canRedraw = (game) => redrawPool(game).length >= game.players[0].options.length

// Le da a un jugador naciones nuevas, de `shuffledPool` (redrawPool ya barajado). Si eran dos,
// vuelve a elegir. No toca a los demás ni al jugador inicial.
export function redrawNation(game, index, shuffledPool) {
  return replacePlayer(game, index, seat(shuffledPool.slice(0, game.players[index].options.length)))
}

// Lo mismo para el Bot, que recibe siempre una.
export const redrawBot = (game, shuffledPool) => ({ ...game, bot: shuffledPool[0] })

// Al jugador y al Bot a la vez.
export const redrawBoth = (game, shuffledPool) =>
  redrawBot(redrawNation(game, 0, shuffledPool), shuffledPool.slice(game.players[0].options.length))

// Devuelve a un jugador lo que tenía en otro momento de la misma partida.
export const restorePlayer = (game, index, previous) => replacePlayer(game, index, previous.players[index])

// Elige para un jugador la nación con ese id, entre las suyas. Con null, vuelve a quedar sin elegir.
export function pickNation(game, index, id) {
  const player = game.players[index]
  return replacePlayer(game, index, { ...player, nation: player.options.find((nation) => nation.id === id) ?? null })
}
