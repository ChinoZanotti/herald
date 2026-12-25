// @vitest-environment jsdom
import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import { FILTERS_KEY } from '../filters/filtersStorage.js'
import { GAME_KEY } from '../multiplayer/gameStorage.js'
import { TAP_COOLDOWN_MS } from '../game/tapGuard.js'
import { installDialog } from '../test/dialog.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()
window.scrollTo = () => {}

let container
let root

const title = () => container.querySelector('h1').firstChild.textContent
const button = (text) =>
  [...container.querySelectorAll('button')].find(
    (b) => b.textContent.trim().startsWith(text) || b.getAttribute('aria-label') === text,
  )
const press = (text) => act(() => button(text).click())
const settle = () => act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
const click = (text) => {
  press(text)
  settle()
}
// Retoma desde "Players" lo primero que esté en curso: la partida o, si no hay, la campaña.
const resume = () => {
  click('Players')
  act(() => container.querySelector('section .h-summary').click())
  settle()
}
const names = () => [...container.querySelectorAll('.h-player h3')].map((h) => h.textContent)
const remount = () => {
  act(() => root.unmount())
  mount()
}
const mount = () => {
  root = createRoot(container)
  act(() =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  )
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(history, 'go').mockImplementation((delta) => {
    const depth = (history.state?.heraldLayer ?? 0) + delta
    history.replaceState(depth > 0 ? { heraldLayer: depth } : null, '')
  })
  container = document.createElement('div')
  document.body.append(container)
  mount()
})

afterEach(() => {
  act(() => root.unmount())
  vi.runAllTimers()
  container.remove()
  localStorage.clear()
  vi.useRealTimers()
  vi.restoreAllMocks()
  history.replaceState(null, '')
})

const stored = () => JSON.parse(localStorage.getItem(GAME_KEY))
const seg = (group, index) =>
  act(() => container.querySelectorAll('.h-seg')[group].querySelectorAll('input')[index].click())
const toast = () => container.querySelector('.h-toast')?.textContent
const option = (label) =>
  act(() =>
    [...container.querySelectorAll('dialog .h-option')]
      .find((o) => o.textContent.startsWith(label))
      .querySelector('input')
      .click(),
  )
const difficulty = () => button('Difficulty').textContent
const alone = () => {
  click('Players')
  click('Remove player')
}
const start = () => {
  alone()
  click('Draw nations')
}
// Deja guardada una partida y vuelve a abrir la app en ella.
const open = (changes, config) => {
  const filters = { ...DEFAULT_FILTERS, tradeRoutes: true, ...changes.filters }
  act(() => root.unmount())
  const game = { mode: 'solo', nations: ['a-07'], bot: 'b-08', difficulty: 'chieftain', ...changes, filters }
  localStorage.setItem(GAME_KEY, JSON.stringify({ count: 1, mode: 'solo', filters, ...config, game }))
  mount()
  resume()
}

describe('Solo', () => {
  it('con 1 jugador empieza en Solo y sortea dos naciones distintas', () => {
    alone()
    expect(document.activeElement).toBe(button('Add player'))
    expect(container.querySelector('main [role="status"]').textContent).toContain('against a Bot')
    expect(difficulty()).toContain('Chieftain')
    click('Draw nations')
    expect(title()).toBe('Solo game')
    expect(new Set(names()).size).toBe(2)
    expect([...container.querySelectorAll('.h-player h2')].map((h) => h.textContent)).toEqual(['You', 'Bot'])
  })

  it('abrir la app no borra una partida que no se pudo leer', () => {
    act(() => root.unmount())
    const filters = { ...DEFAULT_FILTERS }
    const saved = JSON.stringify({ count: 1, mode: 'solo', filters, game: { mode: 'nuevo', nations: ['a-07'], filters } })
    localStorage.setItem(GAME_KEY, saved)
    mount()
    expect(localStorage.getItem(GAME_KEY)).toBe(saved)
  })

  it('"Clear data" también borra una partida que no se pudo leer', () => {
    act(() => root.unmount())
    localStorage.setItem(FILTERS_KEY, JSON.stringify({ ...DEFAULT_FILTERS, tradeRoutes: true }))
    localStorage.setItem(GAME_KEY, '{"count":9}')
    mount()
    click('Settings')
    click('Clear data')
    expect(localStorage.getItem(GAME_KEY)).toBeNull()
  })

  it('con 2 o más jugadores dice qué hay con 1', () => {
    click('Players')
    expect(container.textContent).toContain('Set 1 player for Solo, Practice or Campaign.')
  })

  it('la carta del Bot muestra la agresión, no la complejidad ni los tokens', () => {
    open({ nations: ['a-07'], bot: 'a-05' })
    const [you, bot] = [...container.querySelectorAll('.h-player')].map((p) => p.textContent)
    expect(you).toContain('of 5')
    expect(bot).toContain('Peaceful')
    expect(bot).not.toContain('of 5')
    expect(bot).not.toContain('Exhaust')
  })

  it('"Practice" oculta la dificultad y sortea una', () => {
    alone()
    seg(0, 1)
    expect(button('Difficulty')).toBeUndefined()
    click('Draw nation')
    expect(title()).toBe('Practice')
    expect(names()).toHaveLength(1)
  })

  it('con 2 se elige antes de ver la del Bot', () => {
    alone()
    seg(1, 1)
    click('Draw nations')
    expect(title()).toBe('Pick your nation')
    expect(container.textContent).toContain('The Bot’s nation is on the next screen')
    const { game } = stored()
    expect(game.options[0]).not.toContain(game.bot)
    act(() => container.querySelectorAll('.h-choice input')[0].click())
    click('Confirm choice')
    expect(names()).toHaveLength(2)
    click('Undo')
    expect(title()).toBe('Pick your nation')
  })

  it('vuelve a sortear una sola o las dos, siempre con "Undo"', () => {
    start()
    const [you, bot] = names()
    click('Redraw for the Bot')
    expect(names()[0]).toBe(you)
    expect([you, bot]).not.toContain(names()[1])
    expect(toast()).toContain(`The Bot gets ${names()[1]}`)
    click('Undo')
    expect(names()).toEqual([you, bot])
    click('Redraw for you')
    expect(names()[1]).toBe(bot)
    expect([you, bot]).not.toContain(names()[0])
    click('Undo')
    click('Redraw both')
    expect(new Set([you, bot, ...names()]).size).toBe(4)
    expect(toast()).toContain(`You get ${names()[0]}, the Bot gets ${names()[1]}`)
    click('Undo')
    expect(names()).toEqual([you, bot])
    expect(toast()).toContain('Previous nations restored')
  })

  it('un doble toque sortea una sola vez', () => {
    start()
    press('Redraw both')
    const drawn = names()
    press('Redraw both')
    expect(names()).toEqual(drawn)
  })

  it('con 2 para elegir, "Redraw both" vuelve a elegir y "Undo" recupera lo elegido', () => {
    alone()
    seg(1, 1)
    click('Draw nations')
    act(() => container.querySelectorAll('.h-choice input')[1].click())
    click('Confirm choice')
    const before = names()
    click('Redraw both')
    expect(title()).toBe('Pick your nation')
    click('Undo')
    expect(names()).toEqual(before)
  })

  it('sin naciones suficientes deshabilita lo que no se puede y dice por qué', () => {
    // Peaceful en Horizons, sin Trade Routes: Inuit, Japanese y Polynesians.
    open({ filters: { boxes: ['horizons'], tradeRoutes: false, aggression: ['peaceful'] }, nations: ['a-05'], bot: 'a-06' })
    expect(button('Redraw for you').disabled).toBe(false)
    expect(button('Redraw for the Bot').disabled).toBe(false)
    const both = button('Redraw both')
    expect(both.disabled).toBe(true)
    expect(document.getElementById(both.getAttribute('aria-describedby')).textContent).toContain('Redraw one at a time')
    open({ filters: { boxes: ['horizons'], tradeRoutes: false, aggression: ['peaceful'] }, options: [['a-05', 'a-10']], nations: ['a-05'], bot: 'a-06' })
    expect(button('Redraw for the Bot').disabled).toBe(true)
    expect(container.textContent).toContain('No spare nations')
  })

  it('la dificultad cambia sin volver a sortear, con "Undo", y queda para la próxima', () => {
    start()
    const drawn = names()
    click('Difficulty')
    option('Overlord')
    expect(difficulty()).toContain('Chieftain')
    click('Apply')
    expect(difficulty()).toContain('1 Progress')
    expect(names()).toEqual(drawn)
    expect([stored().difficulty, stored().game.difficulty]).toEqual(['overlord', 'overlord'])
    click('Undo')
    expect([stored().difficulty, stored().game.difficulty]).toEqual(['chieftain', 'chieftain'])
    expect(difficulty()).toContain('Chieftain')
  })

  it('deshacer la dificultad conserva la elegida para la próxima partida', () => {
    open({}, { difficulty: 'imperator' })
    click('Difficulty')
    option('Overlord')
    click('Apply')
    click('Undo')
    expect([stored().difficulty, stored().game.difficulty]).toEqual(['imperator', 'chieftain'])
  })

  it('cerrar el panel de dificultad descarta lo marcado', () => {
    start()
    click('Difficulty')
    option('Warlord')
    click('Close')
    expect(difficulty()).toContain('Chieftain')
    expect(toast()).toBeUndefined()
  })

  it('"Bot setup" y "Special setup" muestran pasos distintos', () => {
    open({ nations: ['c-01'], bot: 'c-08' })
    click('Special setup')
    expect(container.querySelector('dialog').textContent).toContain('Goes face up below your Power card.')
    click('Close')
    click('Bot setup')
    expect(container.querySelector('dialog h2').textContent).toBe('Bot setup: Utopians')
    expect(container.querySelector('dialog').textContent).toContain('Journey table')
  })

  it('sin la caja Horizons avisa qué cambia', () => {
    open({ filters: { boxes: ['classics'], tradeRoutes: false }, nations: ['b-01'] })
    expect(container.textContent).toContain('Playing without Horizons?')
    expect(button('Bot setup')).toBeDefined()
  })

  it('recuerda la partida al recargar', () => {
    start()
    const drawn = names()
    remount()
    resume()
    expect(title()).toBe('Solo game')
    expect(names()).toEqual(drawn)
  })

  it('reemplaza a la de Practice, y "Undo" la devuelve con su modo', () => {
    alone()
    seg(0, 1)
    click('Draw nation')
    click('Players')
    seg(0, 0)
    click('Draw nations')
    expect(title()).toBe('Solo game')
    click('Undo')
    expect(title()).toBe('Practice')
    expect(stored()).toMatchObject({ mode: 'practice', game: { mode: 'practice', turn: null } })
  })

  it('"End game" vuelve a la portada, con "Undo"', () => {
    start()
    const drawn = names()
    click('End game')
    expect(title()).toBe('Draw a nation')
    click('Undo')
    expect(names()).toEqual(drawn)
  })

  it('retoma una partida de Practice guardada antes de Solo', () => {
    act(() => root.unmount())
    const game = { mode: 'practice', filters: DEFAULT_FILTERS, options: [['a-07']], nations: ['a-07'], first: null, turn: 5, finished: false }
    const names = ['', '', '', '']
    localStorage.setItem('herald:game:v4', JSON.stringify({ count: 1, each: 1, filters: DEFAULT_FILTERS, names, game }))
    mount()
    resume()
    expect(title()).toBe('Practice')
    expect(container.querySelector('.type-counter').textContent).toBe('5')
  })
})

describe('Solo en otra pestaña', () => {
  const receive = (game) => {
    localStorage.setItem(GAME_KEY, JSON.stringify({ ...stored(), game }))
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: GAME_KEY })))
  }

  it('toma sus cambios y quita el "Undo", que pisaría algo más nuevo', () => {
    start()
    click('Redraw both')
    expect(toast()).toContain('Undo')
    receive({ ...stored().game, difficulty: 'imperator' })
    expect(difficulty()).toContain('Imperator')
    expect(toast()).toBeUndefined()
  })

  it('si terminó la partida con un panel abierto, vuelve a la portada', () => {
    start()
    click('Difficulty')
    receive(null)
    expect(title()).toBe('Draw a nation')
    expect(container.querySelector('dialog')).toBeNull()
  })

  it('si la reemplazó por otra de grupo, la muestra', () => {
    start()
    receive({ mode: 'group', filters: DEFAULT_FILTERS, nations: ['a-05', 'a-07'], first: null })
    expect(title()).toBe('Your nations')
  })
})
