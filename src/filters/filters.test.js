import { describe, expect, it } from 'vitest'
import { BOX_IDS, DEFAULT_FILTERS, matchingNations, sameFilters, sameNations, toggleBox } from './filters.js'
import { filtersSummary, tradeRoutesHelp } from './filtersText.js'

const f = (tradeRoutes, ...boxes) => ({ boxes, tradeRoutes })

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

describe('toggleBox', () => {
  it('agrega y saca sin mutar, siempre en el mismo orden', () => {
    const only = toggleBox(toggleBox(DEFAULT_FILTERS, 'horizons'), 'legends')
    expect(only).toEqual(f(true, 'classics'))
    expect(toggleBox(only, 'horizons').boxes).toEqual(['horizons', 'classics'])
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
    expect(filtersSummary(DEFAULT_FILTERS)).toBe('All boxes · Trade Routes on')
    expect(filtersSummary(f(false, 'horizons', 'legends'))).toBe('Horizons, Legends · Trade Routes off')
  })

  it('la ayuda de Trade Routes depende de Horizons', () => {
    expect(tradeRoutesHelp(f(true, 'horizons'))).toBe('Includes 6 Horizons nations that need it')
    expect(tradeRoutesHelp(f(false, 'horizons'))).toBe('Leaves out 6 Horizons nations that need it')
    expect(tradeRoutesHelp(f(false, 'classics'))).toBe('Works with nations from any box')
  })
})
