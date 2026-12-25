import { campaignPhase, countResults, isGrand } from '../campaign/campaign.js'
import { PRACTICE_TURNS, practicePhase } from '../practice/practice.js'
import { difficultyLabel } from '../solo/difficulty.js'
import { nextPicker, tableNames } from './game.js'

// Textos de lo que está en curso: { label, action, summary }, para una fila de InProgress.
const RESUME = 'Resume'
const SEE = 'See' // ya terminó
export const PICK = 'Pick your nation to start'

const count = (number, one, many) => `${number} ${number === 1 ? one : many}`

const PRACTICE_TEXT = {
  setup: () => 'Not started yet',
  play: ({ turn }) => `Turn ${turn} of ${PRACTICE_TURNS}`,
  done: () => 'Finished',
}

// `names`: los de la configuración. No dice qué nación le tocó a cada uno: la fila tiene que ser corta.
export function gameRow(game, names) {
  const picker = nextPicker(game)
  const [{ nation }] = game.players
  if (game.mode === 'group') {
    const shown = tableNames({ count: game.players.length, names })
    return {
      label: `${shown.length} players`,
      action: RESUME,
      summary: [shown.join(', '), ...(picker === -1 ? [] : [`${shown[picker]} picks next`])],
    }
  }
  if (game.mode === 'solo') {
    return {
      label: 'Solo',
      action: RESUME,
      // La nación del Bot no se muestra hasta elegir la propia.
      summary: [nation ? `${nation.name} against the ${game.bot.name} Bot` : PICK, difficultyLabel(game.difficulty)],
    }
  }
  if (!nation) return { label: 'Practice', action: RESUME, summary: [PICK] }
  const phase = practicePhase(game)
  return {
    label: 'Practice',
    action: phase === 'done' ? SEE : RESUME,
    summary: [nation.name, PRACTICE_TEXT[phase](game)],
  }
}

export function campaignRow(campaign) {
  const { nation, results } = campaign
  const phase = campaignPhase(campaign)
  const name = isGrand(campaign) ? 'Grand campaign' : 'Campaign'
  if (phase === 'pick') return { label: name, action: RESUME, summary: [PICK] }
  const { wins, losses } = countResults(results)
  const score = `${count(wins, 'win', 'wins')}, ${count(losses, 'loss', 'losses')}`
  if (phase === 'play') {
    return { label: name, action: RESUME, summary: [`${nation.name}, game ${results.length + 1}`, score] }
  }
  return { label: `${name} ${phase}`, action: SEE, summary: [nation.name, score] }
}
