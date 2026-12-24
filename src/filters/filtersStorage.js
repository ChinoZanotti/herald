import { DEFAULT_FILTERS, OPTIONS, matchingNations, sameFilters } from './filters.js'

// Prefijo propio: en GitHub Pages el origen se comparte con otros sitios del mismo usuario.
export const FILTERS_KEY = 'herald:filters:v2'
// v1 no tenía niveles: se lee para no perder lo elegido y se borra al guardar por primera vez.
export const OLD_FILTERS_KEY = 'herald:filters:v1'

const V1_MISSING = { complexity: OPTIONS.complexity, aggression: OPTIONS.aggression }

const validGroup = (group, ids) =>
  Array.isArray(ids) && ids.length > 0 && ids.every((id) => OPTIONS[group].includes(id))

// Lo guardado no es confiable: se valida por lista blanca. Devuelve un objeto nuevo, sin copiar
// claves desconocidas, o null si algo no cuadra o no deja ninguna nación.
export function validFilters(saved) {
  const groups = Object.keys(OPTIONS)
  if (typeof saved?.tradeRoutes !== 'boolean' || !groups.every((group) => validGroup(group, saved[group]))) return null
  const filters = { tradeRoutes: saved.tradeRoutes }
  for (const group of groups) filters[group] = OPTIONS[group].filter((id) => saved[group].includes(id))
  return matchingNations(filters).length > 0 ? filters : null
}

export function parseFilters(text, missing = {}) {
  try {
    return validFilters({ ...missing, ...JSON.parse(text) }) ?? DEFAULT_FILTERS
  } catch {
    // No es JSON: valores por defecto.
  }
  return DEFAULT_FILTERS
}

// localStorage puede no estar disponible (modo privado, permisos): la app funciona igual, sin recordar.
export function loadFilters() {
  try {
    const text = localStorage.getItem(FILTERS_KEY)
    return text === null ? parseFilters(localStorage.getItem(OLD_FILTERS_KEY), V1_MISSING) : parseFilters(text)
  } catch {
    return DEFAULT_FILTERS
  }
}

export function clearFilters() {
  try {
    localStorage.removeItem(FILTERS_KEY)
    localStorage.removeItem(OLD_FILTERS_KEY)
  } catch {
    // Sin permiso: tampoco había nada guardado.
  }
}

export function saveFilters({ boxes, tradeRoutes, complexity, aggression }) {
  const filters = { boxes, tradeRoutes, complexity, aggression }
  // Los valores de fábrica no se guardan (y limpian un dato corrupto): así "Clear data" sabe, sin
  // leer el navegador, si queda algo.
  if (sameFilters(filters, DEFAULT_FILTERS)) {
    clearFilters()
    return
  }
  try {
    if (sameFilters(loadFilters(), filters)) return
    localStorage.setItem(FILTERS_KEY, JSON.stringify(filters))
    localStorage.removeItem(OLD_FILTERS_KEY)
  } catch {
    // Sin espacio o sin permiso: no se recuerda.
  }
}
