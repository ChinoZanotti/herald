import { BOXES } from '../design-system/components/boxes.js'

// Lo marcado en el checklist: { commons, done }. Va dentro de la partida (o la campaña) y se guarda con ella;
// falta mientras no se tocó nada. Lógica pura.
//   commons: de qué caja son las Commons, o null si no se eligió: vale la que sale de los filtros
//   done:    ids de los pasos marcados
export const STEP_IDS = [
  // Cada jugador
  'cards',
  'power',
  'state',
  'tokens',
  'merchants',
  'development',
  'nation-deck',
  'resources',
  'unrest-cards',
  'campaign-cards',
  'draw-deck',
  // Commons
  'board',
  'commons-cards',
  'trade-cards',
  'tributary',
  'player-count',
  'unrest-pile',
  'fame',
  'small-decks',
  'trade-decks',
  'main-deck',
  'market',
  'market-cards',
  'first-player',
  // Bot. Los numerados son los propios de su nación
  'slots',
  'bot-unrest',
  'bot-power',
  'dynasty',
  'bot-own-1',
  'bot-own-2',
  'bot-own-3',
  'bot-deck',
  'bot-state',
  'bot-resources',
  'bot-merchants',
  'bot-solstice',
  // Practice
  'practice-exile',
  'practice-progress',
]

export const COMMONS = Object.keys(BOXES)

const EMPTY = Object.freeze({ commons: null, done: Object.freeze([]) })

// Lo guardado no es confiable: solo pasan los pasos y las cajas conocidos.
export function validChecklist(saved) {
  if (!saved || typeof saved !== 'object') return undefined
  const done = Array.isArray(saved.done) ? STEP_IDS.filter((id) => saved.done.includes(id)) : []
  const commons = COMMONS.includes(saved.commons) ? saved.commons : null
  return commons === null && done.length === 0 ? undefined : { commons, done }
}

export const doneSteps = (checklist) => (checklist ?? EMPTY).done

export function markStep(checklist, id, checked) {
  const current = checklist ?? EMPTY
  const others = current.done.filter((step) => step !== id)
  return { ...current, done: checked ? [...others, id] : others }
}

export const unmarkSteps = (checklist, ids) =>
  checklist && { ...checklist, done: checklist.done.filter((id) => !ids.includes(id)) }

// Cambió una nación, o es otra partida: hay que preparar todo de nuevo. Las Commons son las mismas.
export const clearSteps = (checklist) => checklist && { ...checklist, done: [] }

// Los pasos que cambian según de qué caja sean las Commons.
const COMMONS_STEPS = STEP_IDS.slice(STEP_IDS.indexOf('commons-cards'), STEP_IDS.indexOf('first-player'))

export const chooseCommons = (checklist, commons) => ({
  ...(unmarkSteps(checklist, COMMONS_STEPS) ?? EMPTY),
  commons,
})
