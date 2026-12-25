import { validChecklist } from '../checklist/checklistState.js'
import { validFilters } from '../filters/filtersStorage.js'
import { nationById } from '../game/deck.js'
import { PRACTICE_TURNS } from '../practice/practice.js'
import { DEFAULT_DIFFICULTY, isCampaignDifficulty, isDifficulty } from '../solo/difficulty.js'
import { CONFIG_MODES, MAX_EACH, MAX_NAME_LENGTH, MAX_PLAYERS, MIN_PLAYERS, NO_NAMES, SOLO_MODES } from './game.js'

// Prefijo propio: en GitHub Pages el origen se comparte con otros sitios del mismo usuario.
// Se guarda { count, mode, difficulty, campaignDifficulty, each, filters, names, game } y `game` es null o
// { mode, filters, options: [[id]], nations: [id | null], first }. En Practice suma `turn` y `finished`;
// en Solo, `bot` (id) y `difficulty`. `checklist` está solo si se usó.
// Si cambia la forma de los datos, subir la versión de la clave.
export const GAME_KEY = 'herald:game:v5'
// v4 no tenía Solo, v3 no tenía `mode` (era siempre entre varios), v2 no tenía `each` ni `options`, y v1
// tampoco nombres ni jugador inicial: se leen para no perder la partida y se borran al guardar.
export const OLD_GAME_KEYS = ['herald:game:v4', 'herald:game:v3', 'herald:game:v2', 'herald:game:v1']

const removeOld = () => OLD_GAME_KEYS.forEach((key) => localStorage.removeItem(key))

const NOTHING = Object.freeze({ config: null, game: null })

const validEach = (each) => Number.isInteger(each) && each >= 1 && each <= MAX_EACH

const validCount = (count) => Number.isInteger(count) && count >= MIN_PLAYERS && count <= MAX_PLAYERS

// Si algún nombre no cuadra se descartan todos: son opcionales.
const validNames = (names) =>
  Array.isArray(names) &&
  names.length === MAX_PLAYERS &&
  names.every((name) => typeof name === 'string' && name.length <= MAX_NAME_LENGTH)
    ? [...names]
    : NO_NAMES

const validDifficulty = (difficulty) => (isDifficulty(difficulty) ? difficulty : DEFAULT_DIFFICULTY)

// Antes de Solo, 1 jugador era siempre Practice.
const validSoloMode = (mode, count) => {
  if (CONFIG_MODES.includes(mode)) return mode
  return count === 1 ? 'practice' : 'solo'
}

// Lo propio de cada modo, o null si no corresponde a esa cantidad de jugadores. La nación del Bot no
// puede repetir las del jugador. Un turno inválido vuelve a la preparación; no
// puede haber turno sin una nación elegida.
function validMode({ mode = 'group', turn, finished, bot: botId, difficulty }, players) {
  if (mode === 'group') return players.length > 1 ? { mode } : null
  if (!SOLO_MODES.includes(mode) || players.length !== 1) return null
  if (mode === 'solo') {
    const bot = nationById(botId)
    if (!bot || players[0].options.includes(bot)) return null
    return { mode, bot, difficulty: validDifficulty(difficulty) }
  }
  const started = players[0].nation !== null && Number.isInteger(turn) && turn >= 1 && turn <= PRACTICE_TURNS
  return { mode, turn: started ? turn : null, finished: started && finished === true }
}

// Reparto válido: de 1 a 4 jugadores con 1 o 2 naciones cada uno, todas distintas y conocidas. No
// se comparan con los filtros: corregir un dato de una nación en la app no puede borrar una partida. La de cada jugador es una de las suyas; solo falta si tiene dos para elegir.
function validGame(saved) {
  const filters = validFilters(saved?.filters)
  const picks = saved?.nations
  if (!filters || !Array.isArray(picks) || !validCount(picks.length)) return null
  const dealt = saved.options ?? picks.map((id) => [id])
  if (!Array.isArray(dealt) || dealt.length !== picks.length || !dealt.every(Array.isArray)) return null
  const each = dealt[0].length
  if (!validEach(each) || !dealt.every((ids) => ids.length === each)) return null
  const ids = dealt.flat()
  if (new Set(ids).size < ids.length) return null

  const players = dealt.map((own, i) => {
    const options = own.map(nationById)
    if (!options.every(Boolean)) return null
    const nation = options.find(({ id }) => id === picks[i]) ?? null
    const undecided = picks[i] === null && each > 1
    return nation || undecided ? { options, nation } : null
  })
  if (!players.every(Boolean)) return null
  const mode = validMode(saved, players)
  if (!mode) return null
  const { first } = saved
  const validFirst = Number.isInteger(first) && first >= 0 && first < players.length
  const checklist = validChecklist(saved.checklist)
  return { ...mode, filters, players, first: validFirst ? first : null, ...(checklist && { checklist }) }
}

// Lo guardado no es confiable: se valida por lista blanca y se arma todo de nuevo desde los datos
// de la app. Si solo falla el reparto, se conserva la configuración.
export function parseGame(text) {
  try {
    const saved = JSON.parse(text)
    const filters = validFilters(saved?.filters)
    if (filters && validCount(saved.count)) {
      const each = validEach(saved.each) ? saved.each : 1
      return {
        config: {
          count: saved.count,
          mode: validSoloMode(saved.mode, saved.count),
          difficulty: validDifficulty(saved.difficulty),
          // Antes de Supreme Ruler era la misma que la de Solo.
          campaignDifficulty: isCampaignDifficulty(saved.campaignDifficulty)
            ? saved.campaignDifficulty
            : validDifficulty(saved.difficulty),
          each,
          filters,
          names: validNames(saved.names),
        },
        game: validGame(saved.game),
      }
    }
  } catch {
    // No es JSON: como si no hubiera nada.
  }
  return NOTHING
}

// localStorage puede no estar disponible: la app funciona igual, sin recordar.
export function loadGame() {
  try {
    // La primera que valide: una clave nueva corrupta no tapa una vieja sana.
    for (const key of [GAME_KEY, ...OLD_GAME_KEYS]) {
      const saved = parseGame(localStorage.getItem(key))
      if (saved.config) return saved
    }
  } catch {
    // Sin acceso: como si no hubiera nada.
  }
  return NOTHING
}

// Avisa cuando otra pestaña cambia lo guardado (`key` null: borró todo). Una clave vieja solo cuenta si no
// hay una nueva: al pasar los datos también se borra. Devuelve cómo dejar de escuchar.
export function watchGame(onChange) {
  const onStorage = (e) => {
    const old = OLD_GAME_KEYS.includes(e.key) && localStorage.getItem(GAME_KEY) === null
    if (e.key === GAME_KEY || e.key === null || old) onChange(loadGame())
  }
  window.addEventListener('storage', onStorage)
  return () => window.removeEventListener('storage', onStorage)
}

// Lo que se guarda, y lo que lleva el archivo de "Export data": las naciones, solo por id.
export function packGame(config, game) {
  const dealt = game && {
    mode: game.mode,
    filters: game.filters,
    options: game.players.map(({ options }) => options.map(({ id }) => id)),
    nations: game.players.map(({ nation }) => nation?.id ?? null),
    first: game.first,
    turn: game.turn,
    finished: game.finished,
    bot: game.bot?.id,
    difficulty: game.difficulty,
    checklist: game.checklist,
  }
  return { ...config, game: dealt }
}

// Sin configuración no hay nada que recordar: borra la clave.
export function saveGame(config, game) {
  try {
    if (config === null) {
      localStorage.removeItem(GAME_KEY)
      removeOld()
      return
    }
    localStorage.setItem(GAME_KEY, JSON.stringify(packGame(config, game)))
    removeOld()
  } catch {
    // Sin espacio o sin permiso: no se recuerda.
  }
}
