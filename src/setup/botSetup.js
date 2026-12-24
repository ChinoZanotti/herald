// Cambios en la preparación del Bot (p. 29 y 41-48), por id de nación. Paráfrasis propia y corta del
// reglamento: nunca su texto. No son los pasos del jugador (setupSteps.js). Solo las naciones que cambian
// un paso; el resto del Bot se prepara como siempre.
const questsOrIslands = (bottom, side, pile) => [
  {
    title: pile,
    text: `${bottom} goes at the bottom, face ${side}. Add the other Development cards on top, shuffled and face down.`,
  },
  {
    title: 'Dynasty deck',
    text: 'Next to it, build it as usual but without Development cards: the Accession card goes at the bottom.',
  },
]

const STEPS = {
  // Cultists
  'a-03': [
    {
      title: 'No Dynasty deck',
      text: 'Skip it. Return the 2 regular-size ceremony cards to the box.',
    },
    { title: 'Bot State cards', text: 'Stack the 2 large cards. Bottom: Barbarian side up. Top: the Empire card, S side up.' },
    { title: 'Chaos pile', text: 'Make a separate pile with the Chaos cards for 2 players.' },
  ],
  // Inuit
  'a-05': [
    {
      title: 'Dynasty deck',
      text: 'Development cards only, all face down. Bottom to top: Kayaks, the others, Imaq, Nunavik.',
    },
    {
      title: 'The others',
      text: 'Going up, alternate Barbarian and Empire cards in ascending victory points, ending with a 3-point Barbarian card.',
    },
  ],
  // Martians
  'a-08': [
    { title: 'Cryostasis', text: 'Shuffle it with the Nation cards in the Dynasty deck, not into the Bot deck.' },
  ],
  // Mayans
  'a-09': [{ title: 'Headpieces', text: 'Leave all 3 out of the Dynasty deck. Keep them next to it.' }],
  // Polynesians
  'a-10': [
    ...questsOrIslands('Aotearoa', 'down', 'Discovery deck'),
    { title: 'Cards to remove', text: 'Return Mana and Overpopulation to the box.' },
  ],
  // Vikings
  'b-08': [
    {
      title: 'Dynasty deck',
      text: 'Build it as usual but without Development cards: the Accession card goes at the bottom.',
    },
  ],
  // Arthurians
  'c-01': [
    ...questsOrIslands('Graal', 'up', 'Impending quests'),
    { title: 'Card to remove', text: 'Return King Arthur’s Court to the box.' },
  ],
  // Atlanteans
  'c-02': [
    {
      title: 'Dynasty deck',
      text: 'Set aside the Development cards that are Regions and sort the rest as usual. Then shuffle those Regions and add them face down on top.',
    },
  ],
  // Utopians
  'c-08': [
    {
      title: 'No Dynasty deck',
      text: 'Skip it. Stack the 2 journey cards face up: Gates of Shangri-La at the bottom, Visions of Shangri-La on top.',
    },
    { title: 'Journey table', text: 'Place the Utopians Journey table next to the Bot State card.' },
  ],
}

export const hasBotSetup = (nation) => Object.hasOwn(STEPS, nation.id)

export const botSetupSteps = (nation) => (hasBotSetup(nation) ? STEPS[nation.id] : [])
