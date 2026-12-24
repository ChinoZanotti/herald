// @vitest-environment jsdom
import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { CAMPAIGN_KEY } from '../campaign/campaignStorage.js'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import { TAP_COOLDOWN_MS } from '../game/tapGuard.js'
import { GAME_KEY } from '../multiplayer/gameStorage.js'
import { installDialog } from '../test/dialog.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()
window.scrollTo = () => {}

let container
let root

const title = () => container.querySelector('h1').firstChild.textContent
const button = (label) =>
  [...container.querySelectorAll('button')].find(
    (b) => b.textContent.trim().startsWith(label) || b.getAttribute('aria-label') === label,
  )
const click = (label) => {
  act(() => button(label).click())
  act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
}
const boxes = () => [...container.querySelectorAll('main input[type="checkbox"]')]
const checked = () => boxes().filter((box) => box.checked).length
const check = (index) => act(() => boxes()[index].click())
const row = () => [...container.querySelectorAll('.h-summary')].find((b) => b.textContent.includes('Setup checklist'))
const openChecklist = () => {
  act(() => row().click())
  act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
}
const toast = () => container.querySelector('.h-toast')?.textContent
const stored = (key = GAME_KEY) => JSON.parse(localStorage.getItem(key))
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
const game = (changes) => ({
  count: 2,
  filters: DEFAULT_FILTERS,
  game: { filters: DEFAULT_FILTERS, nations: ['b-01', 'b-03'], ...changes },
})
// Abre lo que esté en curso.
const resume = (value, key = GAME_KEY) => {
  localStorage.setItem(key, JSON.stringify(value))
  mount()
  click('Players')
  act(() => container.querySelector('section .h-summary').click())
  act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(history, 'go').mockImplementation((delta) => {
    const depth = (history.state?.heraldLayer ?? 0) + delta
    history.replaceState(depth > 0 ? { heraldLayer: depth } : null, '')
  })
  container = document.createElement('div')
  document.body.append(container)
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

describe('Setup checklist', () => {
  it('se abre desde la partida, guarda lo marcado y "Done" vuelve', () => {
    resume(game())
    expect(row().textContent).toContain('Not started yet')
    openChecklist()
    expect(title()).toBe('Setup checklist')
    expect(document.title).toContain('Setup checklist')
    check(0)
    check(1)
    expect(stored().game.checklist.done).toEqual(['cards', 'power'])
    click('Done')
    expect(title()).toBe('Your nations')
    expect(row().textContent).toMatch(/2 of \d+ done/)
    openChecklist()
    expect(checked()).toBe(2)
  })

  it('"Done" con doble toque no sortea el jugador inicial', () => {
    resume(game())
    openChecklist()
    act(() => button('Done').click())
    act(() => button('Draw first player').click())
    expect(container.querySelector('dialog')).toBeNull()
  })

  it('"Clear all" borra lo marcado, y "Undo" lo recupera', () => {
    resume(game({ checklist: { commons: null, done: ['cards', 'power', 'fame'] } }))
    openChecklist()
    expect(checked()).toBe(3)
    click('Clear all')
    expect(checked()).toBe(0)
    expect(button('Clear all').getAttribute('aria-disabled')).toBe('true')
    expect(button('Clear all').disabled).toBe(false)
    click('Undo')
    expect(checked()).toBe(3)
    expect(stored().game.checklist.done).toHaveLength(3)
  })

  it('volver a sortear una nación borra lo marcado, y "Undo" lo recupera', () => {
    resume(game({ checklist: { commons: 'legends', done: ['cards'] } }))
    click('Redraw')
    expect(stored().game.checklist).toEqual({ commons: 'legends', done: [] })
    expect(row().textContent).toContain('Not started yet')
    click('Undo')
    expect(stored().game.checklist).toEqual({ commons: 'legends', done: ['cards'] })
  })

  it('cambiar las Commons desmarca sus pasos y avisa solo si había', () => {
    resume(game({ checklist: { commons: null, done: ['cards', 'fame'] } }))
    openChecklist()
    const option = (label) =>
      [...container.querySelectorAll('.h-seg label')].find((l) => l.textContent === label).querySelector('input')
    act(() => option('Classics').click())
    expect(checked()).toBe(1)
    expect(toast()).toContain('Changed steps unchecked')
    act(() => option('Legends').click())
    expect(stored().game.checklist).toEqual({ commons: 'legends', done: ['cards'] })
  })

  it('el "Undo" de "Clear all" no pisa una elección nueva de Commons', () => {
    resume(game({ checklist: { commons: null, done: ['cards'] } }))
    openChecklist()
    click('Clear all')
    act(() => container.querySelectorAll('.h-seg input')[2].click())
    act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
    expect(button('Undo')).toBeUndefined()
    expect(stored().game.checklist.commons).toBe('legends')
  })

  it('en Solo suma los pasos del Bot y cambiar la dificultad desmarca lo que cambió', () => {
    const nations = ['b-01']
    const checklist = { commons: null, done: ['cards', 'slots', 'bot-deck'] }
    resume({ ...game(), count: 1, game: { filters: DEFAULT_FILTERS, mode: 'solo', nations, bot: 'b-03', difficulty: 'chieftain', checklist } })
    openChecklist()
    expect(container.textContent).toContain('Slot markers')
    expect(checked()).toBe(3)
    click('Done')
    act(() => button('Difficulty').click())
    act(() => container.querySelectorAll('dialog input[type="radio"]')[4].click())
    click('Apply')
    expect(stored().game.difficulty).toBe('overlord')
    expect(stored().game.checklist.done).toEqual(['cards'])
    click('Undo')
    expect(stored().game.checklist.done).toHaveLength(3)
  })

  it('en Practice solo está mientras se prepara', () => {
    const practice = { filters: DEFAULT_FILTERS, mode: 'practice', nations: ['b-01'] }
    resume({ ...game(), count: 1, mode: 'practice', game: { ...practice, turn: null } })
    expect(row()).toBeTruthy()
    act(() => root.unmount())
    vi.runAllTimers()
    history.replaceState(null, '')
    resume({ ...game(), count: 1, mode: 'practice', game: { ...practice, turn: 3 } })
    expect(row()).toBeUndefined()
  })

  it('si otra pestaña termina la partida, se cierra', () => {
    resume(game())
    openChecklist()
    act(() => {
      localStorage.setItem(GAME_KEY, JSON.stringify({ ...game(), game: null }))
      window.dispatchEvent(new StorageEvent('storage', { key: GAME_KEY }))
    })
    act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
    expect(title()).toBe('Draw a nation')
    expect(toast()).toContain('Game updated in another tab')
  })

  it('en la campaña se guarda aparte y empieza de cero en cada partida', () => {
    localStorage.setItem(GAME_KEY, JSON.stringify({ ...game(), count: 1, game: null }))
    resume(
      { filters: DEFAULT_FILTERS, difficulty: 'chieftain', options: ['b-01'], nation: 'b-01', bot: 'b-03', results: [] },
      CAMPAIGN_KEY,
    )
    openChecklist()
    expect(container.textContent).toContain('Game 1 ·')
    check(0)
    expect(stored(CAMPAIGN_KEY).checklist.done).toEqual(['cards'])
    click('Clear all')
    click('Undo')
    expect(stored(CAMPAIGN_KEY).checklist.done).toEqual(['cards'])
    click('Done')
    expect(title()).toBe('Campaign')
    click('I lost')
    expect(stored(CAMPAIGN_KEY).checklist.done).toEqual([])
  })

  it('si otra pestaña termina la campaña, se cierra', () => {
    localStorage.setItem(GAME_KEY, JSON.stringify({ ...game(), count: 1, game: null }))
    resume(
      { filters: DEFAULT_FILTERS, difficulty: 'chieftain', options: ['b-01'], nation: 'b-01', bot: 'b-03', results: [] },
      CAMPAIGN_KEY,
    )
    openChecklist()
    act(() => {
      localStorage.removeItem(CAMPAIGN_KEY)
      window.dispatchEvent(new StorageEvent('storage', { key: CAMPAIGN_KEY }))
    })
    expect(title()).not.toBe('Setup checklist')
    expect(title()).not.toBe('Campaign')
  })
})
