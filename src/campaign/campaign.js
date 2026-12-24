import { matchingNations } from '../filters/filters.js'
import { DIFFICULTIES } from '../solo/difficulty.js'

// Campaign Mode (p. 33): partidas de Solo encadenadas con una misma nación. Lógica pura: el azar llega
// resuelto (naciones ya barajadas).
//   campaign = { filters, difficulty, options, nation, bot, results }
//   difficulty: la de la primera partida
//   options:    las naciones que se recibieron (1, o 2 para elegir una); nation es null hasta elegir
//   bot:        el rival de la próxima partida, o null hasta sortearlo
//   results:    [{ won, bot, change }], en orden. change: { type: 'add' | 'remove', card }, o null
// Nivel, recursos, mazo inicial y rivales posibles no se guardan: salen de `results`.
export const WINS_TO_WIN = 5
export const LOSSES_TO_LOSE = 4
export const CHANGE_TYPES = ['add', 'remove']
export const MAX_CARD_LENGTH = 40

// La propia y un rival distinto por victoria: con eso nunca falta a quién enfrentar.
export const NATIONS_NEEDED = WINS_TO_WIN + 1

export const missingForCampaign = (filters) => Math.max(0, NATIONS_NEEDED - matchingNations(filters).length)

export function startCampaign({ filters, difficulty, each }, shuffledNations) {
  const options = shuffledNations.slice(0, each)
  return { filters, difficulty, options, nation: each === 1 ? options[0] : null, bot: null, results: [] }
}

// Con null, vuelve a quedar sin elegir.
export const pickCampaignNation = (campaign, id) => ({
  ...campaign,
  nation: campaign.options.find((nation) => nation.id === id) ?? null,
})

export function countResults(results) {
  const wins = results.filter(({ won }) => won).length
  return { wins, losses: results.length - wins }
}

// 'pick' (falta elegir la nación) | 'play' | 'won' | 'lost'.
export function campaignPhase({ nation, results }) {
  const { wins, losses } = countResults(results)
  if (nation === null) return 'pick'
  if (wins >= WINS_TO_WIN) return 'won'
  return losses >= LOSSES_TO_LOSE ? 'lost' : 'play'
}

// Dificultad de la partida `index` (desde 0): un nivel más por victoria anterior. En el último se queda.
export function difficultyAt({ difficulty, results }, index) {
  const start = DIFFICULTIES.findIndex(({ id }) => id === difficulty)
  const { wins } = countResults(results.slice(0, index))
  return DIFFICULTIES[Math.min(start + wins, DIFFICULTIES.length - 1)].id
}

// Tras una derrota se empieza con el doble de recursos. Dos seguidas no lo aumentan.
export const hasDoubleResources = ({ results }) => results.length > 0 && !results.at(-1).won

// Rivales que pueden salir: ni la nación propia, ni las ya vencidas, ni el rival actual.
export function rivalPool({ filters, nation, bot, results }) {
  const beaten = results.filter(({ won }) => won).map((result) => result.bot)
  return matchingNations(filters).filter((rival) => rival !== nation && rival !== bot && !beaten.includes(rival))
}

export const setRival = (campaign, bot) => ({ ...campaign, bot })

// Anota la partida contra el rival actual. Al perder queda el mismo; al ganar hay que sortear otro.
export function addResult(campaign, won) {
  const next = { ...campaign, results: [...campaign.results, { won, bot: campaign.bot, change: null }] }
  return won || campaignPhase(next) !== 'play' ? { ...next, bot: null } : next
}

// Vuelve a la última partida, con su rival.
export function undoResult(campaign) {
  const last = campaign.results.at(-1)
  return last ? { ...campaign, bot: last.bot, results: campaign.results.slice(0, -1) } : campaign
}

// Carta sumada o quitada por la victoria `index`. Con null, vuelve a quedar pendiente.
export const setChange = (campaign, index, change) => ({
  ...campaign,
  results: campaign.results.map((result, i) => (i === index ? { ...result, change } : result)),
})

// Índice de la primera victoria sin carta anotada, o -1.
export const pendingChange = ({ results }) => results.findIndex(({ won, change }) => won && !change)

const sameCard = (a) => (b) => a.toLowerCase() === b.toLowerCase()

// Cambios al mazo inicial de la nación. Quitar una carta sumada antes no la borra de la cuenta: hay que
// decir que ya no va (`out`).
export function deckChanges({ results }) {
  const deck = { add: [], remove: [], out: [] }
  for (const { change } of results) {
    if (!change) continue
    const added = change.type === 'remove' ? deck.add.findIndex(sameCard(change.card)) : -1
    if (added === -1) deck[change.type].push(change.card)
    else deck.out.push(...deck.add.splice(added, 1))
  }
  return deck
}
