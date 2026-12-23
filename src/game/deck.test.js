import { afterEach, describe, expect, it, vi } from 'vitest'
import { AGGRESSION } from '../design-system/components/aggression.js'
import { Deck, playableNations, shuffleDeck, specialExhaust } from './deck.js'

const names = (filter) => Deck.filter(filter).map((n) => n.name)

describe('Deck', () => {
  it('tiene las 30 naciones con id y nombre únicos', () => {
    expect(Deck).toHaveLength(30)
    expect(new Set(Deck.map((n) => n.id)).size).toBe(30)
    expect(new Set(Deck.map((n) => n.name)).size).toBe(30)
  })

  it('reparte 14 naciones de Horizons, 8 de Classics y 8 de Legends', () => {
    expect(names((n) => n.box === 'horizons')).toHaveLength(14)
    expect(names((n) => n.box === 'classics')).toHaveLength(8)
    expect(names((n) => n.box === 'legends')).toHaveLength(8)
  })

  it('usa valores válidos de complejidad y agresión', () => {
    for (const n of Deck) {
      expect([1, 2, 3, 4, 5, 6]).toContain(n.complexity)
      expect(Object.keys(AGGRESSION)).toContain(n.aggression)
    }
    expect(names((n) => n.complexity === 6)).toEqual(['Cultists', 'Utopians'])
  })

  it('marca las naciones con Trade Routes y con 3 tokens de Exhaust, nunca las dos cosas', () => {
    expect(names((n) => n.tradeRoutes)).toEqual(['Abbasids', 'Aksumites', 'Guptas', 'Sassanids', 'Tang', 'Wagadou'])
    expect(names((n) => n.exhaustTokens === 3)).toEqual(['Cultists', 'Inuit', 'Polynesians', 'Taino', 'Utopians'])
    expect(names((n) => n.tradeRoutes && n.exhaustTokens)).toEqual([])
  })

  it('no usa imágenes (sin arte del juego)', () => {
    expect(Deck.some((n) => 'img' in n)).toBe(false)
  })
})

describe('playableNations', () => {
  it('con Trade Routes incluye las 30 naciones', () => {
    expect(playableNations({ tradeRoutes: true })).toEqual(Deck)
  })

  it('sin Trade Routes saca solo las 6 que la exigen', () => {
    const playable = playableNations({ tradeRoutes: false })
    expect(playable).toHaveLength(24)
    expect(playable).toEqual(Deck.filter((n) => !n.tradeRoutes))
    expect(Deck).toHaveLength(30)
  })
})

describe('specialExhaust', () => {
  const taino = Deck.find((n) => n.name === 'Taino')
  const romans = Deck.find((n) => n.name === 'Romans')

  it('sin Trade Routes son 3 en vez de 5; con Trade Routes, 4 en vez de 6', () => {
    expect(specialExhaust(taino, { tradeRoutes: false })).toEqual({ tokens: 3, usual: 5 })
    expect(specialExhaust(taino, { tradeRoutes: true })).toEqual({ tokens: 4, usual: 6 })
  })

  it('no avisa nada para las naciones con los tokens habituales', () => {
    expect(specialExhaust(romans, { tradeRoutes: false })).toBeNull()
    expect(specialExhaust(romans, { tradeRoutes: true })).toBeNull()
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
