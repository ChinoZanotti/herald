import { DEFAULT_FILTERS, OPTIONS, matchingNations, sameFilters } from './filters.js'

// Prefijo propio: en GitHub Pages el origen se comparte con otros sitios del mismo usuario.
export const FILTERS_KEY = 'herald:filters:v2'
// v1 no tenía niveles: se lee para no perder lo elegido y se borra al guardar por primera vez.
export const OLD_FILTERS_KEY = 'herald:filters:v1'

const V1_MISSING = { complexity: OPTIONS.complexity, aggression: OPTIONS.aggression }

const validGroup = (group, ids) =>
  Array.isArray(ids) && ids.length > 0 && ids.every((id) => OPTIONS[group].includes(id))

// Lo guardado no es confiable: se valida por lista blanca y, si algo no cuadra o no deja ninguna
// nación, van los valores por defecto. Devuelve un objeto nuevo, sin copiar claves desconocidas.
export function parseFilters(text, missing = {}) {
  try {
    const saved = { ...missing, ...JSON.parse(text) }
    const groups = Object.keys(OPTIONS)
    if (typeof saved.tradeRoutes === 'boolean' && groups.every((group) => validGroup(group, saved[group]))) {
      const filters = { tradeRoutes: saved.tradeRoutes }
      for (const group of groups) filters[group] = OPTIONS[group].filter((id) => saved[group].includes(id))
      if (matchingNations(filters).length > 0) return filters
    }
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

export function saveFilters({ boxes, tradeRoutes, complexity, aggression }) {
  const filters = { boxes, tradeRoutes, complexity, aggression }
  try {
    // Sin cambios no se escribe: quien nunca tocó los filtros no deja nada guardado.
    if (sameFilters(loadFilters(), filters)) return
    localStorage.setItem(FILTERS_KEY, JSON.stringify(filters))
    localStorage.removeItem(OLD_FILTERS_KEY)
  } catch {
    // Sin espacio o sin permiso: no se recuerda.
  }
}
