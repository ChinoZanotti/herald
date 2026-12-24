// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_FILTERS, matchingNations } from '../filters/filters.js'
import { NO_NAMES, dealGame } from './game.js'
import { GAME_KEY, OLD_GAME_KEY, loadGame, parseGame, saveGame } from './gameStorage.js'

const NOTHING = { config: null, game: null }
const nations = ['a-03', 'a-04']
const text = (changes) => JSON.stringify({ count: 3, filters: DEFAULT_FILTERS, game: null, ...changes })
const withGame = (changes) => text({ game: { filters: DEFAULT_FILTERS, nations, ...changes } })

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
    ['filtros inválidos', text({ filters: { ...DEFAULT_FILTERS, boxes: ['x'] } })],
  ])('%s: nada guardado', (_, saved) => {
    expect(parseGame(saved)).toEqual(NOTHING)
  })

  it.each([
    ['nación desconocida', withGame({ nations: ['a-03', 'x'] })],
    ['clave heredada del prototipo', withGame({ nations: ['a-03', 'constructor'] })],
    ['nación repetida', withGame({ nations: ['a-03', 'a-03'] })],
    ['una sola nación', withGame({ nations: ['a-03'] })],
    ['naciones no es lista', withGame({ nations: 'a-03' })],
    ['nación que los filtros no permiten', withGame({ filters: { ...DEFAULT_FILTERS, boxes: ['classics'] } })],
    ['filtros del reparto inválidos', withGame({ filters: null })],
    ['reparto no es objeto', text({ game: 5 })],
  ])('%s: descarta el reparto y conserva la configuración', (_, saved) => {
    expect(parseGame(saved)).toEqual({ config: { count: 3, filters: DEFAULT_FILTERS, names: NO_NAMES }, game: null })
  })

  it.each([
    ['no es lista', 'Ana'],
    ['faltan lugares', ['Ana']],
    ['uno no es texto', ['Ana', 7, '', '']],
    ['uno demasiado largo', ['Ana', 'x'.repeat(25), '', '']],
  ])('nombres inválidos (%s): los descarta', (_, names) => {
    expect(parseGame(text({ names })).config).toEqual({ count: 3, filters: DEFAULT_FILTERS, names: NO_NAMES })
  })

  it.each([undefined, '0', -1, 2, 0.5])('jugador inicial inválido (%s): conserva el reparto', (first) => {
    const { game } = parseGame(withGame({ first }))
    expect(game.first).toBeNull()
    expect(game.players).toHaveLength(2)
  })

  it('arma las naciones desde los datos de la app, sin copiar claves de más', () => {
    const { config, game } = parseGame(withGame({ extra: 1 }))
    expect(config).toEqual({ count: 3, filters: DEFAULT_FILTERS, names: NO_NAMES })
    expect(Object.keys(game)).toEqual(['filters', 'players', 'first'])
    expect(game.players.map((p) => p.nation)).toEqual(
      nations.map((id) => matchingNations(DEFAULT_FILTERS).find((n) => n.id === id)),
    )
  })
})

describe('loadGame y saveGame', () => {
  const config = { count: 4, filters: { ...DEFAULT_FILTERS, tradeRoutes: false }, names: ['Ana', '', '', ''] }

  it('guarda y recupera, con y sin reparto', () => {
    saveGame(config, null)
    expect(loadGame()).toEqual({ config, game: null })
    const game = { ...dealGame(config, matchingNations(config.filters)), first: 3 }
    saveGame(config, game)
    expect(loadGame()).toEqual({ config, game })
  })

  it('lee la partida v1 y la pasa a v2', () => {
    localStorage.setItem(OLD_GAME_KEY, withGame())
    const old = loadGame()
    expect(old.config.names).toEqual(NO_NAMES)
    expect(old.game.first).toBeNull()
    saveGame(old.config, old.game)
    expect(localStorage.getItem(OLD_GAME_KEY)).toBeNull()
    expect(loadGame()).toEqual(old)
  })

  it('sin configuración borra lo guardado', () => {
    localStorage.setItem(OLD_GAME_KEY, withGame())
    saveGame(config, null)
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
