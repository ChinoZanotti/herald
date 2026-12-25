import { describe, expect, it } from 'vitest'
import { addResult, pickCampaignNation, setChange, setRival, startCampaign } from '../campaign/campaign.js'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import { Deck } from '../game/deck.js'
import { botSetupSteps } from '../setup/botSetup.js'
import { setupSteps } from '../setup/setupSteps.js'
import { DIFFICULTIES } from '../solo/difficulty.js'
import {
  campaignSetup,
  checklistSections,
  defaultCommons,
  gameSetup,
  progressText,
  setupLine,
  stepsChangedBy,
} from './checklist.js'
import { COMMONS, STEP_IDS } from './checklistState.js'

const nation = (id) => Deck.find((n) => n.id === id)
const off = { ...DEFAULT_FILTERS, tradeRoutes: false }
const on = { ...DEFAULT_FILTERS, tradeRoutes: true }
const PLAIN = ['b-01', 'b-03', 'b-04', 'b-05'].map(nation)

const table = (setup) => checklistSections({ mode: 'table', filters: off, first: null, ...setup })
const steps = (setup) => table(setup).flatMap((section) => section.steps)
const step = (id, setup) => steps(setup).find((s) => s.id === id)
const words = ({ text, changes = [], note }) =>
  [text, ...changes.map((change) => change.text), note].filter(Boolean).join(' ')

// Todas las mesas de una nación, y todos los Bots, con cada opción.
const everySetup = function* () {
  for (const filters of [off, on, { ...off, boxes: ['classics'] }, { ...on, boxes: ['legends'] }]) {
    for (const commons of COMMONS) {
      for (const n of Deck) {
        yield { nations: [n], filters, commons, mode: 'practice' }
        yield { nations: [n, ...PLAIN.filter((other) => other !== n)].slice(0, 4), filters, commons }
        for (const { id } of DIFFICULTIES) yield { nations: [PLAIN[0]], bot: n, difficulty: id, filters, commons, mode: 'solo' }
      }
    }
  }
}

describe('checklistSections', () => {
  it('siempre da pasos conocidos, únicos y con texto completo', () => {
    // Son miles de mesas: se juntan los errores en vez de comprobar paso por paso.
    const wrong = new Set()
    for (const setup of everySetup()) {
      const all = steps(setup)
      if (new Set(all.map(({ id }) => id)).size !== all.length) wrong.add('ids repetidos')
      for (const s of all) {
        const text = words(s)
        const broken = /undefined|null|false|NaN|\[object| {2}|\.\./.test(text) || !text.endsWith('.')
        if (broken || !s.title || !STEP_IDS.includes(s.id)) wrong.add(`${s.id}: ${text}`)
      }
    }
    expect([...wrong]).toEqual([])
  })

  it.each([
    [1, 6, 7, '3+ or 4'],
    [2, 6, 7, '3+ or 4'],
    [3, 7, 8, '4'],
    [4, 8, 9, null],
  ])('con %i jugadores, los mazos y las cartas que sobran', (count, small, fame, marked) => {
    const nations = PLAIN.slice(0, count)
    expect(step('small-decks', { nations }).text).toContain(`: ${small} cards`)
    expect(step('fame', { nations }).text).toContain(`${small} random`)
    expect(step('fame', { nations, filters: on }).text).toContain(`${fame} random`)
    const out = step('player-count', { nations })
    if (marked) expect(out.text).toBe(`Take out the cards marked ${marked}.`)
    else expect(out).toBeUndefined()
    const trade = step('trade-decks', { nations, filters: on }).text
    if (marked) expect(trade).toContain(`take ${4 - Math.max(2, count)} out`)
    else expect(trade).not.toContain('out of the game')
  })

  it('usa todos los pasos de "Special setup"', () => {
    for (const filters of [off, on]) {
      for (const n of Deck) {
        const all = steps({ nations: [n], filters }).map(words).join(' ').toLowerCase()
        for (const { title, text } of setupSteps(n, filters)) {
          // Van en los pasos de siempre, con otro texto.
          if (['Exhaust tokens', 'Starting Progress'].includes(title)) continue
          expect(all, `${n.name}: ${title}`).toContain(text.toLowerCase())
        }
      }
    }
  })

  it('tiene un paso por cada uno de "Bot setup"', () => {
    for (const n of Deck) {
      const all = steps({ nations: [PLAIN[0]], bot: n, difficulty: 'chieftain', mode: 'solo' })
      const titles = all.map(({ title }) => title)
      for (const { title } of botSetupSteps(n)) {
        expect(titles, n.name).toContain(title === 'Bot State cards' ? 'Bot State card' : title)
      }
    }
  })

  it('con varios jugadores dice de qué nación es cada cambio', () => {
    const special = Deck.filter((n) => n.exhaustTokens)
    const both = step('tokens', { nations: [PLAIN[0], special[0]], filters: on })
    expect(both.changes).toEqual([{ nation: special[0].name, text: `${special[0].exhaustTokens + 1} Exhaust tokens.` }])
  })

  it('avisa si no alcanzan los tokens de Exhaust', () => {
    expect(step('tokens', { nations: PLAIN, filters: on }).note).toContain('24 Exhaust')
    expect(step('tokens', { nations: PLAIN.slice(0, 3), filters: on }).note).toBeFalsy()
  })

  it('las cartas con flecha del Bot van a la pila de Unrest, antes de armar sus mazos', () => {
    const solo = (bot) => steps({ nations: [PLAIN[0]], bot: nation(bot), difficulty: 'chieftain', mode: 'solo' }).map(({ id }) => id)
    const celts = solo('b-02')
    expect(celts.indexOf('bot-unrest')).toBeGreaterThan(celts.indexOf('slots'))
    expect(celts.indexOf('bot-unrest')).toBeLessThan(celts.indexOf('dynasty'))
    expect(solo('b-03')).not.toContain('bot-unrest')
  })

  it('el cambio de Tributary depende de las cajas, también con la del Bot', () => {
    const classics = Deck.find((n) => n.box === 'classics')
    const inHorizons = Deck.find((n) => n.box === 'horizons')
    expect(step('tributary', { nations: [inHorizons], commons: 'horizons' })).toBeUndefined()
    expect(step('tributary', { nations: [inHorizons], bot: classics, difficulty: 'chieftain', commons: 'horizons' }).text).toContain(
      classics.name,
    )
  })

  it('sin Horizons no nombra lo que solo trae esa caja', () => {
    const setup = { nations: [PLAIN[0]], bot: PLAIN[1], difficulty: 'chieftain', mode: 'solo' }
    const all = steps({ ...setup, filters: { ...off, boxes: ['classics'] } }).map(words).join(' ')
    expect(all).not.toMatch(/King of Kings token|organiser|S side/)
  })
})

describe('de la partida al checklist', () => {
  const game = { mode: 'table', filters: off, first: null, players: [{ nation: PLAIN[0] }, { nation: PLAIN[1] }] }

  it('no hay checklist sin partida ni con Practice empezado', () => {
    expect(gameSetup(null)).toBeNull()
    expect(gameSetup({ ...game, mode: 'practice', turn: 3, players: game.players.slice(0, 1) })).toBeNull()
    expect(gameSetup({ ...game, mode: 'practice', turn: null, players: game.players.slice(0, 1) })).not.toBeNull()
  })

  it('dice quién empieza, con su nombre', () => {
    const setup = gameSetup({ ...game, first: 1 }, ['Ana', 'Leo'])
    expect(step('first-player', setup)).toMatchObject({ name: 'Leo', text: expect.stringContaining('goes first.') })
  })

  it('cuenta solo los pasos a la vista', () => {
    const setup = gameSetup(game, [])
    const ids = checklistSections(setup).flatMap((section) => section.steps.map(({ id }) => id))
    expect(progressText(setup, undefined)).toBe('Not started yet')
    expect(progressText(setup, { commons: null, done: ['cards', 'slots'] })).toBe(`1 of ${ids.length} done`)
    expect(progressText(setup, { commons: null, done: ids })).toBe('All done')
    expect(setupLine(setup)).toBe(`${PLAIN[0].name} and ${PLAIN[1].name} · Trade Routes off`)
  })

  it('las Commons salen de los filtros hasta que se eligen', () => {
    expect(defaultCommons(off)).toBe('horizons')
    expect(defaultCommons({ ...off, boxes: ['legends'] })).toBe('legends')
    expect(defaultCommons({ ...on, boxes: ['legends'] })).toBe('horizons')
  })

  it('elegir Horizons cambia también los pasos de los jugadores si era la única señal de esa caja', () => {
    const setup = gameSetup({ ...game, filters: { ...off, boxes: ['classics'] } }, [])
    expect(stepsChangedBy(setup, 'horizons')).toEqual(expect.arrayContaining(['cards', 'resources', 'board']))
    expect(stepsChangedBy(setup, 'legends')).not.toContain('cards')
    expect(stepsChangedBy(gameSetup(game, []), 'classics')).not.toContain('cards')
  })

  it('la campaña duplica recursos al perder y suma las cartas ganadas', () => {
    const filters = off
    const started = startCampaign({ filters, difficulty: 'supreme', each: 1 }, PLAIN)
    const mine = started.nation ? started : pickCampaignNation(started, started.options[0].id)
    const [one, two] = Deck.filter((n) => n.id !== mine.nation.id && !n.tradeRoutes)
    const first = setRival(mine, one)
    expect(step('resources', campaignSetup(first)).text).toContain('3 Materials')
    expect(step('unrest-pile', campaignSetup(first)).text).toContain('10 Commons Unrest')
    const won = setRival(setChange(addResult(first, true), 0, { type: 'add', card: 'Oasis' }), two)
    expect(step('campaign-cards', campaignSetup(won)).text).toContain('Oasis')
    const lost = addResult(won, false)
    expect(step('resources', campaignSetup({ ...lost, bot: two })).text).toContain('6 Materials')
    expect(setupLine(campaignSetup(won))).toContain('Game 2')
  })

  it('un resultado o un rival nuevo borran lo marcado y conservan las Commons', () => {
    const checklist = { commons: 'legends', done: ['cards', 'campaign-cards'] }
    const campaign = { results: [], bot: PLAIN[1], nation: PLAIN[0], filters: off, difficulty: 'chieftain', checklist }
    const empty = { commons: 'legends', done: [] }
    expect(setRival(campaign, PLAIN[2]).checklist).toEqual(empty)
    expect(addResult(campaign, true).checklist).toEqual(empty)
    const change = { type: 'add', card: 'Oasis' }
    expect(setChange({ ...campaign, results: [{ won: true, bot: PLAIN[1], change: null }] }, 0, change).checklist.done).toEqual(['cards'])
    expect(setRival({ ...campaign, checklist: undefined }, PLAIN[2])).not.toHaveProperty('checklist.done')
  })

  it('no hay checklist de campaña sin rival', () => {
    expect(campaignSetup(null)).toBeNull()
    expect(campaignSetup({ bot: null, results: [] })).toBeNull()
  })
})
