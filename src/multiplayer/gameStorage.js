import { matchingNations } from '../filters/filters.js'
import { validFilters } from '../filters/filtersStorage.js'
import { MAX_NAME_LENGTH, MAX_PLAYERS, MIN_PLAYERS, NO_NAMES } from './game.js'

// Prefijo propio: en GitHub Pages el origen se comparte con otros sitios del mismo usuario.
// Se guarda { count, filters, names, game: { filters, nations: [id], first } | null }. Si cambia la
// forma de los datos, subir la versión de la clave.
export const GAME_KEY = 'herald:game:v2'
// v1 no tenía nombres ni jugador inicial: se lee para no perder la partida y se borra al guardar.
export const OLD_GAME_KEY = 'herald:game:v1'

const NOTHING = Object.freeze({ config: null, game: null })

const validCount = (count) => Number.isInteger(count) && count >= MIN_PLAYERS && count <= MAX_PLAYERS

// Si algún nombre no cuadra se descartan todos: son opcionales.
const validNames = (names) =>
  Array.isArray(names) &&
  names.length === MAX_PLAYERS &&
  names.every((name) => typeof name === 'string' && name.length <= MAX_NAME_LENGTH)
    ? [...names]
    : NO_NAMES

// Reparto válido: de 2 a 4 naciones distintas y conocidas, que sus filtros permitan.
function validGame(saved) {
  const filters = validFilters(saved?.filters)
  const ids = saved?.nations
  if (!filters || !Array.isArray(ids) || !validCount(ids.length) || new Set(ids).size < ids.length) return null
  const allowed = matchingNations(filters)
  const nations = ids.map((id) => allowed.find((nation) => nation.id === id))
  if (!nations.every(Boolean)) return null
  const first = Number.isInteger(saved.first) && saved.first >= 0 && saved.first < ids.length ? saved.first : null
  return { filters, players: nations.map((nation) => ({ nation })), first }
}

// Lo guardado no es confiable: se valida por lista blanca y se arma todo de nuevo desde los datos
// de la app. Si solo falla el reparto, se conserva la configuración.
export function parseGame(text) {
  try {
    const saved = JSON.parse(text)
    const filters = validFilters(saved?.filters)
    if (filters && validCount(saved.count)) {
      return { config: { count: saved.count, filters, names: validNames(saved.names) }, game: validGame(saved.game) }
    }
  } catch {
    // No es JSON: como si no hubiera nada.
  }
  return NOTHING
}

// localStorage puede no estar disponible: la app funciona igual, sin recordar.
export function loadGame() {
  try {
    return parseGame(localStorage.getItem(GAME_KEY) ?? localStorage.getItem(OLD_GAME_KEY))
  } catch {
    return NOTHING
  }
}

// Sin configuración no hay nada que recordar: borra la clave.
export function saveGame(config, game) {
  try {
    if (config === null) {
      localStorage.removeItem(GAME_KEY)
      localStorage.removeItem(OLD_GAME_KEY)
      return
    }
    const dealt = game && {
      filters: game.filters,
      nations: game.players.map(({ nation }) => nation.id),
      first: game.first,
    }
    localStorage.setItem(GAME_KEY, JSON.stringify({ ...config, game: dealt }))
    localStorage.removeItem(OLD_GAME_KEY)
  } catch {
    // Sin espacio o sin permiso: no se recuerda.
  }
}
