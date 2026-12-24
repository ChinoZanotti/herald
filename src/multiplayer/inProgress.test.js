import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import { nationById } from '../game/deck.js'
import { NO_NAMES } from './game.js'
import { campaignRow, gameRow } from './inProgress.js'

const [magyars, romans, vikings] = ['a-07', 'b-06', 'b-08'].map(nationById)
const seat = (nation) => ({ options: [magyars, romans], nation })
const row = (game, names = NO_NAMES) => gameRow({ filters: DEFAULT_FILTERS, first: null, ...game }, names)

describe('gameRow', () => {
  it('entre varios: los nombres y, si falta, quién elige', () => {
    const names = ['Ana', '', '', '']
    expect(row({ mode: 'group', players: [seat(romans), seat(magyars)] }, names)).toEqual({
      label: '2 players',
      action: 'Resume',
      summary: ['Ana, Player 2'],
    })
    expect(row({ mode: 'group', players: [seat(romans), seat(null)] }, names).summary[1]).toBe('Player 2 picks next')
  })

  it('Solo: no adelanta la nación del Bot hasta elegir la propia', () => {
    const solo = { mode: 'solo', bot: vikings, difficulty: 'warlord' }
    expect(row({ ...solo, players: [seat(romans)] }).summary).toEqual(['Romans against the Vikings Bot', 'Warlord'])
    expect(row({ ...solo, players: [seat(null)] }).summary).toEqual(['Pick your nation to start', 'Warlord'])
  })

  it.each([
    [null, false, 'Resume', 'Not started yet'],
    [4, false, 'Resume', 'Turn 4 of 12'],
    [4, true, 'See', 'Finished'],
  ])('Practice, turno %s, terminada %s', (turn, finished, action, text) => {
    expect(row({ mode: 'practice', turn, finished, players: [seat(magyars)] })).toEqual({
      label: 'Practice',
      action,
      summary: ['Magyars', text],
    })
  })

  it('Practice sin elegir', () => {
    const game = { mode: 'practice', turn: null, finished: false, players: [seat(null)] }
    expect(row(game).summary).toEqual(['Pick your nation to start'])
  })
})

describe('campaignRow', () => {
  const results = (wins, losses) => [
    ...Array(wins).fill({ won: true, bot: vikings, change: null }),
    ...Array(losses).fill({ won: false, bot: vikings, change: null }),
  ]
  const campaign = (changes) => campaignRow({ difficulty: 'chieftain', nation: romans, results: [], ...changes })

  it('en curso dice la partida y los resultados', () => {
    expect(campaign({ results: results(3, 1) })).toEqual({
      label: 'Campaign',
      action: 'Resume',
      summary: ['Romans, game 5', '3 wins, 1 loss'],
    })
    expect(campaign({ nation: null }).summary).toEqual(['Pick your nation to start'])
  })

  it('terminada dice cómo salió, también con Supreme Ruler', () => {
    expect(campaign({ results: results(5, 2) })).toMatchObject({ label: 'Campaign won', action: 'See' })
    expect(campaign({ difficulty: 'supreme', results: results(0, 4) }).label).toBe('Grand campaign lost')
  })
})
