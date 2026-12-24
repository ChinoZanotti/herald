import { matchingNations } from '../filters/filters.js'
import { validFilters } from '../filters/filtersStorage.js'
import { MAX_EACH, MAX_NAME_LENGTH, MAX_PLAYERS, MIN_PLAYERS, NO_NAMES } from './game.js'

// Prefijo propio: en GitHub Pages el origen se comparte con otros sitios del mismo usuario.
// Se guarda { count, each, filters, names, game: { filters, options: [[id]], nations: [id | null], first } | null }.
// Si cambia la forma de los datos, subir la versión de la clave.
export const GAME_KEY = 'herald:game:v3'
// v2 no tenía `each` ni `options`, y v1 tampoco nombres ni jugador inicial: se leen para no perder la
// partida y se borran al guardar.
export const OLD_GAME_KEYS = ['herald:game:v2', 'herald:game:v1']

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

// Reparto válido: de 2 a 4 jugadores con 1 o 2 naciones cada uno, todas distintas, conocidas y que
// sus filtros permitan. La de cada jugador es una de las suyas; solo falta si tiene dos para elegir.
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

  const allowed = matchingNations(filters)
  const players = dealt.map((own, i) => {
    const options = own.map((id) => allowed.find((nation) => nation.id === id))
    if (!options.every(Boolean)) return null
    const nation = options.find(({ id }) => id === picks[i]) ?? null
    const undecided = picks[i] === null && each > 1
    return nation || undecided ? { options, nation } : null
  })
  if (!players.every(Boolean)) return null
  const { first } = saved
  const validFirst = Number.isInteger(first) && first >= 0 && first < players.length
  return { filters, players, first: validFirst ? first : null }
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
        config: { count: saved.count, each, filters, names: validNames(saved.names) },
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

// Avisa cuando otra pestaña cambia lo guardado (`key` null: borró todo). Devuelve cómo dejar de escuchar.
export function watchGame(onChange) {
  const onStorage = (e) => {
    if (e.key === GAME_KEY || e.key === null) onChange(loadGame())
  }
  window.addEventListener('storage', onStorage)
  return () => window.removeEventListener('storage', onStorage)
}

// Sin configuración no hay nada que recordar: borra la clave.
export function saveGame(config, game) {
  try {
    if (config === null) {
      localStorage.removeItem(GAME_KEY)
      removeOld()
      return
    }
    const dealt = game && {
      filters: game.filters,
      options: game.players.map(({ options }) => options.map(({ id }) => id)),
      nations: game.players.map(({ nation }) => nation?.id ?? null),
      first: game.first,
    }
    localStorage.setItem(GAME_KEY, JSON.stringify({ ...config, game: dealt }))
    removeOld()
  } catch {
    // Sin espacio o sin permiso: no se recuerda.
  }
}
