import { DEFAULT_FILTERS, sameFilters, sameNations } from '../filters/filters.js'
import { filtersSummary } from '../filters/filtersText.js'
import { PICK, campaignRow, gameRow } from '../multiplayer/inProgress.js'
import { typedNames } from './transfer.js'

const sentence = (parts) => parts.join('. ')

// Los nombres que hay acá y se perderían.
const losesNames = (config, current) =>
  typedNames(current).length > 0 && current.names.join('\n') !== config.names.join('\n')

function gameItem({ config, game }, current) {
  const { label, summary } = gameRow(game, config.names)
  const replaces = []
  if (current.game) {
    const here = gameRow(current.game, current.config.names)
    // En Practice, también el turno.
    const shown = current.game.mode === 'practice' ? here.summary : here.summary.slice(0, 1)
    replaces.push(`Replaces your game: ${[here.label, ...shown].filter((part) => part !== PICK).join(', ')}.`)
  }
  // Entre varios, ya los nombra la partida.
  if (current.game?.mode !== 'group' && losesNames(config, current.config)) replaces.push('Replaces your player names.')
  return { title: `Game: ${label}`, text: sentence(summary), replaces: replaces.join(' ') || undefined }
}

// Un archivo sin partida puede traer nombres.
function namesItem({ config }, current) {
  const names = typedNames(config)
  if (names.length === 0) return null
  const item = { title: 'Player names', text: names.join(', ') }
  if (current.game) return { ...item, text: `${item.text}. Not imported: your game here keeps its own.` }
  return { ...item, replaces: losesNames(config, current.config) ? 'Replaces your player names.' : undefined }
}

function campaignItem({ campaign }, current) {
  const { label, summary } = campaignRow(campaign)
  const here = current.campaign && campaignRow(current.campaign).summary.filter((part) => part !== PICK)
  return {
    title: label,
    text: sentence(summary),
    replaces: here ? `Replaces your campaign${here.length > 0 ? `: ${here.join(', ')}` : ''}.` : undefined,
  }
}

function filtersItem({ filters }, current) {
  const replaces = [
    !sameFilters(current.filters, DEFAULT_FILTERS) && !sameFilters(current.filters, filters) && 'Replaces your filters.',
    current.drawing && !sameNations(current.filters, filters) && 'The deck is reshuffled.',
  ].filter(Boolean)
  return {
    title: 'Filters',
    text: sentence(filtersSummary(filters)),
    replaces: replaces.join(' ') || undefined,
    gameTerms: true,
  }
}

// Qué trae el archivo y qué pisa en este dispositivo: [{ title, text, replaces?, gameTerms? }].
// `gameTerms`: el texto lleva los símbolos del juego. Los demás tienen nombres escritos por la persona.
export function importItems(data, current) {
  return [
    data.game ? gameItem(data, current) : namesItem(data, current),
    data.campaign && campaignItem(data, current),
    filtersItem(data, current),
  ].filter(Boolean)
}
