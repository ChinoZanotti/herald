import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, matchingNations } from '../filters/filters.js'
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  NO_NAMES,
  dealGame,
  missingNations,
  newConfig,
  nextPicker,
  pickNation,
  playerName,
  canRedraw,
  redrawBoth,
  redrawNation,
  redrawPool,
  repeatedNames,
  restorePlayer,
} from './game.js'

const only = (complexity, extra) => ({ ...DEFAULT_FILTERS, complexity, ...extra })

describe('game', () => {
  it('de 1 a 4 jugadores, sin repetir naciones y con los filtros de la partida', () => {
    const filters = only([1, 2], { tradeRoutes: false })
    for (let count = MIN_PLAYERS; count <= MAX_PLAYERS; count++) {
      const game = dealGame({ count, each: 1, filters }, matchingNations(filters))
      expect(nextPicker(game)).toBe(-1)
      expect(game.first).toBeNull()
      expect(game.filters).toBe(filters)
      expect(game.mode).toBe(count === 1 ? 'practice' : 'group')
      expect(game.players).toHaveLength(count)
      expect(new Set(game.players.map((p) => p.nation.id)).size).toBe(count)
    }
  })

  it('dice cuántas naciones faltan', () => {
    expect(missingNations({ count: 4, each: 2, filters: DEFAULT_FILTERS })).toBe(0)
    expect(missingNations({ count: 2, each: 1, filters: only([6]) })).toBe(0)
    expect(missingNations({ count: 4, each: 1, filters: only([6]) })).toBe(2)
    expect(missingNations({ count: 2, each: 2, filters: only([6]) })).toBe(2)
  })

  it('nunca reparte de menos', () => {
    const filters = only([6])
    expect(() => dealGame({ count: 3, each: 1, filters }, matchingNations(filters))).toThrow()
    expect(() => dealGame({ count: 2, each: 2, filters }, matchingNations(filters))).toThrow()
  })

  it('con 2 por jugador no repite ninguna y cada uno elige una de las suyas, en orden', () => {
    let game = dealGame({ count: 4, each: 2, filters: DEFAULT_FILTERS }, matchingNations(DEFAULT_FILTERS))
    expect(new Set(game.players.flatMap((p) => p.options.map((n) => n.id))).size).toBe(8)
    expect(game.players.every((p) => p.nation === null)).toBe(true)
    const second = game.players[0].options[1]
    // Una nación ajena no se puede elegir.
    expect(nextPicker(pickNation(game, 0, game.players[1].options[0].id))).toBe(0)
    game = pickNation(game, 0, second.id)
    expect(game.players[0].nation).toBe(second)
    expect(nextPicker(game)).toBe(1)
    expect(nextPicker(pickNation(game, 0, null))).toBe(0)
  })

  it('sin nombre, numera a los jugadores desde 1', () => {
    const names = ['  ', ' Ana ', '', '']
    expect(playerName(NO_NAMES, 0)).toBe('Player 1')
    expect(playerName(names, 0)).toBe('Player 1')
    expect(playerName(names, 1)).toBe('Ana')
  })

  it.each([1, 2])('con %i por jugador, volver a sortear da naciones que nadie recibió', (each) => {
    const deck = matchingNations(DEFAULT_FILTERS)
    const game = { ...dealGame({ count: 3, each, filters: DEFAULT_FILTERS }, deck), first: 1 }
    const pool = redrawPool(game)
    expect(pool).toHaveLength(deck.length - 3 * each)
    const next = redrawNation(game, 1, pool)
    expect(next.players[1].options).toEqual(pool.slice(0, each))
    expect(next.players[1].nation).toBe(each === 1 ? pool[0] : null)
    expect([next.players[0], next.players[2], next.first]).toEqual([game.players[0], game.players[2], 1])
    expect(restorePlayer(next, 1, game)).toEqual(game)
  })

  it('no se puede volver a sortear si no quedan naciones para eso', () => {
    const filters = only([6])
    const total = matchingNations(filters).length
    expect(canRedraw(dealGame({ count: total, each: 1, filters }, matchingNations(filters)))).toBe(false)
    expect(canRedraw(dealGame({ count: 2, each: 2, filters: DEFAULT_FILTERS }, matchingNations(DEFAULT_FILTERS)))).toBe(
      true,
    )
  })

  it.each([
    [4, ['', '', '', ''], []],
    [3, ['Ana', 'Bruno', ' ana', ''], [2]],
    [2, ['Ana', 'Bruno', 'Ana', ''], []],
    [2, ['player 2', '', '', ''], [0]],
    [2, ['Player 1', '', '', ''], []],
    [3, ['', 'Ana', 'Ana', ''], [2]],
  ])('nombres repetidos entre %i jugadores: %j', (count, names, expected) => {
    expect(repeatedNames({ count, names })).toEqual(expected)
  })
})

describe('Solo', () => {
  const nations = matchingNations(DEFAULT_FILTERS)
  const config = (each) => ({ ...newConfig(DEFAULT_FILTERS), count: 1, each })

  it('el Bot recibe siempre una, distinta de las del jugador', () => {
    for (const each of [1, 2]) {
      const game = dealGame(config(each), nations)
      expect(game).toMatchObject({ mode: 'solo', difficulty: 'chieftain' })
      expect(game.players[0].options).toHaveLength(each)
      expect(game.players[0].options).not.toContain(game.bot)
      expect(redrawPool(game)).toHaveLength(nations.length - each - 1)
      const next = redrawBoth(game, redrawPool(game))
      expect(new Set([...next.players[0].options, next.bot]).size).toBe(each + 1)
    }
  })

  it('hace falta una nación más que en Practice', () => {
    const all = nations.slice(0, 1)
    expect(() => dealGame(config(1), all)).toThrow()
    expect(dealGame({ ...config(1), mode: 'practice' }, all).mode).toBe('practice')
    // Classics, complexity 3 y ruthless: solo Vikings.
    const filters = { ...DEFAULT_FILTERS, boxes: ['classics'], complexity: [3], aggression: ['ruthless'] }
    expect(missingNations({ ...config(1), filters })).toBe(1)
    expect(missingNations({ ...config(2), filters })).toBe(2)
    expect(missingNations({ ...config(1), filters, mode: 'practice' })).toBe(0)
  })
})
