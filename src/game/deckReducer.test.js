import { describe, expect, it } from 'vitest'
import { BACK, EMPTY, deckReducer, hasProgress, initDeckState } from './deckReducer.js'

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
    expect(initDeckState(deck)).toEqual({ deck, card: BACK, total: 2, tradeRoutes: true, previous: null })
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

describe('deckReducer: shuffle y undoShuffle', () => {
  it('rearma el estado con el mazo de la acción, muestra el dorso y guarda el anterior', () => {
    const played = deckReducer(initDeckState(nations('A', 'B')), { type: 'draw' })
    const deck = nations('X', 'Y')
    expect(deckReducer(played, { type: 'shuffle', deck })).toEqual({
      deck,
      card: BACK,
      total: 2,
      tradeRoutes: true,
      previous: { deck: played.deck, card: played.card, total: 2, tradeRoutes: true },
    })
  })

  it('undoShuffle vuelve exactamente al estado previo', () => {
    const played = deckReducer(initDeckState(nations('A', 'B')), { type: 'draw' })
    const shuffled = deckReducer(played, { type: 'shuffle', deck: nations('X', 'Y') })
    expect(deckReducer(shuffled, { type: 'undoShuffle' })).toEqual(played)
  })

  it('barajar dos veces seguidas no pierde el undo de la partida', () => {
    const played = deckReducer(initDeckState(nations('A', 'B')), { type: 'draw' })
    const once = deckReducer(played, { type: 'shuffle', deck: nations('X', 'Y') })
    const twice = deckReducer(once, { type: 'shuffle', deck: nations('Y', 'X') })
    expect(deckReducer(twice, { type: 'undoShuffle' })).toEqual(played)
  })

  it('cambiar el filtro con otro tamaño de mazo no cuenta como progreso', () => {
    const fresh = initDeckState(nations('A', 'B', 'C'))
    const filtered = deckReducer(fresh, { type: 'shuffle', deck: nations('A'), tradeRoutes: false })
    expect(filtered).toMatchObject({ total: 1, tradeRoutes: false, previous: null })
    const back = deckReducer(filtered, { type: 'shuffle', deck: nations('A', 'B', 'C'), tradeRoutes: true })
    expect(back).toMatchObject({ total: 3, tradeRoutes: true, previous: null })
  })

  it('undoShuffle también devuelve el filtro y el total', () => {
    const played = deckReducer(initDeckState(nations('A', 'B', 'C')), { type: 'draw' })
    const filtered = deckReducer(played, { type: 'shuffle', deck: nations('A'), tradeRoutes: false })
    expect(deckReducer(filtered, { type: 'undoShuffle' })).toEqual(played)
  })

  it('rebarajar después de cambiar el filtro no deja un undo que lo revierta', () => {
    const played = deckReducer(initDeckState(nations('A', 'B', 'C')), { type: 'draw' })
    const filtered = deckReducer(played, { type: 'shuffle', deck: nations('A', 'B'), tradeRoutes: false })
    const again = deckReducer(filtered, { type: 'shuffle', deck: nations('B', 'A'), tradeRoutes: false })
    expect(again).toMatchObject({ tradeRoutes: false, previous: null })
  })

  it('volver a tocar el filtro conserva el undo de la partida', () => {
    const played = deckReducer(initDeckState(nations('A', 'B', 'C')), { type: 'draw' })
    const off = deckReducer(played, { type: 'shuffle', deck: nations('A', 'B'), tradeRoutes: false })
    const on = deckReducer(off, { type: 'shuffle', deck: nations('C', 'B', 'A'), tradeRoutes: true })
    expect(deckReducer(on, { type: 'undoShuffle' })).toEqual(played)
  })

  it('barajar sin indicar filtro conserva el actual', () => {
    const state = initDeckState(nations('A'), false)
    expect(deckReducer(state, { type: 'shuffle', deck: nations('A') }).tradeRoutes).toBe(false)
  })

  it('barajar un mazo sin progreso no crea nada que deshacer', () => {
    const fresh = initDeckState(nations('A', 'B'))
    expect(deckReducer(fresh, { type: 'shuffle', deck: nations('B', 'A') }).previous).toBeNull()
  })

  it('robar después de barajar descarta el undo', () => {
    const played = deckReducer(initDeckState(nations('A', 'B')), { type: 'draw' })
    const shuffled = deckReducer(played, { type: 'shuffle', deck: nations('X', 'Y') })
    expect(shuffled.previous).not.toBeNull()
    const drawn = deckReducer(shuffled, { type: 'draw' })
    expect(drawn.previous).toBeNull()
    expect(deckReducer(drawn, { type: 'undoShuffle' })).toBe(drawn)
  })

  it('undoShuffle sin nada que deshacer devuelve el mismo estado', () => {
    const state = initDeckState(nations('A'))
    expect(deckReducer(state, { type: 'undoShuffle' })).toBe(state)
  })
})

describe('hasProgress', () => {
  it('es falso con el mazo recién barajado y verdadero tras robar', () => {
    const state = initDeckState(nations('A', 'B'))
    expect(hasProgress(state)).toBe(false)
    expect(hasProgress(deckReducer(state, { type: 'draw' }))).toBe(true)
  })
})

describe('deckReducer: acción desconocida', () => {
  it('devuelve el mismo estado', () => {
    const state = initDeckState(nations('A'))
    expect(deckReducer(state, { type: 'nope' })).toBe(state)
  })
})
