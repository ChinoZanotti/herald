import { packCampaign, parseCampaign } from '../campaign/campaignStorage.js'
import { DEFAULT_FILTERS, sameFilters } from '../filters/filters.js'
import { validFilters } from '../filters/filtersStorage.js'
import { packGame, parseGame } from '../multiplayer/gameStorage.js'

// Archivo de "Export data": { app, version, filters, game?, campaign? }. `game` y `campaign` tienen la misma forma
// que en localStorage y se validan igual. Los filtros van siempre; el tema, nunca: es de cada dispositivo (decisión
// del usuario, 2026-12-24).
// Si una versión anterior de la app no podría leerlo, subir FILE_VERSION: le va a pedir que se actualice.
export const FILE_VERSION = 1
const APP = 'herald'

// Una campaña completa ocupa unos pocos KB.
export const MAX_FILE_BYTES = 100_000

// ¿Hay algo que llevarse? Lo que la app no pudo leer no cuenta.
export const canExport = ({ filters, config, campaign }) =>
  config !== null || campaign !== null || !sameFilters(filters, DEFAULT_FILTERS)

export function exportText({ filters, config, game, campaign }) {
  const file = {
    app: APP,
    version: FILE_VERSION,
    filters,
    ...(config && { game: packGame(config, game) }),
    ...(campaign && { campaign: packCampaign(campaign) }),
  }
  return `${JSON.stringify(file, null, 2)}\n`
}

// Con la fecha del dispositivo, no la UTC.
export function exportName(date = new Date()) {
  const [month, day] = [date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0'))
  return `herald-${date.getFullYear()}-${month}-${day}.json`
}

const BAD = Object.freeze({ error: 'bad' })

// Lee un archivo, que no es confiable: { data: { filters, config, game, campaign } } o { error: 'bad' | 'newer' }.
// Si no se puede leer el reparto, la campaña o los filtros se rechaza entero. Los detalles que no cuadran (un nombre, un
// paso del checklist) se descartan, como al leer localStorage.
export function readExport(text) {
  let file
  try {
    file = JSON.parse(text)
  } catch {
    return BAD
  }
  if (file?.app !== APP || !Number.isInteger(file.version) || file.version < 1) return BAD
  if (file.version > FILE_VERSION) return { error: 'newer' }

  const filters = validFilters(file.filters)
  if (!filters) return BAD
  const data = { filters, config: null, game: null, campaign: null }
  if (file.game !== undefined) {
    const { config, game } = parseGame(JSON.stringify(file.game))
    // `parseGame` conserva la configuración si falla solo el reparto.
    if (!config || (game === null && file.game.game !== null)) return BAD
    Object.assign(data, { config, game })
  }
  if (file.campaign !== undefined) {
    data.campaign = parseCampaign(JSON.stringify(file.campaign))
    if (!data.campaign) return BAD
  }
  return { data }
}

export const typedNames = (config) => config?.names.filter(Boolean) ?? []

// Cómo queda este dispositivo. Lo que el archivo no trae se conserva, y los nombres van con su partida: los de un
// archivo sin partida no cambian los de una en curso (decisión del usuario, 2026-12-24) y, si no trae, quedan los de acá.
export function planImport(data, current) {
  const takesGame = data.config !== null && (data.game !== null || current.game === null)
  const { config, game } = takesGame ? data : current
  const keepsNames = takesGame && !data.game && typedNames(config).length === 0 && current.config !== null
  return {
    config: keepsNames ? { ...config, names: current.config.names } : config,
    game,
    campaign: data.campaign ?? current.campaign,
  }
}
