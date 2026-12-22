import { afterEach, describe, expect, it, vi } from 'vitest'
import { Deck, shuffleDeck } from './deck.js'

describe('Deck', () => {
  it('tiene las 14 naciones de Horizons con id y nombre únicos', () => {
    expect(Deck).toHaveLength(14)
    expect(new Set(Deck.map((n) => n.id)).size).toBe(14)
    expect(new Set(Deck.map((n) => n.name)).size).toBe(14)
    expect(Deck.every((n) => n.box === 'horizons')).toBe(true)
  })

  it('no usa imágenes (sin arte del juego)', () => {
    expect(Deck.some((n) => 'img' in n)).toBe(false)
  })
})

describe('shuffleDeck', () => {
  afterEach(() => vi.restoreAllMocks())

  it('devuelve una permutación sin mutar el original', () => {
    const original = [1, 2, 3, 4, 5, 6]
    const snapshot = [...original]
    const shuffled = shuffleDeck(original)
    expect(original).toEqual(snapshot)
    expect(shuffled).not.toBe(original)
    expect([...shuffled].sort()).toEqual(snapshot)
  })

  it('funciona con mazos vacíos o de una carta', () => {
    expect(shuffleDeck([])).toEqual([])
    expect(shuffleDeck(['a'])).toEqual(['a'])
  })

  it('es Fisher-Yates: con Math.random = 0 rota hacia la izquierda', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(shuffleDeck([1, 2, 3, 4])).toEqual([2, 3, 4, 1])
  })
})
