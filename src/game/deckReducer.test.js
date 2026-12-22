import { describe, expect, it } from 'vitest'
import { BACK, EMPTY, deckReducer, initDeckState } from './deckReducer.js'

const nations = (...names) => names.map((name, i) => ({ id: `t-${i}`, name }))

// Congela en profundidad para detectar mutaciones del estado.
function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    Object.values(value).forEach(deepFreeze)
  }
  return value
}

describe('initDeckState', () => {
  it('empieza con el dorso y el mazo recibido', () => {
    const deck = nations('A', 'B')
    expect(initDeckState(deck)).toEqual({ deck, card: BACK })
  })
})

describe('deckReducer: draw', () => {
  it('roba la última carta del mazo', () => {
    const state = deepFreeze(initDeckState(nations('A', 'B', 'C')))
    const next = deckReducer(state, { type: 'draw' })
    expect(next.card).toEqual({ status: 'nation', nation: { id: 't-2', name: 'C' } })
    expect(next.deck.map((n) => n.name)).toEqual(['A', 'B'])
  })

  it('no muta el estado anterior', () => {
    const state = deepFreeze(initDeckState(nations('A', 'B')))
    expect(() => deckReducer(state, { type: 'draw' })).not.toThrow()
    expect(state.deck).toHaveLength(2)
  })

  it('reparte cada nación una sola vez y después muestra el mazo vacío', () => {
    const deck = nations('A', 'B', 'C', 'D')
    let state = initDeckState(deck)
    const drawn = []
    for (let i = 0; i < deck.length; i++) {
      state = deckReducer(state, { type: 'draw' })
      drawn.push(state.card.nation.name)
    }
    expect(drawn.sort()).toEqual(['A', 'B', 'C', 'D'])
    expect(state.deck).toHaveLength(0)

    state = deckReducer(state, { type: 'draw' })
    expect(state.card).toBe(EMPTY)
  })

  it('con el mazo vacío y la carta vacía ya visible devuelve el mismo estado', () => {
    const state = deckReducer(initDeckState([]), { type: 'draw' })
    expect(deckReducer(state, { type: 'draw' })).toBe(state)
  })
})

describe('deckReducer: shuffle', () => {
  it('rearma el estado con el mazo de la acción y muestra el dorso', () => {
    const played = deckReducer(initDeckState(nations('A')), { type: 'draw' })
    const deck = nations('X', 'Y')
    expect(deckReducer(played, { type: 'shuffle', deck })).toEqual({ deck, card: BACK })
  })
})

describe('deckReducer: acción desconocida', () => {
  it('devuelve el mismo estado', () => {
    const state = initDeckState(nations('A'))
    expect(deckReducer(state, { type: 'nope' })).toBe(state)
  })
})
