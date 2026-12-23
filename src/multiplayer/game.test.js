import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, matchingNations } from '../filters/filters.js'
import { MAX_PLAYERS, MIN_PLAYERS, dealGame, missingNations, playerName } from './game.js'

const only = (complexity, extra) => ({ ...DEFAULT_FILTERS, complexity, ...extra })

describe('game', () => {
  it('de 2 a 4 jugadores, sin repetir naciones y con los filtros de la partida', () => {
    const filters = only([1, 2], { tradeRoutes: false })
    for (let count = MIN_PLAYERS; count <= MAX_PLAYERS; count++) {
      const game = dealGame({ count, filters }, matchingNations(filters))
      expect(game.filters).toBe(filters)
      expect(game.players).toHaveLength(count)
      expect(new Set(game.players.map((p) => p.nation.id)).size).toBe(count)
    }
  })

  it('dice cuántas naciones faltan', () => {
    expect(missingNations({ count: 4, filters: DEFAULT_FILTERS })).toBe(0)
    expect(missingNations({ count: 2, filters: only([6]) })).toBe(0)
    expect(missingNations({ count: 4, filters: only([6]) })).toBe(2)
  })

  it('nunca reparte de menos', () => {
    const filters = only([6])
    expect(() => dealGame({ count: 3, filters }, matchingNations(filters))).toThrow()
  })

  it('numera a los jugadores desde 1', () => {
    expect(playerName(0)).toBe('Player 1')
  })
})
