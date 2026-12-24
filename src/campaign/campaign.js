import { clearSteps, unmarkSteps } from '../checklist/checklistState.js'
import { matchingNations } from '../filters/filters.js'
import { DIFFICULTIES, SUPREME_RULER } from '../solo/difficulty.js'

// Campaign Mode (p. 33): partidas de Solo encadenadas con una misma nación. Lógica pura: el azar llega
// resuelto (naciones ya barajadas).
//   campaign = { filters, difficulty, options, nation, bot, results }
//   difficulty: la de la primera partida o, con Supreme Ruler, la de todas
//   options:    las naciones que se recibieron (1, o 2 para elegir una); nation es null hasta elegir
//   bot:        el rival de la próxima partida, o null hasta sortearlo
//   checklist:  lo marcado al preparar la próxima partida, si se usó (ver src/checklist/)
//   results:    [{ won, bot, change }], en orden. change: { type: 'add' | 'remove', card }, o null
// Nivel, recursos, mazo inicial, Unrest de los Commons y rivales posibles no se guardan: salen de `results`.
export const WINS_TO_WIN = 5
export const LOSSES_TO_LOSE = 4
export const CHANGE_TYPES = ['add', 'remove']
export const MAX_CARD_LENGTH = 40

// La propia y un rival distinto por victoria: con eso nunca falta a quién enfrentar.
export const NATIONS_NEEDED = WINS_TO_WIN + 1

// Cartas de Unrest de los Commons al empezar con Supreme Ruler, en vez de las 8 de siempre.
export const SUPREME_UNREST = 10

// "Grand campaign": todas las partidas en Supreme Ruler.
export const isGrand = ({ difficulty }) => difficulty === SUPREME_RULER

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

// Dificultad de la partida `index` (desde 0): un nivel más por victoria anterior. En el último se queda. Supreme
// Ruler no cambia.
export function difficultyAt({ difficulty, results }, index) {
  if (difficulty === SUPREME_RULER) return difficulty
  const start = DIFFICULTIES.findIndex(({ id }) => id === difficulty)
  const { wins } = countResults(results.slice(0, index))
  return DIFFICULTIES[Math.min(start + wins, DIFFICULTIES.length - 1)].id
}

// Tras una derrota se empieza con el doble de recursos. Dos seguidas no lo aumentan.
export const hasDoubleResources = ({ results }) => results.length > 0 && !results.at(-1).won

// Con Supreme Ruler, cartas de Unrest apartadas: una más por victoria y una menos por derrota, si hay.
export const unrestSetAside = ({ results }) =>
  results.reduce((aside, { won }) => (won ? aside + 1 : Math.max(0, aside - 1)), 0)

// Rivales que pueden salir: ni la nación propia, ni las ya vencidas, ni el rival actual.
export function rivalPool({ filters, nation, bot, results }) {
  const beaten = results.filter(({ won }) => won).map((result) => result.bot)
  return matchingNations(filters).filter((rival) => rival !== nation && rival !== bot && !beaten.includes(rival))
}

// Otra partida, u otro rival: el checklist empieza de cero.
const newChecklist = ({ checklist }) => checklist && { checklist: clearSteps(checklist) }

export const setRival = (campaign, bot) => ({ ...campaign, bot, ...newChecklist(campaign) })

// Anota la partida contra el rival actual. Al perder queda el mismo; al ganar hay que sortear otro.
export function addResult(campaign, won) {
  const next = {
    ...campaign,
    results: [...campaign.results, { won, bot: campaign.bot, change: null }],
    ...newChecklist(campaign),
  }
  return won || campaignPhase(next) !== 'play' ? { ...next, bot: null } : next
}

// Vuelve a la última partida, con su rival.
export function undoResult(campaign) {
  const last = campaign.results.at(-1)
  return last ? { ...campaign, bot: last.bot, results: campaign.results.slice(0, -1), ...newChecklist(campaign) } : campaign
}

// Carta sumada o quitada por la victoria `index`. Con null, vuelve a quedar pendiente.
export const setChange = (campaign, index, change) => ({
  ...campaign,
  results: campaign.results.map((result, i) => (i === index ? { ...result, change } : result)),
  // El mazo inicial cambió: hay que prepararlo de nuevo.
  ...(campaign.checklist && { checklist: unmarkSteps(campaign.checklist, ['campaign-cards', 'draw-deck']) }),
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
