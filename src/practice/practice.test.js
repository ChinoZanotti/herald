import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, matchingNations } from '../filters/filters.js'
import { dealGame } from '../multiplayer/game.js'
import { PRACTICE_TURNS, finishPractice, onlyTurnChanged, practicePhase, stepBack, stepForward } from './practice.js'
import { cleanUpText } from './practiceSteps.js'

const deck = matchingNations(DEFAULT_FILTERS)
const start = dealGame({ count: 1, each: 1, filters: DEFAULT_FILTERS }, deck)

describe('practice', () => {
  it('va de la preparación al turno 12, al final, y vuelve por el mismo camino', () => {
    const forward = [start]
    for (let i = 0; i <= PRACTICE_TURNS; i++) forward.push(stepForward(forward.at(-1)))
    expect(forward.map((g) => g.turn)).toEqual([null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12])
    expect(forward.map(practicePhase)).toEqual(['setup', ...Array(12).fill('play'), 'done'])
    expect(stepForward(forward.at(-1))).toBe(forward.at(-1))

    let game = forward.at(-1)
    for (const expected of forward.toReversed().slice(1)) {
      game = stepBack(game)
      expect(game).toEqual(expected)
    }
    expect(stepBack(game)).toBe(game)
  })

  it('se puede terminar antes y retomar en ese turno, pero no sin haber empezado', () => {
    const game = { ...start, turn: 5 }
    expect(finishPractice(game)).toEqual({ ...game, finished: true })
    expect(stepBack(finishPractice(game))).toEqual(game)
    expect(finishPractice(start)).toBe(start)
  })

  it('distingue un cambio de turno de otra partida o de otra etapa', () => {
    const game = { ...start, turn: 5 }
    const other = { ...dealGame({ count: 1, each: 1, filters: DEFAULT_FILTERS }, deck.slice(1)), turn: 6 }
    expect(onlyTurnChanged(game, { ...game, turn: 6 })).toBe(true)
    expect(onlyTurnChanged(game, other)).toBe(false)
    expect(onlyTurnChanged(game, start)).toBe(false)
    expect(onlyTurnChanged(game, finishPractice(game))).toBe(false)
    expect(onlyTurnChanged(game, null)).toBe(false)
    expect(onlyTurnChanged(null, null)).toBe(false)
  })
})

describe('Clean-up', () => {
  it('solo las naciones con Clean-up propio remiten a su Power card', () => {
    expect(cleanUpText({ id: 'c-07' })).toContain('or what your Power card says instead')
    expect(cleanUpText({ id: 'b-03' })).not.toContain('Power card')
  })
})
