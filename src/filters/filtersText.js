import { BOXES } from '../design-system'
import { Deck } from '../game/deck.js'
import { BOX_IDS } from './filters.js'

export function filtersSummary({ boxes, tradeRoutes }) {
  const names = boxes.length === BOX_IDS.length ? 'All boxes' : boxes.map((id) => BOXES[id].label).join(', ')
  return `${names} · Trade Routes ${tradeRoutes ? 'on' : 'off'}`
}

// Las naciones que exigen Trade Routes son todas de Horizons (deck.test.js lo verifica).
const NEED_TRADE_ROUTES = Deck.filter((nation) => nation.tradeRoutes).length

export function tradeRoutesHelp({ boxes, tradeRoutes }) {
  if (!boxes.includes('horizons')) return 'Works with nations from any box'
  return `${tradeRoutes ? 'Includes' : 'Leaves out'} ${NEED_TRADE_ROUTES} Horizons nations that need it`
}
