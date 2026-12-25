import {
  SUPREME_UNREST,
  campaignPhase,
  deckChanges,
  difficultyAt,
  hasDoubleResources,
  isGrand,
  pendingChange,
  unrestSetAside,
} from '../campaign/campaign.js'
import { nextPicker, tableNames } from '../multiplayer/game.js'
import { practicePhase } from '../practice/practice.js'
import { PRACTICE_STEPS } from '../practice/practiceSteps.js'
import { botSetupSteps } from '../setup/botSetup.js'
import { setupSteps } from '../setup/setupSteps.js'
import { SUPREME_RULER, difficultyLabel } from '../solo/difficulty.js'
import { doneSteps } from './checklistState.js'

// Checklist para preparar la mesa (p. 10-13, 24, 26, 29 y 32-33), en paráfrasis propia y corta: un recordatorio
// para quien ya conoce las reglas. Lógica pura: de la partida salen las secciones y sus pasos.
//   setup   = { mode, nations, filters, commons, first, bot, difficulty, double, deck, unrest, number }
//   section = { id, icon, title, steps: [{ id, title, text, changes, note }] }
// `changes` son las naciones de la mesa que no hacen lo normal: [{ nation, text }]. Con un solo jugador, `text` ya
// es lo suyo. Decisiones del usuario (2026-12-24): no cita páginas, no cubre las variantes y vale un solo tilde por
// paso para toda la mesa.
const ID = {
  cultists: 'a-03',
  guptas: 'a-04',
  inuit: 'a-05',
  magyars: 'a-07',
  martians: 'a-08',
  mayans: 'a-09',
  polynesians: 'a-10',
  taino: 'a-12',
  tang: 'a-13',
  celts: 'b-02',
  vikings: 'b-08',
  arthurians: 'c-01',
  atlanteans: 'c-02',
  olmecs: 'c-06',
  qin: 'c-07',
  utopians: 'c-08',
}

// Las que tienen cartas para la pila de Unrest (p. 11).
export const WITH_UNREST = [
  ID.arthurians,
  ID.celts,
  ID.cultists,
  ID.guptas,
  ID.inuit,
  ID.magyars,
  ID.martians,
  ID.mayans,
  ID.olmecs,
  ID.polynesians,
  ID.qin,
  ID.tang,
  ID.utopians,
  ID.vikings,
]
const NO_DEVELOPMENT = [ID.cultists, ID.vikings, ID.utopians]
const NO_NATION_DECK = [ID.atlanteans, ID.cultists, ID.inuit, ID.utopians]
const OWN_STATE_CARD = [ID.cultists, ID.inuit, ID.martians, ID.polynesians, ID.taino]

const EXHAUST_IN_BOX = 21
const USUAL_UNREST = 8

// Marcadores de slot del Bot (p. 32-33).
const SLOTS = { chieftain: 4, warlord: 4, imperator: 5, sovereign: 5, overlord: 6, [SUPREME_RULER]: 6 }
const BOT_RESOURCES = ['sovereign', 'overlord', SUPREME_RULER]

const join = (names, word) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ${word} ${names.at(-1)}`

const lowerFirst = (text) => text[0].toLowerCase() + text.slice(1)

const resources = (tradeRoutes) => `3 Materials, 2 Population and 1 ${tradeRoutes ? 'Goods' : 'Progress'}.`

// Texto de "Special setup" con ese título, o undefined.
const special = (nation, filters, title) => setupSteps(nation, filters).find((step) => step.title === title)?.text

// Cartas que van con la Power card.
function extraCards(nation, filters) {
  // El título de estos dos es la carta.
  for (const card of ['King Arthur’s Court', 'Mana']) {
    const text = special(nation, filters, card)
    if (text) return `${card} ${lowerFirst(text)}`
  }
  return special(nation, filters, 'Ceremony cards') ?? special(nation, filters, 'Journey cards')
}

// --- Cada jugador ---

function playerSteps({ nations, filters, horizons, size, double, deck }) {
  const { tradeRoutes } = filters
  const alone = nations.length === 1
  const all = (ids) => nations.every(({ id }) => ids.includes(id))

  // `own(nation)`: lo que cambia para una nación, o algo falso. Con `adds`, se suma a lo normal.
  const step = (id, title, text, own, { adds = false } = {}) => {
    const changes = nations.map((nation) => ({ nation: nation.name, text: own(nation) })).filter((change) => change.text)
    if (!alone || changes.length === 0) return { id, title, text, changes }
    return { id, title, text: adds ? `${text} ${changes[0].text}` : changes[0].text, changes: [] }
  }

  const usualExhaust = tradeRoutes ? 6 : 5
  const exhaust = ({ exhaustTokens }) => (exhaustTokens ? exhaustTokens + (tradeRoutes ? 1 : 0) : usualExhaust)
  const totalExhaust = nations.reduce((total, nation) => total + exhaust(nation), 0)
  const tokens = (count) => `Put 3 Action and ${count} Exhaust tokens on your State card.`

  const last = tradeRoutes ? 'Goods' : 'Progress'
  const start = double
    ? `Double, because you lost: 6 Materials, 4 Population and 2 ${last}.`
    : resources(tradeRoutes)
  const withUnrest = nations.filter(({ id }) => WITH_UNREST.includes(id)).map(({ name }) => name)

  return [
    {
      id: 'cards',
      title: 'Your cards',
      text: `Take all the cards of your nation${horizons ? ' and put your player organiser together' : ''}.`,
    },
    step('power', 'Power card', 'Pick side A or B for the whole game.', (nation) => extraCards(nation, filters), {
      adds: true,
    }),
    step(
      'state',
      'State card',
      'Barbarian side up.',
      (nation) => special(nation, filters, 'State card') ?? special(nation, filters, 'State cards'),
    ),
    {
      ...step(
        'tokens',
        'Tokens',
        tokens(usualExhaust),
        (nation) => nation.exhaustTokens && (alone ? tokens(exhaust(nation)) : `${exhaust(nation)} Exhaust tokens.`),
      ),
      note:
        totalExhaust > EXHAUST_IN_BOX &&
        `You need ${totalExhaust} Exhaust tokens and the box has ${EXHAUST_IN_BOX}. Use something else for the rest.`,
    },
    tradeRoutes && { id: 'merchants', title: 'Merchants card', text: 'Below your State card, Merchants side up.' },
    !all(NO_DEVELOPMENT) &&
      step('development', 'Development area', 'Place your Development cards face up.', ({ id }) => {
        if (NO_DEVELOPMENT.includes(id)) return 'None.'
        return id === ID.arthurians && (alone ? 'Place your Quest cards face up.' : 'Use your Quest cards.')
      }),
    !all(NO_NATION_DECK) &&
      step(
        'nation-deck',
        'Nation deck',
        'Place your Accession card face up. Shuffle your Nation cards and put them on top, face down.',
        ({ id }) => NO_NATION_DECK.includes(id) && 'None.',
      ),
    step(
      'resources',
      'Resources',
      `${start}${horizons ? ' Also a King of Kings token, light side up.' : ''}`,
      ({ id }) =>
        id === ID.martians &&
        `Add the extra Progress shown on your Power card (20 or 25)${double ? ', not doubled' : ''}.`,
      { adds: true },
    ),
    withUnrest.length > 0 && {
      id: 'unrest-cards',
      title: 'Unrest cards',
      text: `${alone ? 'Set aside yours' : `${join(withUnrest, 'and')}: set aside yours`}, marked with an arrow, for the Unrest pile.${size < 4 ? ` Any marked ${marks(size)} go back to the box.` : ''}`,
    },
    deck && { id: 'campaign-cards', title: 'Campaign cards', text: deck, plain: true },
    step(
      'draw-deck',
      'Draw deck',
      'Shuffle the rest of your cards, the ones with no starting symbol, face down. Draw 5.',
      (nation) => special(nation, filters, 'Chaos pile'),
      { adds: true },
    ),
  ]
}

// --- Commons ---

// Las cartas que sobran según los jugadores. Con 4 no sobra ninguna.
const marks = (size) => (size === 2 ? '3+ or 4' : '4')

function commonsSteps({ nations, filters, horizons, size, commons, bot, first, unrest }) {
  const { tradeRoutes } = filters
  const alone = nations.length === 1
  const inPlay = bot ? [...nations, bot] : nations
  const small = size + 4
  const ownUnrest = nations.filter(({ id }) => WITH_UNREST.includes(id)).map(({ name }) => name)
  const unrestFrom = [
    ownUnrest.length > 0 && (alone ? 'yours' : `the ones set aside by ${join(ownUnrest, 'and')}`),
    bot && WITH_UNREST.includes(bot.id) && `the Bot’s (${bot.name}, except any marked 3+ or 4)`,
  ].filter(Boolean)
  const wrongMark = tradeRoutes ? 'Attack icon in the bottom corner' : 'Trade Routes icon'

  return [
    {
      id: 'board',
      title: 'Market board',
      // El otro lado es de Horizons.
      text: `${horizons ? `The side with${tradeRoutes ? '' : 'out'} the Trade Routes icon up. ` : ''}Keep all the tokens within reach.`,
    },
    commons === 'horizons' && {
      id: 'commons-cards',
      title: 'Commons cards',
      text: `Take out the cards with the ${wrongMark}.`,
    },
    tradeRoutes &&
      commons !== 'horizons' && {
        id: 'trade-cards',
        title: 'Trade Route cards',
        text: 'Add the 9 Trade Route cards from Horizons. Keep Welcoming for the Fame deck.',
      },
    // Con naciones y Commons de cajas distintas, una Tributary puede llamarse como una nación en juego. Incluye
    // la del Bot (decisión del usuario, 2026-12-24).
    inPlay.some(({ box }) => box !== commons) && {
      id: 'tributary',
      title: 'Tributary cards',
      text: [
        `Any named ${join(inPlay.map(({ name }) => name), 'or')}? Swap each for a random one from another set.`,
        `Redraw if it ${size < 4 ? `is marked ${marks(size)}, or ` : ''}names a nation in play.`,
        commons !== 'horizons' && `From Horizons, also redraw any with the ${wrongMark}.`,
      ]
        .filter(Boolean)
        .join(' '),
    },
    size < 4 && {
      id: 'player-count',
      title: 'Player count',
      text: `Take out the cards marked ${marks(size)}${tradeRoutes ? ', Trade Routes too' : ''}.`,
    },
    {
      id: 'unrest-pile',
      title: 'Unrest pile',
      text: [
        `${unrest ? `${unrest} Commons Unrest cards in total` : 'All the Commons Unrest cards'}, face up${unrestFrom.length > 0 ? `, plus ${join(unrestFrom, 'and')}` : ''}.`,
        unrest > USUAL_UNREST && 'If you are short, put back some you took out for player count.',
      ]
        .filter(Boolean)
        .join(' '),
    },
    {
      id: 'fame',
      title: 'Fame deck',
      text: `King of Kings at the bottom, A side up. On top, ${small + (tradeRoutes ? 1 : 0)} random Fame cards face down.${tradeRoutes ? ' Shuffle Welcoming in before you count them.' : ''}`,
    },
    {
      id: 'small-decks',
      title: 'Region, Uncivilised and Civilised decks',
      text: `Sort by banner colour and shuffle each one separately: ${small} cards face down. Set the rest aside.`,
    },
    // Aparte de las 3+ que ya salieron: son dos descartes (p. 13 y 26).
    tradeRoutes && {
      id: 'trade-decks',
      title: 'Trade Routes in the decks',
      text: [
        'Shuffle them and put 1 face up under each of those three decks.',
        size < 4 && `Then take ${4 - size} out of the game, unseen.`,
        'Set the rest aside.',
      ]
        .filter(Boolean)
        .join(' '),
    },
    {
      id: 'main-deck',
      title: 'Main deck',
      text: `Shuffle together the ${tradeRoutes ? 'Region, Uncivilised, Civilised and Trade Route' : 'Region, Uncivilised and Civilised'} cards you set aside, and all the Tributary cards.`,
    },
    { id: 'market', title: 'Market', text: '1 card from each of the three decks and 2 from the Main deck, face up.' },
    {
      id: 'market-cards',
      title: 'On the Market cards',
      text: '1 Unrest card under each one that is not a Region. 1 Progress on each one with a white banner.',
    },
    !alone && {
      id: 'first-player',
      title: 'First player',
      // Aparte: lo escribió la persona y va sin símbolos.
      name: first,
      text: `${first ? 'goes first.' : 'Draw who goes first in “Your nations”.'} The Solstice ${horizons ? 'token' : 'card'} goes between the last player and the first.`,
    },
  ]
}

// --- Bot ---

const POINTS = 'Count a star (*) as 5 and a question mark (?) as its highest value. Break ties at random.'
const NATION_ON_TOP = 'Accession card face up at the bottom. Nation cards on top, shuffled and face down.'
const SLOTS_TEXT = { 4: 'The last card has none.', 6: 'The 6 goes to the right of the last card.' }

// "Bot setup" remite al paso normal; acá ese paso no está a la vista, así que se dice entero.
const DYNASTY = {
  [ID.vikings]: `No Development cards. ${NATION_ON_TOP}`,
  [ID.polynesians]: `Next to it. ${NATION_ON_TOP}`,
  [ID.arthurians]: `Next to it. ${NATION_ON_TOP}`,
  [ID.atlanteans]:
    'Set aside the Development cards that are Regions. Stack the others face down, fewest points at the bottom. Count a star (*) as 5 and break ties at random. Then shuffle the Regions and add them face down on top.',
}
// Hay que saberlo antes de armar el Dynasty deck.
const BEFORE_DYNASTY = {
  [ID.martians]: { title: 'Cryostasis', text: 'Treat it as a Nation card when you build the Dynasty deck.' },
  [ID.mayans]: { title: 'Headpieces', text: 'Set all 3 aside. They stay next to the Dynasty deck.' },
}

function botSteps({ bot, filters, horizons, difficulty }) {
  const { tradeRoutes } = filters
  const slots = SLOTS[difficulty]
  const before = BEFORE_DYNASTY[bot.id]
  const special = botSetupSteps(bot)
  const ownState = special.find(({ title }) => title === 'Bot State cards')
  const own = (before ? [before] : special.filter((step) => step !== ownState)).map(({ title, text }, index) => ({
    id: `bot-own-${index + 1}`,
    title,
    text: (title === 'Dynasty deck' && DYNASTY[bot.id]) || text,
  }))
  const usualDynasty = !own.some(({ title }) => title.includes('Dynasty deck'))
  const stateSide = bot.id === ID.atlanteans ? 'Empire' : 'Barbarian'

  return [
    {
      id: 'slots',
      title: 'Slot markers',
      text: [`1 to ${slots}, left to right, below the Market cards.`, SLOTS_TEXT[slots]].filter(Boolean).join(' '),
    },
    // Antes de armar sus mazos: si no, terminan en el Bot deck.
    WITH_UNREST.includes(bot.id) && {
      id: 'bot-unrest',
      title: 'Bot Unrest cards',
      text: 'Its cards marked with an arrow go to the Unrest pile. Any marked 3+ or 4 go back to the box.',
    },
    { id: 'bot-power', title: 'Power card', text: 'In the Bot’s play area. It only holds its History.' },
    ...own,
    usualDynasty && {
      id: 'dynasty',
      title: 'Dynasty deck',
      text: `Development cards face down, from the fewest points at the bottom to the most. On top, the Accession card face up and then the Nation cards, shuffled and face down. ${POINTS}`,
    },
    {
      id: 'bot-deck',
      title: 'Bot deck',
      text: 'Shuffle the rest of its cards. Put 1 face down below each slot marker. The others are the Bot deck.',
    },
    {
      id: 'bot-state',
      title: 'Bot State card',
      text: horizons
        ? `${ownState?.text ?? 'The large one, S side up.'}${OWN_STATE_CARD.includes(bot.id) ? ' Leave its regular-size State card in the box.' : ''}`
        : `Use a regular one, ${stateSide} side up, and the Bot tables in your solo booklet.`,
    },
    BOT_RESOURCES.includes(difficulty) && { id: 'bot-resources', title: 'Bot resources', text: resources(tradeRoutes) },
    tradeRoutes && {
      id: 'bot-merchants',
      title: 'Bot Merchants card',
      text: 'Beside its State card, Merchants side up. Keep the Trade Routes table for the Bot at hand.',
    },
    {
      id: 'bot-solstice',
      title: 'Solstice and die',
      text: `The Solstice ${horizons ? 'token' : 'card'} goes between you and the Bot. You go first. Keep the die at hand.`,
    },
  ]
}

// --- Practice ---

// El primero de PRACTICE_STEPS remite a lo de siempre, que acá está entero.
const practiceSteps = () =>
  ['practice-exile', 'practice-progress'].map((id, index) => ({ id, ...PRACTICE_STEPS[index + 1] }))

export function checklistSections(setup) {
  const { nations, filters, bot, mode } = setup
  const alone = nations.length === 1
  const commons = setup.commons ?? defaultCommons(filters)
  const table = {
    ...setup,
    commons,
    // Con 1 jugador, las Commons se preparan para 2.
    size: Math.max(2, nations.length),
    // Lo que solo trae esa caja. No se sabe cuáles tiene la persona: si no aparece por ningún lado, se omite.
    horizons: filters.tradeRoutes || filters.boxes.includes('horizons') || commons === 'horizons',
  }
  return [
    { id: 'player', icon: 'player', title: alone ? 'Your nation' : 'Each player', steps: playerSteps(table) },
    { id: 'commons', icon: 'shuffle', title: 'Commons', steps: commonsSteps(table) },
    bot && { id: 'bot', icon: 'bot', title: `Bot: ${bot.name}`, steps: botSteps(table) },
    mode === 'practice' && { id: 'practice', icon: 'setup', title: 'Practice', steps: practiceSteps() },
  ]
    .filter(Boolean)
    .map((section) => ({ ...section, steps: section.steps.filter(Boolean) }))
}

// De qué caja son las Commons mientras no se elija: Horizons si está entre las de los filtros, o con Trade Routes.
export const defaultCommons = ({ boxes, tradeRoutes }) =>
  tradeRoutes || boxes.includes('horizons') ? 'horizons' : boxes[0]

// --- De la partida al checklist ---

// La partida, o null si todavía no hay nada que preparar o ya se empezó a jugar.
export function gameSetup(game, names) {
  if (!game || nextPicker(game) !== -1) return null
  if (game.mode === 'practice' && practicePhase(game) !== 'setup') return null
  const { mode, filters, players, bot, difficulty, checklist } = game
  return {
    mode,
    nations: players.map(({ nation }) => nation),
    filters,
    commons: checklist?.commons,
    first: game.first === null ? null : tableNames({ count: players.length, names })[game.first],
    bot,
    difficulty,
  }
}

function campaignDeck(campaign) {
  const { add, remove, out } = deckChanges(campaign)
  const pending = pendingChange(campaign)
  return [
    add.length > 0 && `Take ${join(add, 'and')} out of the Commons and add ${add.length > 1 ? 'them' : 'it'}.`,
    remove.length > 0 && `Remove ${join(remove, 'and')}.`,
    out.length > 0 && `Leave ${join(out, 'and')} in the box.`,
    pending !== -1 && `Game ${pending + 1}: choose a card to add or remove.`,
  ]
    .filter(Boolean)
    .join(' ')
}

// La próxima partida de la campaña, o null si falta el rival o ya terminó.
export function campaignSetup(campaign) {
  if (!campaign?.bot || campaignPhase(campaign) !== 'play') return null
  const { filters, nation, bot, results, checklist } = campaign
  return {
    mode: 'campaign',
    nations: [nation],
    filters,
    commons: checklist?.commons,
    first: null,
    bot,
    difficulty: difficultyAt(campaign, results.length),
    double: hasDoubleResources(campaign),
    deck: campaignDeck(campaign),
    unrest: isGrand(campaign) ? SUPREME_UNREST - unrestSetAside(campaign) : null,
    number: results.length + 1,
  }
}

// --- Textos cortos ---

// Para qué partida es, bajo el título.
export function setupLine({ mode, nations, filters, bot, difficulty, number }) {
  const names = join(nations.map(({ name }) => name), 'and')
  if (mode === 'campaign') return `Game ${number} · ${names} against the ${bot.name} Bot`
  if (mode === 'solo') return `${names} against the ${bot.name} Bot · ${difficultyLabel(difficulty)}`
  return `${names} · Trade Routes ${filters.tradeRoutes ? 'on' : 'off'}`
}

// Los pasos que cambian al decir de qué caja son las Commons: también algunos de los jugadores y del Bot, si esa
// caja es la única señal de que tienen Horizons.
export function stepsChangedBy(setup, commons) {
  const all = (table) => checklistSections(table).flatMap(({ steps }) => steps)
  const before = new Map(all(setup).map((step) => [step.id, JSON.stringify(step)]))
  return all({ ...setup, commons })
    .filter((step) => before.get(step.id) !== JSON.stringify(step))
    .map(({ id }) => id)
}

// Pasos marcados de los que están a la vista: un cambio de dificultad puede quitar alguno.
export function countSteps(steps, checklist) {
  const done = doneSteps(checklist)
  return { done: steps.filter(({ id }) => done.includes(id)).length, total: steps.length }
}

export function progressText(setup, checklist) {
  const { done, total } = countSteps(checklistSections(setup).flatMap(({ steps }) => steps), checklist)
  if (done === 0) return 'Not started yet'
  return done === total ? 'All done' : `${done} of ${total} done`
}
