// Preparación de Practice Mode (p. 24), en paráfrasis propia. Lo demás se prepara como siempre.
export const PRACTICE_STEPS = [
  { title: 'Your nation and the Commons', text: 'Set up your nation as usual and the Commons for 2 players.' },
  { title: 'Main deck', text: 'Exile 15 cards from the top before you start.' },
  { title: 'Progress pool', text: 'Keep 12 Progress apart, by the Market. They count your turns.' },
]

// Naciones que en Clean-up ponen en el Market lo que dice su Power card, no 1 Progress (p. 15): Carthaginians,
// Cultists (lado B), Guptas, Qin, Tang y Wagadou. El manual no aclara cómo se combina con Practice; manda la
// Power card (decisión del usuario, 2026-12-24).
const OWN_CLEAN_UP = ['b-01', 'a-03', 'a-04', 'c-07', 'a-13', 'a-14']

// El orden importa: no se puede exiliar una carta con tokens.
export function cleanUpText({ id }) {
  const own = OWN_CLEAN_UP.includes(id) ? ', or what your Power card says instead' : ''
  return `Take 1 Progress from the pool and put it on a Market card${own}. Then you may Exile a Market card with no tokens. Resolve Solstice last.`
}

// Referencia para el puntaje final. No es ganar ni perder.
export const PRACTICE_SCORES = [
  { title: '50 or more', text: 'You know the basics. You are ready for a real game.' },
  { title: '90 or more', text: 'An excellent result.' },
]
