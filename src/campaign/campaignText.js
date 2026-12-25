import { difficultyLabel, difficultySummary } from '../solo/difficulty.js'
import {
  LOSSES_TO_LOSE,
  SUPREME_UNREST,
  countResults,
  deckChanges,
  difficultyAt,
  hasDoubleResources,
  isGrand,
  pendingChange,
  rivalPool,
  unrestSetAside,
} from './campaign.js'

// Textos de la campaña, en paráfrasis propia (p. 33).
const MARTIANS = 'a-08'

function resourcesText(campaign) {
  const last = campaign.filters.tradeRoutes ? 'Goods' : 'Progress'
  if (!hasDoubleResources(campaign)) {
    const extra = campaign.nation.id === MARTIANS ? ' Add the extra Progress on your Power card.' : ''
    return `As usual: 3 Materials, 2 Population and 1 ${last}.${extra}`
  }
  // Solo se duplican los recursos normales (decisión del usuario, 2026-12-24).
  const extra = campaign.nation.id === MARTIANS ? ' Add the extra Progress on your Power card, not doubled.' : ''
  return `Double, because you lost: 6 Materials, 4 Population and 2 ${last}.${extra}`
}

// El manual no dice cuáles son las 2 que se suman: la app tampoco (decisión del usuario, 2026-12-24).
function unrestStep(campaign) {
  const aside = unrestSetAside(campaign)
  return {
    title: `Commons Unrest cards: ${SUPREME_UNREST - aside}`,
    text: aside === 0 ? 'Add 2 to the usual 8. None are set aside.' : `Add 2 to the usual 8, then keep ${aside} set aside.`,
  }
}

function deckText(campaign) {
  const { add, remove, out } = deckChanges(campaign)
  const pending = pendingChange(campaign)
  const lines = [
    add.length > 0 && `Add ${add.join(', ')}.`,
    remove.length > 0 && `Remove ${remove.join(', ')}.`,
    out.length > 0 && `Leave ${out.join(', ')} in the box.`,
    pending !== -1 && `Game ${pending + 1}: choose a card to add or remove.`,
  ].filter(Boolean)
  return lines.length > 0 ? lines.join(' ') : 'No changes yet.'
}

// Cómo preparar la próxima partida.
export function campaignSteps(campaign) {
  const [label, ...lines] = difficultySummary(difficultyAt(campaign, campaign.results.length), campaign.filters)
  return [
    { title: `Difficulty: ${label}`, text: lines.join(' ') },
    ...(isGrand(campaign) ? [unrestStep(campaign)] : []),
    { title: 'Your resources', text: resourcesText(campaign) },
    { title: 'Your starting deck', text: deckText(campaign), plain: true },
  ]
}

// Qué cambia tras una derrota que no termina la campaña.
export function afterLossSteps(campaign) {
  const { losses } = countResults(campaign.results)
  const left = LOSSES_TO_LOSE - losses
  const redraw = rivalPool(campaign).length > 0 ? ' You can redraw it.' : ''
  return [
    {
      title: `Losses: ${losses} of ${LOSSES_TO_LOSE}`,
      text: left === 1 ? 'One more loss ends the campaign.' : `${left} more losses end the campaign.`,
    },
    ...(isGrand(campaign) ? [unrestStep(campaign)] : []),
    { title: 'Your resources', text: resourcesText(campaign) },
    { title: 'Next Bot', text: `${campaign.bot.name} again, at the same difficulty.${redraw}` },
  ]
}

export const changeText = ({ type, card }) => `${type === 'add' ? 'Added' : 'Removed'} ${card}`

// Partidas jugadas, de la última a la primera.
export const pastGames = (campaign) =>
  campaign.results
    .map(({ won, bot, change }, index) => ({
      title: `Game ${index + 1}: ${won ? 'won' : 'lost'}`,
      text: [bot.name, difficultyLabel(difficultyAt(campaign, index)), change && changeText(change)]
        .filter(Boolean)
        .join(' · '),
    }))
    .reverse()
