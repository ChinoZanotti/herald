// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_FILTERS, matchingNations } from '../filters/filters.js'
import { NO_NAMES, dealGame, pickNation } from './game.js'
import { GAME_KEY, OLD_GAME_KEYS, loadGame, parseGame, saveGame, watchGame } from './gameStorage.js'

// Con Trade Routes, para que cualquier nación pueda estar en el reparto.
const FILTERS = { ...DEFAULT_FILTERS, tradeRoutes: true }
const DEFAULTS = { mode: 'solo', difficulty: 'chieftain', campaignDifficulty: 'chieftain' }
const NOTHING = { config: null, game: null }
const nations = ['a-03', 'a-04']
const text = (changes) => JSON.stringify({ count: 3, filters: FILTERS, game: null, ...changes })
const withGame = (changes) => text({ game: { filters: FILTERS, nations, ...changes } })

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('checklist guardado', () => {
  it('va y vuelve con la partida', () => {
    const checklist = { commons: 'legends', done: ['cards', 'fame'] }
    const { config, game } = parseGame(withGame({ checklist }))
    expect(game.checklist).toEqual(checklist)
    saveGame(config, game)
    expect(loadGame().game).toEqual(game)
  })

  it('si no vale se ignora, sin perder la partida', () => {
    for (const checklist of [null, 'x', { done: ['x'] }, { commons: 'x' }]) {
      const { game } = parseGame(withGame({ checklist }))
      expect(game.players).toHaveLength(2)
      expect(game).not.toHaveProperty('checklist')
    }
  })
})

describe('parseGame', () => {
  it.each([
    ['ausente', null],
    ['no es JSON', '{count'],
    ['número', '7'],
    ['lista', '[]'],
    ['sin jugadores', text({ count: 0 })],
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
    ['varias naciones en Practice', withGame({ mode: 'practice' })],
    ['modo desconocido', withGame({ mode: 'constructor' })],
    ['naciones no es lista', withGame({ nations: 'a-03' })],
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
      config: { count: 3, ...DEFAULTS, each: 1, filters: FILTERS, names: NO_NAMES },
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
    expect(config).toEqual({ count: 3, ...DEFAULTS, each: 1, filters: FILTERS, names: NO_NAMES })
    expect(Object.keys(game)).toEqual(['mode', 'filters', 'players', 'first'])
    expect(game.players.map((p) => p.nation)).toEqual(
      nations.map((id) => matchingNations(FILTERS).find((n) => n.id === id)),
    )
  })
})

describe('parseGame: Practice', () => {
  const practice = (changes) =>
    parseGame(text({ count: 1, game: { mode: 'practice', filters: FILTERS, nations: ['a-03'], ...changes } })).game

  it.each([
    [undefined, undefined, null, false],
    [1, false, 1, false],
    [12, true, 12, true],
    [5, 'true', 5, false],
    [0, true, null, false],
    [13, true, null, false],
    [2.5, false, null, false],
    ['3', false, null, false],
    [null, true, null, false],
  ])('turno %s, terminada %s: queda %s y %s', (turn, finished, expectedTurn, expectedFinished) => {
    expect(practice({ turn, finished })).toMatchObject({ mode: 'practice', turn: expectedTurn, finished: expectedFinished })
  })

  it('sin nación elegida no hay turno', () => {
    const game = practice({ nations: [null], options: [['a-03', 'a-04']], turn: 4, finished: true })
    expect(game).toMatchObject({ turn: null, finished: false })
  })
})

describe('parseGame: Solo', () => {
  const solo = (changes) =>
    parseGame(
      text({
        count: 1,
        mode: 'solo',
        game: { mode: 'solo', filters: FILTERS, nations: ['a-03'], bot: 'a-04', difficulty: 'overlord', ...changes },
      }),
    ).game

  it('lee la nación del Bot y la dificultad', () => {
    expect(solo()).toMatchObject({ mode: 'solo', bot: { id: 'a-04' }, difficulty: 'overlord' })
    expect(solo({ nations: [null], options: [['a-03', 'a-05']] }).players[0].nation).toBeNull()
  })

  it.each([
    ['sin Bot', { bot: undefined }],
    ['Bot desconocido', { bot: 'constructor' }],
    ['la misma nación que el jugador', { bot: 'a-03' }],
    ['una de las que no eligió', { options: [['a-03', 'a-04']] }],
    ['más de un jugador', { nations: ['a-03', 'a-05'] }],
  ])('%s: descarta el reparto', (_, changes) => {
    expect(solo(changes)).toBeNull()
  })

  it('conserva la partida si una nación ya no entra en sus filtros', () => {
    const filters = { ...FILTERS, boxes: ['classics'] }
    expect(parseGame(withGame({ filters })).game.players.map(({ nation }) => nation.id)).toEqual(['a-03', 'a-04'])
    expect(solo({ filters }).bot.id).toBe('a-04')
  })

  it('la dificultad de la campaña admite Supreme Ruler y va aparte de la de Solo', () => {
    const { config } = parseGame(text({ difficulty: 'overlord', campaignDifficulty: 'supreme' }))
    expect(config).toMatchObject({ difficulty: 'overlord', campaignDifficulty: 'supreme' })
    expect(parseGame(text({ campaignDifficulty: 'x' })).config.campaignDifficulty).toBe('chieftain')
    expect(parseGame(text({ difficulty: 'imperator', campaignDifficulty: undefined })).config.campaignDifficulty).toBe('imperator')
  })

  it.each([undefined, 'supreme', 'constructor', 3])('dificultad inválida (%s): vuelve a Chieftain', (difficulty) => {
    expect(solo({ difficulty }).difficulty).toBe('chieftain')
    expect(parseGame(text({ difficulty })).config.difficulty).toBe('chieftain')
  })

  it('sin modo guardado, 1 jugador era Practice', () => {
    expect(parseGame(text({ count: 1 })).config.mode).toBe('practice')
    expect(parseGame(text({ count: 1, mode: 'group' })).config.mode).toBe('practice')
    expect(parseGame(text({ count: 2 })).config.mode).toBe('solo')
  })
})

describe('loadGame y saveGame', () => {
  const config = { count: 4, ...DEFAULTS, each: 1, filters: { ...FILTERS, tradeRoutes: false }, names: ['Ana', '', '', ''] }

  it('guarda y recupera, con y sin reparto', () => {
    saveGame(config, null)
    expect(loadGame()).toEqual({ config, game: null })
    const game = { ...dealGame(config, matchingNations(config.filters)), first: 3 }
    saveGame(config, game)
    expect(loadGame()).toEqual({ config, game })
  })

  it('guarda y recupera Practice con su turno', () => {
    const one = { ...config, count: 1, mode: 'practice' }
    const game = { ...dealGame(one, matchingNations(one.filters)), turn: 7, finished: true }
    saveGame(one, game)
    expect(loadGame()).toEqual({ config: one, game })
  })

  it('guarda y recupera Solo, con el Bot y su dificultad', () => {
    const one = { ...config, count: 1, difficulty: 'sovereign', each: 2 }
    const game = dealGame(one, matchingNations(one.filters))
    saveGame(one, game)
    expect(loadGame()).toEqual({ config: one, game })
  })

  it('conserva una partida v4 de Practice', () => {
    const game = { mode: 'practice', filters: FILTERS, options: [['a-03']], nations: ['a-03'], first: null, turn: 5, finished: false }
    localStorage.setItem('herald:game:v4', text({ count: 1, each: 1, names: NO_NAMES, game }))
    const old = loadGame()
    expect(old.config.mode).toBe('practice')
    expect(old.game).toMatchObject({ mode: 'practice', turn: 5 })
    saveGame(old.config, old.game)
    expect(Object.keys(localStorage)).toEqual([GAME_KEY])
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

  it('conserva todo lo de una partida v3 a medio elegir', () => {
    const game = { filters: FILTERS, options: [['a-03', 'a-05'], ['a-04', 'a-06']], nations: ['a-03', null], first: 1 }
    const v3 = { count: 2, each: 2, filters: FILTERS, names: ['Ana', '', '', ''], game }
    localStorage.setItem('herald:game:v3', JSON.stringify(v3))
    const old = loadGame()
    expect(old.config).toEqual({ count: 2, ...DEFAULTS, each: 2, filters: FILTERS, names: v3.names })
    expect(old.game).toMatchObject({ mode: 'group', first: 1 })
    expect(old.game.players.map(({ nation }) => nation?.id)).toEqual(['a-03', undefined])
    saveGame(old.config, old.game)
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

  it('avisa si borraron una clave vieja, pero no si los datos pasaron a la nueva', () => {
    const onChange = vi.fn()
    const stop = watchGame(onChange)
    localStorage.setItem(GAME_KEY, withGame())
    change(OLD_GAME_KEYS[0])
    expect(onChange).not.toHaveBeenCalled()
    localStorage.clear()
    change(OLD_GAME_KEYS[0])
    expect(onChange).toHaveBeenCalledWith(NOTHING)
    stop()
  })
})
