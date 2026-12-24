import { describe, expect, it } from 'vitest'
import { Deck } from '../game/deck.js'
import {
  BOX_IDS,
  DEFAULT_FILTERS,
  OPTIONS,
  matchingNations,
  resetLevels,
  sameFilters,
  sameNations,
  toggleOption,
} from './filters.js'
import { filtersSummary, matchText, tradeRoutesHelp } from './filtersText.js'

const f = (tradeRoutes, ...boxes) => ({ ...DEFAULT_FILTERS, boxes, tradeRoutes })
const levels = (complexity, aggression = OPTIONS.aggression) => ({ ...DEFAULT_FILTERS, complexity, aggression })

describe('matchingNations', () => {
  it.each([
    [[], 0, 0],
    [['classics'], 8, 8],
    [['legends'], 8, 8],
    [['classics', 'legends'], 16, 16],
    [['horizons'], 8, 14],
    [['horizons', 'classics'], 16, 22],
    [['horizons', 'legends'], 16, 22],
    [['horizons', 'classics', 'legends'], 24, 30],
  ])('%j: %i sin Trade Routes y %i con Trade Routes', (boxes, without, withTr) => {
    expect(matchingNations(f(false, ...boxes))).toHaveLength(without)
    expect(matchingNations(f(true, ...boxes))).toHaveLength(withTr)
  })

  it('nunca incluye naciones de una caja no elegida', () => {
    expect(matchingNations(f(true, 'classics')).every((n) => n.box === 'classics')).toBe(true)
  })
})

describe('niveles', () => {
  it('las opciones cubren todos los valores de las naciones', () => {
    for (const { box, complexity, aggression } of Deck) {
      expect(OPTIONS.boxes).toContain(box)
      expect(OPTIONS.complexity).toContain(complexity)
      expect(OPTIONS.aggression).toContain(aggression)
    }
  })

  it('filtra por complejidad y agresión a la vez', () => {
    const filters = levels([2, 3, 4], ['peaceful', 'aggressive'])
    const expected = Deck.filter(
      (n) => !n.tradeRoutes && n.complexity >= 2 && n.complexity <= 4 && ['peaceful', 'aggressive'].includes(n.aggression),
    )
    expect(expected.length).toBeGreaterThan(0)
    expect(matchingNations(filters)).toEqual(expected)
  })

  it('con cualquier caja, volver a todos los niveles da resultados', () => {
    for (const box of BOX_IDS) {
      for (const tradeRoutes of [true, false]) {
        expect(matchingNations(resetLevels({ ...f(tradeRoutes, box), complexity: [] })).length).toBeGreaterThan(0)
      }
    }
  })
})

describe('toggleOption', () => {
  it('agrega y saca sin mutar, siempre en el mismo orden', () => {
    const only = toggleOption(toggleOption(DEFAULT_FILTERS, 'boxes', 'horizons'), 'boxes', 'legends')
    expect(only).toEqual(f(false, 'classics'))
    expect(toggleOption(only, 'boxes', 'horizons').boxes).toEqual(['horizons', 'classics'])
    expect(toggleOption(only, 'complexity', 3).complexity).toEqual([1, 2, 4, 5, 6])
    expect(DEFAULT_FILTERS.boxes).toEqual(BOX_IDS)
  })
})

describe('sameFilters y sameNations', () => {
  it('Trade Routes sin Horizons cambia el filtro pero no las naciones', () => {
    expect(sameFilters(f(true, 'classics'), f(false, 'classics'))).toBe(false)
    expect(sameNations(f(true, 'classics'), f(false, 'classics'))).toBe(true)
    expect(sameNations(f(true, 'horizons'), f(false, 'horizons'))).toBe(false)
  })
})

describe('textos', () => {
  it('resume lo elegido', () => {
    expect(filtersSummary(DEFAULT_FILTERS)).toEqual(['All boxes · Trade Routes off'])
    expect(filtersSummary(f(true, 'horizons', 'legends'))).toEqual(['Horizons, Legends · Trade Routes on'])
  })

  it.each([
    [[2, 3, 4], ['peaceful', 'mostly-peaceful', 'aggressive'], 'Complexity 2 to 4 · Peaceful to Aggressive'],
    [[3], undefined, 'Complexity 3'],
    [[1, 3, 6], undefined, 'Complexity 1, 3, 5+'],
    [[5, 6], undefined, 'Complexity 5 to 5+'],
    [undefined, ['ruthless'], 'Ruthless'],
    [undefined, ['peaceful', 'ruthless'], 'Peaceful, Ruthless'],
  ])('resume los niveles %j %j en un segundo renglón', (complexity = OPTIONS.complexity, aggression, text) => {
    expect(filtersSummary(levels(complexity, aggression))).toEqual(['All boxes · Trade Routes off', text])
  })

  it('dice cuántas naciones quedan o qué falta', () => {
    expect(matchText(DEFAULT_FILTERS)).toBe('24 nations match')
    expect(matchText(levels([1], ['ruthless']))).toBe('1 nation matches')
    expect(matchText(levels([4, 5], ['ruthless']))).toBe('No nations match these levels')
    expect(matchText(levels([]))).toBe('Pick at least one level')
    expect(matchText({ ...levels([]), boxes: [] })).toBe('Pick at least one box')
  })

  it('la ayuda de Trade Routes dice de qué caja sale y no promete cuántas entran', () => {
    expect(tradeRoutesHelp(f(true, 'horizons'))).toBe('Comes in the Horizons box. 6 of its nations need it')
    expect(tradeRoutesHelp(f(false, 'horizons'))).toBe('Comes in the Horizons box. 6 of its nations are left out')
    expect(tradeRoutesHelp(f(false, 'classics'))).toBe('Comes in the Horizons box. Works with any nation')
  })
})
