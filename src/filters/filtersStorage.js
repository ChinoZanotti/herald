import { BOX_IDS, DEFAULT_FILTERS, sameFilters } from './filters.js'

// Prefijo propio: en GitHub Pages el origen se comparte con otros sitios del mismo usuario.
export const FILTERS_KEY = 'herald:filters:v1'

// Lo guardado no es confiable: se valida por lista blanca y, si algo no cuadra, van los valores
// por defecto. Devuelve un objeto nuevo, sin copiar claves desconocidas.
export function parseFilters(text) {
  try {
    const { boxes, tradeRoutes } = JSON.parse(text)
    const valid =
      typeof tradeRoutes === 'boolean' &&
      Array.isArray(boxes) &&
      boxes.length > 0 &&
      boxes.every((id) => BOX_IDS.includes(id))
    if (valid) return { boxes: BOX_IDS.filter((id) => boxes.includes(id)), tradeRoutes }
  } catch {
    // Ausente (null) o no es JSON: valores por defecto.
  }
  return DEFAULT_FILTERS
}

// localStorage puede no estar disponible (modo privado, permisos): la app funciona igual, sin recordar.
export function loadFilters() {
  try {
    return parseFilters(localStorage.getItem(FILTERS_KEY))
  } catch {
    return DEFAULT_FILTERS
  }
}

export function saveFilters({ boxes, tradeRoutes }) {
  try {
    // Sin cambios no se escribe: quien nunca tocó los filtros no deja nada guardado.
    if (sameFilters(loadFilters(), { boxes, tradeRoutes })) return
    localStorage.setItem(FILTERS_KEY, JSON.stringify({ boxes, tradeRoutes }))
  } catch {
    // Sin espacio o sin permiso: no se recuerda.
  }
}
