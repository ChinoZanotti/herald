import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import { DIFFICULTIES, difficultySummary, isDifficulty, mayLackHorizons } from './difficulty.js'

describe('dificultad', () => {
  it('son cinco y no incluye Supreme Ruler', () => {
    expect(DIFFICULTIES.map(({ id }) => id)).toEqual(['chieftain', 'warlord', 'imperator', 'sovereign', 'overlord'])
    expect(isDifficulty('supreme-ruler')).toBe(false)
  })

  it('los recursos iniciales aparecen desde Sovereign, con la partida sorteada', () => {
    const lines = (id, tradeRoutes) => difficultySummary(id, { ...DEFAULT_FILTERS, tradeRoutes })
    for (const id of ['chieftain', 'warlord', 'imperator']) expect(lines(id, false)).toHaveLength(2)
    for (const id of ['sovereign', 'overlord']) {
      expect(lines(id, false)[2]).toContain('1 Progress')
      expect(lines(id, true)[2]).toContain('1 Goods')
      expect(difficultySummary(id)).toHaveLength(2)
    }
  })

  it('sin Horizons solo avisa si los filtros la dejan afuera y no se usa Trade Routes', () => {
    const boxes = ['classics', 'legends']
    expect(mayLackHorizons(DEFAULT_FILTERS)).toBe(false)
    expect(mayLackHorizons({ ...DEFAULT_FILTERS, boxes, tradeRoutes: false })).toBe(true)
    expect(mayLackHorizons({ ...DEFAULT_FILTERS, boxes, tradeRoutes: true })).toBe(false)
  })
})
