// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_FILTERS, OPTIONS } from './filters.js'
import { FILTERS_KEY, OLD_FILTERS_KEY, loadFilters, parseFilters, saveFilters } from './filtersStorage.js'

const { complexity, aggression } = OPTIONS
const saved = (changes) => JSON.stringify({ boxes: ['horizons'], tradeRoutes: true, complexity, aggression, ...changes })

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
    ['sin cajas', saved({ boxes: [] })],
    ['caja desconocida', saved({ boxes: ['horizons', 'x'] })],
    ['cajas no es lista', saved({ boxes: 'horizons' })],
    ['caja heredada del prototipo', saved({ boxes: ['constructor'] })],
    ['Trade Routes no booleano', saved({ tradeRoutes: 'no' })],
    ['sin niveles', saved({ complexity: [] })],
    ['nivel fuera de escala', saved({ complexity: [1, 7] })],
    ['nivel como texto', saved({ complexity: ['1'] })],
    ['agresión desconocida', saved({ aggression: ['angry'] })],
    ['faltan los niveles', '{"boxes":["horizons"],"tradeRoutes":true}'],
    ['ninguna nación coincide', saved({ complexity: [5], aggression: ['ruthless'] })],
  ])('%s: valores por defecto', (_, text) => {
    expect(parseFilters(text)).toBe(DEFAULT_FILTERS)
  })

  it('acepta un filtro válido, lo ordena, quita repetidos y descarta claves de más', () => {
    const text = saved({ boxes: ['legends', 'horizons', 'legends'], tradeRoutes: false, complexity: [3, 1, 3], extra: 1 })
    expect(parseFilters(text)).toEqual({
      boxes: ['horizons', 'legends'],
      tradeRoutes: false,
      complexity: [1, 3],
      aggression,
    })
  })
})

describe('loadFilters y saveFilters', () => {
  it('guarda y recupera', () => {
    const filters = { boxes: ['classics'], tradeRoutes: false, complexity: [2, 3], aggression: ['aggressive'] }
    saveFilters(filters)
    expect(loadFilters()).toEqual(filters)
  })

  it.each(['{"boxes":["classics"]}', 'corrupto'])('los valores de fábrica no se guardan y borran lo que había: %s', (text) => {
    localStorage.setItem(FILTERS_KEY, text)
    localStorage.setItem(OLD_FILTERS_KEY, text)
    saveFilters(DEFAULT_FILTERS)
    expect(localStorage).toHaveLength(0)
  })

  it('conserva lo guardado por la versión anterior, sin niveles, y borra la clave vieja al guardar', () => {
    localStorage.setItem(OLD_FILTERS_KEY, '{"boxes":["classics"],"tradeRoutes":false}')
    const old = { ...DEFAULT_FILTERS, boxes: ['classics'], tradeRoutes: false }
    expect(loadFilters()).toEqual(old)
    saveFilters({ ...old, complexity: [2] })
    expect(localStorage.getItem(OLD_FILTERS_KEY)).toBeNull()
    expect(loadFilters().complexity).toEqual([2])
  })

  it('sin acceso a localStorage no falla', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(loadFilters()).toBe(DEFAULT_FILTERS)
    expect(() => saveFilters({ ...DEFAULT_FILTERS, boxes: ['classics'] })).not.toThrow()
  })
})
