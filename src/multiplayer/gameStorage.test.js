// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_FILTERS, matchingNations } from '../filters/filters.js'
import { NO_NAMES, dealGame, pickNation } from './game.js'
import { GAME_KEY, OLD_GAME_KEYS, loadGame, parseGame, saveGame, watchGame } from './gameStorage.js'

// Con Trade Routes, para que cualquier nación pueda estar en el reparto.
const FILTERS = { ...DEFAULT_FILTERS, tradeRoutes: true }
const NOTHING = { config: null, game: null }
const nations = ['a-03', 'a-04']
const text = (changes) => JSON.stringify({ count: 3, filters: FILTERS, game: null, ...changes })
const withGame = (changes) => text({ game: { filters: FILTERS, nations, ...changes } })

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('parseGame', () => {
  it.each([
    ['ausente', null],
    ['no es JSON', '{count'],
    ['número', '7'],
    ['lista', '[]'],
    ['menos de 2 jugadores', text({ count: 1 })],
    ['más de 4 jugadores', text({ count: 5 })],
    ['cantidad no entera', text({ count: 2.5 })],
    ['cantidad como texto', text({ count: '2' })],
    ['sin filtros', text({ filters: undefined })],
    ['filtros inválidos', text({ filters: { ...FILTERS, boxes: ['x'] } })],
  ])('%s: nada guardado', (_, saved) => {
    expect(parseGame(saved)).toEqual(NOTHING)
  })

  it.each([
    ['nación desconocida', withGame({ nations: ['a-03', 'x'] })],
    ['clave heredada del prototipo', withGame({ nations: ['a-03', 'constructor'] })],
    ['nación repetida', withGame({ nations: ['a-03', 'a-03'] })],
    ['una sola nación', withGame({ nations: ['a-03'] })],
    ['naciones no es lista', withGame({ nations: 'a-03' })],
    ['nación que los filtros no permiten', withGame({ filters: { ...FILTERS, boxes: ['classics'] } })],
    ['filtros del reparto inválidos', withGame({ filters: null })],
    ['reparto no es objeto', text({ game: 5 })],
    ['sin elegir y sin opciones', withGame({ nations: ['a-03', null] })],
    ['opciones no es lista', withGame({ options: 'x' })],
    ['opciones de un jugador no es lista', withGame({ options: [['a-03'], 'a-04'] })],
    ['faltan opciones de un jugador', withGame({ options: [['a-03']] })],
    ['sin opciones para elegir', withGame({ options: [[], []] })],
    ['tres opciones', withGame({ options: [['a-03', 'a-05', 'a-06'], ['a-04', 'a-07', 'a-08']] })],
    ['distinta cantidad de opciones', withGame({ options: [['a-03', 'a-05'], ['a-04']] })],
    ['opción repetida entre jugadores', withGame({ options: [['a-03', 'a-05'], ['a-04', 'a-05']] })],
    ['eligió una que no era suya', withGame({ options: [['a-05', 'a-06'], ['a-04', 'a-07']] })],
    ['sin elegir con una sola opción', withGame({ nations: ['a-03', null], options: [['a-03'], ['a-04']] })],
  ])('%s: descarta el reparto y conserva la configuración', (_, saved) => {
    expect(parseGame(saved)).toEqual({
      config: { count: 3, each: 1, filters: FILTERS, names: NO_NAMES },
      game: null,
    })
  })

  it.each([0, 3, 1.5, '2', null])('naciones por jugador inválidas (%s): vuelve a 1', (each) => {
    expect(parseGame(text({ each })).config.each).toBe(1)
  })

  it.each([
    ['no es lista', 'Ana'],
    ['faltan lugares', ['Ana']],
    ['uno no es texto', ['Ana', 7, '', '']],
    ['uno demasiado largo', ['Ana', 'x'.repeat(25), '', '']],
  ])('nombres inválidos (%s): los descarta', (_, names) => {
    expect(parseGame(text({ names })).config.names).toEqual(NO_NAMES)
  })

  it.each([undefined, '0', -1, 2, 0.5])('jugador inicial inválido (%s): conserva el reparto', (first) => {
    const { game } = parseGame(withGame({ first }))
    expect(game.first).toBeNull()
    expect(game.players).toHaveLength(2)
  })

  it('arma las naciones desde los datos de la app, sin copiar claves de más', () => {
    const { config, game } = parseGame(withGame({ extra: 1 }))
    expect(config).toEqual({ count: 3, each: 1, filters: FILTERS, names: NO_NAMES })
    expect(Object.keys(game)).toEqual(['filters', 'players', 'first'])
    expect(game.players.map((p) => p.nation)).toEqual(
      nations.map((id) => matchingNations(FILTERS).find((n) => n.id === id)),
    )
  })
})

describe('loadGame y saveGame', () => {
  const config = { count: 4, each: 1, filters: { ...FILTERS, tradeRoutes: false }, names: ['Ana', '', '', ''] }

  it('guarda y recupera, con y sin reparto', () => {
    saveGame(config, null)
    expect(loadGame()).toEqual({ config, game: null })
    const game = { ...dealGame(config, matchingNations(config.filters)), first: 3 }
    saveGame(config, game)
    expect(loadGame()).toEqual({ config, game })
  })

  it('guarda y recupera un reparto a medio elegir', () => {
    const two = { ...config, each: 2 }
    const dealt = dealGame(two, matchingNations(two.filters))
    const game = pickNation(dealt, 0, dealt.players[0].options[1].id)
    saveGame(two, game)
    expect(loadGame()).toEqual({ config: two, game })
  })

  it.each(OLD_GAME_KEYS)('lee la partida guardada en %s y la pasa a la clave nueva', (key) => {
    localStorage.setItem(key, withGame())
    const old = loadGame()
    expect(old.config.names).toEqual(NO_NAMES)
    expect(old.game.first).toBeNull()
    saveGame(old.config, old.game)
    expect(Object.keys(localStorage)).toEqual([GAME_KEY])
    expect(loadGame()).toEqual(old)
  })

  it('una clave nueva corrupta no tapa la vieja', () => {
    localStorage.setItem(GAME_KEY, '{')
    localStorage.setItem(OLD_GAME_KEYS[0], withGame())
    expect(loadGame().game.players).toHaveLength(2)
  })

  it('sin configuración borra lo guardado', () => {
    for (const key of OLD_GAME_KEYS) localStorage.setItem(key, withGame())
    saveGame(null, null)
    expect(localStorage).toHaveLength(0)
  })

  it('sin acceso a localStorage no falla', () => {
    for (const method of ['getItem', 'setItem', 'removeItem']) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new Error('denied')
      })
    }
    expect(loadGame()).toEqual(NOTHING)
    expect(() => saveGame(config, null)).not.toThrow()
    expect(() => saveGame(null, null)).not.toThrow()
  })
})

describe('watchGame', () => {
  const change = (key) => window.dispatchEvent(new StorageEvent('storage', { key }))

  it('avisa lo que guardó otra pestaña, solo si es de la partida', () => {
    const onChange = vi.fn()
    const stop = watchGame(onChange)
    localStorage.setItem(GAME_KEY, withGame())
    change('otra-app')
    expect(onChange).not.toHaveBeenCalled()
    change(GAME_KEY)
    expect(onChange).toHaveBeenLastCalledWith(loadGame())
    localStorage.clear()
    change(null)
    expect(onChange).toHaveBeenLastCalledWith(NOTHING)
    stop()
    change(GAME_KEY)
    expect(onChange).toHaveBeenCalledTimes(2)
  })
})
