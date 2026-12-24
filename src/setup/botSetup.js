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
    text: 'Make a second pile next to it: the Accession card at the bottom, face up, then the Nation cards, shuffled and face down.',
  },
]

const STEPS = {
  // Cultists
  'a-03': [
    {
      title: 'No Dynasty deck',
      text: 'Skip it. Return the 2 small Ceremony cards to the box, not the large Bot cards.',
    },
    { title: 'Bot State cards', text: 'Stack the 2 large cards: Barbarian at the bottom, Empire on top with its S side up.' },
    { title: 'Chaos pile', text: 'Make a separate pile with the Chaos cards for 2 players.' },
  ],
  // Inuit
  'a-05': [
    {
      title: 'Dynasty deck',
      text: 'Use the Development cards, all face down. From bottom to top: Kayaks, the other cards, Imaq and Nunavik.',
    },
    {
      title: 'Order of the other cards',
      text: 'Going up, alternate Barbarian and Empire cards, from fewest to most victory points. The last one, just below Imaq, is a Barbarian card worth 3.',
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
      text: 'There are no Development cards to sort. The Accession card goes at the bottom.',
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
      text: 'Set aside the Development cards that are Regions. Sort the rest as usual, highest victory points on top.',
    },
    { title: 'Regions on top', text: 'Shuffle the Regions you set aside and add them face down on top.' },
  ],
  // Utopians
  'c-08': [
    {
      title: 'No Dynasty deck',
      text: 'Skip it. Make a face-up pile with the 2 journey cards: Gates of Shangri-La below, Visions of Shangri-La above.',
    },
    { title: 'Journey table', text: 'Place the Utopians Journey table next to the Bot State card.' },
  ],
}

export const hasBotSetup = (nation) => Object.hasOwn(STEPS, nation.id)

export const botSetupSteps = (nation) => (hasBotSetup(nation) ? STEPS[nation.id] : [])
