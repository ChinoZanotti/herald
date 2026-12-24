import { AGGRESSION, BOXES, MAX_COMPLEXITY } from '../design-system'
import { Deck } from '../game/deck.js'
import { BOX_IDS, OPTIONS, matchingNations } from './filters.js'

export const complexityLabel = (level) => (level > MAX_COMPLEXITY ? `${MAX_COMPLEXITY}+` : String(level))
const aggressionLabel = (id) => AGGRESSION[id].label

// Niveles elegidos: nada si están todos, "2 to 4" si son seguidos, "1, 3" si hay huecos.
function levelsText(group, selected, label) {
  const all = OPTIONS[group]
  if (selected.length === all.length) return ''
  const [first, last] = [selected[0], selected[selected.length - 1]]
  const inARow = all.indexOf(last) - all.indexOf(first) === selected.length - 1
  if (selected.length > 1 && inARow) return `${label(first)} to ${label(last)}`
  return selected.map(label).join(', ')
}

// Renglones del resumen. El de niveles aparece solo si se filtró por alguno.
export function filtersSummary({ boxes, tradeRoutes, complexity, aggression }) {
  const names = boxes.length === BOX_IDS.length ? 'All boxes' : boxes.map((id) => BOXES[id].label).join(', ')
  const complexityText = levelsText('complexity', complexity, complexityLabel)
  const levels = [complexityText && `Complexity ${complexityText}`, levelsText('aggression', aggression, aggressionLabel)]
  return [`${names} · Trade Routes ${tradeRoutes ? 'on' : 'off'}`, levels.filter(Boolean).join(' · ')].filter(Boolean)
}

// Resultado del borrador: cuántas naciones quedan o qué falta elegir.
export function matchText(filters) {
  const count = matchingNations(filters).length
  if (count > 0) return count === 1 ? '1 nation matches' : `${count} nations match`
  if (filters.boxes.length === 0) return 'Pick at least one box'
  if (filters.complexity.length === 0 || filters.aggression.length === 0) return 'Pick at least one level'
  return 'No nations match these levels'
}

// Las naciones que exigen Trade Routes son todas de Horizons (deck.test.js lo verifica).
const NEED_TRADE_ROUTES = Deck.filter((nation) => nation.tradeRoutes).length

// No dice cuántas entran: depende también de los niveles, y eso lo cuenta `matchText`.
export function tradeRoutesHelp({ boxes, tradeRoutes }) {
  const needIt = `${NEED_TRADE_ROUTES} of its nations ${tradeRoutes ? 'need it' : 'are left out'}`
  const detail = boxes.includes('horizons') ? needIt : 'Works with any nation'
  return `Comes in the Horizons box. ${detail}`
}
