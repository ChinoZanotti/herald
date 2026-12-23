// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_FILTERS } from './filters.js'
import { FILTERS_KEY, loadFilters, parseFilters, saveFilters } from './filtersStorage.js'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('parseFilters', () => {
  it.each([
    ['ausente', null],
    ['no es JSON', '{boxes'],
    ['null', 'null'],
    ['número', '7'],
    ['sin cajas', '{"boxes":[],"tradeRoutes":true}'],
    ['caja desconocida', '{"boxes":["horizons","x"],"tradeRoutes":true}'],
    ['cajas no es lista', '{"boxes":"horizons","tradeRoutes":true}'],
    ['Trade Routes no booleano', '{"boxes":["horizons"],"tradeRoutes":"no"}'],
    ['caja heredada del prototipo', '{"boxes":["constructor"],"tradeRoutes":true}'],
  ])('%s: valores por defecto', (_, text) => {
    expect(parseFilters(text)).toBe(DEFAULT_FILTERS)
  })

  it('acepta un filtro válido, lo ordena, quita repetidos y descarta claves de más', () => {
    const text = '{"boxes":["legends","horizons","legends"],"tradeRoutes":false,"extra":1}'
    expect(parseFilters(text)).toEqual({ boxes: ['horizons', 'legends'], tradeRoutes: false })
  })
})

describe('loadFilters y saveFilters', () => {
  it('guarda y recupera', () => {
    const filters = { boxes: ['classics'], tradeRoutes: false }
    saveFilters(filters)
    expect(loadFilters()).toEqual(filters)
  })

  it('no escribe nada si los filtros son los que ya había', () => {
    saveFilters(DEFAULT_FILTERS)
    expect(localStorage.getItem(FILTERS_KEY)).toBeNull()
  })

  it('sin acceso a localStorage no falla', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(loadFilters()).toBe(DEFAULT_FILTERS)
    expect(() => saveFilters({ boxes: ['classics'], tradeRoutes: true })).not.toThrow()
  })
})
