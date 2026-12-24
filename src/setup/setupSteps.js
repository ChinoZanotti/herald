import { specialExhaust } from '../game/deck.js'

// Cambios de cada nación en la preparación de la partida, por id. Paráfrasis propia y corta del
// reglamento: nunca su texto. Son un recordatorio para quien ya conoce las reglas (decisión del usuario,
// 2026-12-24): nada de lo normal ni de lo que pasa durante la partida. Solo las naciones que cambian un paso; el resto se prepara como siempre.
// `side`: la cara con la que empieza (la de los Taino es igual de los dos lados).
const ownStateCard = (name, side) => ({
  title: 'State card',
  text: `Use the ${name} State card${side ? `, ${side} side up` : ''}. The regular one stays in the box.`,
})

const STEPS = {
  // Cultists
  'a-03': [
    {
      title: 'State cards',
      text: 'Put the regular State card, Empire side up, on top of the Cultists State card, Corrupted side up.',
    },
    {
      title: 'Ceremony cards',
      text: 'Below your Power card, place Research the Ceremony with Ceremonial Gathering under it.',
    },
    { title: 'Chaos pile', text: 'Make a separate pile below your draw deck with the Chaos cards for your player count.' },
  ],
  'a-05': [ownStateCard('Inuit', 'Summer')],
  // Martians
  'a-08': [
    ownStateCard('Martians', 'Alien'),
    {
      title: 'Starting Progress',
      text: 'Add the extra Progress shown on your Power card (20 or 25) to your starting resources.',
    },
  ],
  // Polynesians
  'a-10': [
    ownStateCard('Polynesians', 'Isle-bound'),
    { title: 'Mana', text: 'Place it face up below your Power card.' },
  ],
  'a-12': [ownStateCard('Taino')],
  // Arthurians
  'c-01': [{ title: 'King Arthur’s Court', text: 'Place it face up below your Power card.' }],
  // Atlanteans
  'c-02': [{ title: 'State card', text: 'Place it Empire side up.' }],
  // Utopians
  'c-08': [
    {
      title: 'Journey cards',
      text: 'Below your Power card, place Visions of Shangri-La with Gates of Shangri-La under it.',
    },
  ],
}

export const hasSpecialSetup = (nation) => Object.hasOwn(STEPS, nation.id)

// Pasos para mostrar en el panel, con los tokens de Exhaust de esta partida primero.
export function setupSteps(nation, filters) {
  if (!hasSpecialSetup(nation)) return []
  const exhaust = specialExhaust(nation, filters)
  const tokens = exhaust && { title: 'Exhaust tokens', text: `Take ${exhaust.tokens}, not ${exhaust.usual}.` }
  return [tokens, ...STEPS[nation.id]].filter(Boolean)
}
