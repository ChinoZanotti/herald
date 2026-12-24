// Dificultades de Solo (p. 32-33), de la más fácil a la más difícil. Paráfrasis propia. Desde Sovereign el Bot empieza con recursos.
export const DIFFICULTIES = [
  { id: 'chieftain', label: 'Chieftain', text: 'Best for a first game. The Bot uses 4 slots.' },
  {
    id: 'warlord',
    label: 'Warlord',
    text: 'Like Chieftain, but the Bot also discards 1 card from its deck each turn.',
  },
  { id: 'imperator', label: 'Imperator', text: 'Standard rules. The Bot uses 5 slots.' },
  {
    id: 'sovereign',
    label: 'Sovereign',
    text: 'Like Imperator, but the Bot starts with resources and scores more.',
    resources: true,
  },
  { id: 'overlord', label: 'Overlord', text: 'Like Sovereign, but the Bot uses 6 slots.', resources: true },
]

// Solo para la campaña, y en todas sus partidas: nunca se llega subiendo de nivel (p. 33).
export const SUPREME_RULER = 'supreme'

export const CAMPAIGN_DIFFICULTIES = [
  ...DIFFICULTIES,
  {
    id: SUPREME_RULER,
    label: 'Supreme Ruler',
    // Al elegirla: las demás suben de nivel.
    choice: 'Every game at this level.',
    text: 'The Bot uses 6 slots and scores more. It also gains 1 Progress each time it returns an Unrest card.',
    resources: true,
  },
]

export const DEFAULT_DIFFICULTY = 'chieftain'

export const isDifficulty = (id) => DIFFICULTIES.some((difficulty) => difficulty.id === id)

export const isCampaignDifficulty = (id) => CAMPAIGN_DIFFICULTIES.some((difficulty) => difficulty.id === id)

const find = (id) => CAMPAIGN_DIFFICULTIES.find((difficulty) => difficulty.id === id)

export const difficultyLabel = (id) => find(id).label

// Renglones para el botón que abre el panel. Con `filters` (la partida ya sorteada) suma lo que hay que
// darle al Bot al preparar, que cambia con Trade Routes.
export function difficultySummary(id, filters) {
  const { label, text, resources } = find(id)
  const start = `Setup: give the Bot 3 Materials, 2 Population and 1 ${filters?.tradeRoutes ? 'Goods' : 'Progress'}.`
  return [label, text, ...(filters && resources ? [start] : [])]
}

// Sin la caja Horizons no hay cartas de estado grandes para el Bot: sus tablas están en el cuadernillo
// solitario (Solo p. 7). En lo demás mandan las reglas de Horizons (decisión del usuario, 2026-12-24). Los
// filtros no dicen qué cajas tiene la persona: es un aviso. Trade Routes viene en Horizons: con eso, la tiene.
export const mayLackHorizons = ({ boxes, tradeRoutes }) => !tradeRoutes && !boxes.includes('horizons')

export const WITHOUT_HORIZONS =
  'For the Bot, use a regular State card, Barbarian side up (Empire for the Atlanteans), and the Bot tables in your solo booklet.'
