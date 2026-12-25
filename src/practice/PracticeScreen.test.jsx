// @vitest-environment jsdom
import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { GAME_KEY } from '../multiplayer/gameStorage.js'
import { TAP_COOLDOWN_MS } from '../game/tapGuard.js'
import { installDialog } from '../test/dialog.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()
window.scrollTo = () => {}

let container
let root

const title = () => container.querySelector('h1').firstChild.textContent
const heading = () => container.querySelector('h1').textContent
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
const players = () => [...container.querySelectorAll('.h-player h2')].map((h) => h.textContent)
const fields = () => [...container.querySelectorAll('main input[type="text"]')]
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
  document.title = 'Herald'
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

const status = () => container.querySelector('main > [role="status"]').textContent
const turn = () => container.querySelector('.type-counter')?.textContent
const stored = () => JSON.parse(localStorage.getItem(GAME_KEY)).game
const mode = (index) => container.querySelectorAll('.h-seg')[0].querySelectorAll('input')[index]
const each = (index) => container.querySelectorAll('.h-seg')[1].querySelectorAll('input')[index]
const alone = () => {
  click('Players')
  click('Remove player')
  act(() => mode(1).click())
}
const start = () => {
  alone()
  click('Draw nation')
  click('Start turn 1')
}

describe('Practice', () => {
  it('con 1 jugador no pide nombres y sortea una nación', () => {
    alone()
    expect(container.querySelector('output').textContent).toBe('1 player')
    expect(button('Remove player').disabled).toBe(true)
    expect(fields()).toHaveLength(0)
    expect(container.textContent).toContain('with no Bot')
    click('Draw nation')
    expect(heading()).toBe('Practice, setup')
    expect(players()).toEqual(['Your nation'])
    expect(names()).toHaveLength(1)
    expect(container.textContent).toContain('Exile 15 cards')
  })

  it('cuenta 12 turnos y termina; entre turnos conserva el foco y anuncia', () => {
    start()
    expect(turn()).toBe('1')
    expect(document.activeElement).toBe(container.querySelector('h1'))
    expect(heading()).toBe('Practice, turn 1')
    expect(status()).toBe('')
    const next = button('Next turn')
    next.focus()
    click('Next turn')
    expect(status()).toBe('Turn 2 of 12')
    expect(document.activeElement).toBe(next)
    for (let i = 0; i < 10; i++) click('Next turn')
    expect(turn()).toBe('12')
    expect(container.textContent).toContain('Last turn')
    expect(button('Finish early')).toBeUndefined()
    click('Finish practice')
    expect(title()).toBe('Practice finished')
    expect(document.activeElement).toBe(container.querySelector('h1'))
    expect(container.textContent).toContain('90 or more')
    click('Back to turn 12')
    expect(turn()).toBe('12')
  })

  it('un doble toque avanza un solo turno y no termina la partida', () => {
    start()
    press('Next turn')
    press('Next turn')
    expect(turn()).toBe('2')
    settle()
    for (let i = 0; i < 10; i++) click('Next turn')
    press('Finish practice')
    press('End game')
    expect(title()).toBe('Practice finished')
  })

  it('"Previous turn" deshace, hasta volver a la preparación', () => {
    start()
    click('Next turn')
    click('Previous turn')
    expect(turn()).toBe('1')
    click('Back to setup')
    expect(turn()).toBeUndefined()
    expect(button('Start turn 1')).toBeDefined()
  })

  it('se puede terminar antes, y "End game" vuelve a la portada con "Undo"', () => {
    start()
    click('Next turn')
    click('Finish early')
    click('End game')
    expect(title()).toBe('Draw a nation')
    click('Undo')
    expect(title()).toBe('Practice finished')
    expect(button('Back to turn 2')).toBeDefined()
  })

  it('en juego se puede ir a "Players" y volver al mismo turno', () => {
    start()
    click('Next turn')
    click('Players')
    expect(title()).toBe('Players & nations')
    expect(container.textContent).toContain('Turn 2 of 12')
    click('Back')
    expect(turn()).toBe('2')
  })

  it('recuerda el turno al recargar', () => {
    start()
    click('Next turn')
    const dealt = names()
    remount()
    resume()
    expect([turn(), names()]).toEqual(['2', dealt])
  })

  it('con 2 naciones se elige una antes de preparar', () => {
    alone()
    act(() => each(1).click())
    click('Draw nations')
    expect(title()).toBe('Pick your nation')
    expect(container.textContent).not.toContain('Pass the phone')
    act(() => container.querySelectorAll('.h-choice input')[1].click())
    const picked = container.querySelectorAll('.h-choice .h-card__name')[1].textContent
    click('Confirm choice')
    expect(names()).toEqual([picked])
    click('Undo')
    expect(title()).toBe('Pick your nation')
    act(() => container.querySelectorAll('.h-choice input')[1].click())
    click('Confirm choice')
    click('Redraw')
    expect(title()).toBe('Pick your nation')
    click('Undo')
    expect(names()).toEqual([picked])
  })

  it('"Redraw" cambia la nación con "Undo", que desaparece al empezar', () => {
    alone()
    click('Draw nation')
    const first = names()
    click('Redraw')
    expect(names()).not.toEqual(first)
    expect(container.querySelector('.h-toast').textContent).toContain(`You get ${names()[0]}`)
    click('Undo')
    expect(names()).toEqual(first)
    click('Redraw')
    click('Start turn 1')
    expect(container.querySelector('.h-toast')).toBeNull()
  })

  it('reemplaza la partida entre varios, y "Undo" la devuelve', () => {
    click('Players')
    click('Deal nations')
    const dealt = names()
    alone()
    click('Draw nation')
    expect(title()).toBe('Practice')
    click('Undo')
    expect(title()).toBe('Your nations')
    expect(names()).toEqual(dealt)
    expect(container.textContent).toContain('Previous game restored')
    click('Players')
    expect(container.querySelector('output').textContent).toBe('2 players')
  })

  it('"Clear data" la borra y "Undo" la devuelve con su turno', () => {
    start()
    click('Next turn')
    click('Settings')
    click('Clear data')
    expect(localStorage).toHaveLength(0)
    expect(title()).toBe('Draw a nation')
    click('Undo')
    expect(stored()).toMatchObject({ mode: 'practice', turn: 2, finished: false })
  })
})

describe('Practice en otra pestaña', () => {
  const receive = (game) => {
    const saved = JSON.parse(localStorage.getItem(GAME_KEY))
    localStorage.setItem(GAME_KEY, JSON.stringify({ ...saved, game }))
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: GAME_KEY })))
  }

  it('toma el turno sin perder el panel abierto; si terminó la partida, la cierra', () => {
    start()
    click('Practice setup')
    receive({ ...stored(), turn: 5 })
    expect(turn()).toBe('5')
    expect(container.querySelector('dialog h2').textContent).toBe('Practice setup')
    receive(null)
    expect(title()).toBe('Draw a nation')
  })

  it('un cambio de turno no mueve el foco; uno de etapa cambia la pantalla y quita el "Undo"', () => {
    alone()
    click('Draw nation')
    click('Redraw')
    receive({ ...stored(), turn: 1 })
    expect(heading()).toBe('Practice, turn 1')
    expect(container.querySelector('.h-toast')).toBeNull()
    button('Next turn').focus()
    receive({ ...stored(), turn: 2 })
    expect(turn()).toBe('2')
    expect(document.activeElement).toBe(button('Next turn'))
    receive({ ...stored(), finished: true })
    expect(title()).toBe('Practice finished')
  })

  it('un toque que llega justo cuando la otra pestaña terminó la partida no falla', () => {
    start()
    const saved = JSON.parse(localStorage.getItem(GAME_KEY))
    act(() => {
      localStorage.setItem(GAME_KEY, JSON.stringify({ ...saved, game: null }))
      window.dispatchEvent(new StorageEvent('storage', { key: GAME_KEY }))
      button('Next turn').click()
    })
    expect(title()).toBe('Draw a nation')
  })
})
