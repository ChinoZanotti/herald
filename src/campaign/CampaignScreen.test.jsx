// @vitest-environment jsdom
import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import { TAP_COOLDOWN_MS } from '../game/tapGuard.js'
import { GAME_KEY } from '../multiplayer/gameStorage.js'
import { installDialog } from '../test/dialog.js'
import { CAMPAIGN_KEY } from './campaignStorage.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()
window.scrollTo = () => {}

let container
let root

const text = () => container.textContent
const title = () => container.querySelector('h1').firstChild.textContent
const button = (label) =>
  [...container.querySelectorAll('button')].find(
    (b) => b.textContent.trim().startsWith(label) || b.getAttribute('aria-label') === label,
  )
const settle = () => act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
const click = (label) => {
  act(() => button(label).click())
  settle()
}
const seg = (group, index) => {
  act(() => container.querySelectorAll('.h-seg')[group].querySelectorAll('input')[index].click())
}
const names = () => [...container.querySelectorAll('.h-player h3')].map((h) => h.textContent)
const tally = () => container.querySelector('.h-tally').textContent
const toast = () => container.querySelector('.h-toast')?.textContent
const stored = () => JSON.parse(localStorage.getItem(CAMPAIGN_KEY))
const type = (value) =>
  act(() => {
    const input = container.querySelector('dialog input[type="text"]')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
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
const setup = () => {
  click('Players')
  click('Remove player')
  seg(0, 2)
}
const start = () => {
  setup()
  click('Start campaign')
}
const win = (card) => {
  click('Draw the Bot')
  click('I won')
  if (card) {
    type(card)
    click('Save')
  }
}
const fromOtherTab = (value) =>
  act(() => {
    if (value === null) localStorage.removeItem(CAMPAIGN_KEY)
    else localStorage.setItem(CAMPAIGN_KEY, JSON.stringify(value))
    window.dispatchEvent(new StorageEvent('storage', { key: CAMPAIGN_KEY }))
  })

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

describe('Campaign', () => {
  it('empieza sin rival y lo muestra al sortearlo', () => {
    start()
    expect(title()).toBe('Campaign')
    expect(names()).toHaveLength(1)
    expect(button('I won')).toBeUndefined()
    click('Draw the Bot')
    expect(names()).toHaveLength(2)
    expect(document.activeElement.getAttribute('aria-label')).toBe(`The Bot gets ${names()[1]}`)
  })

  it('al ganar pide la carta, sube el nivel y oculta el rival', () => {
    start()
    click('Draw the Bot')
    click('I won')
    expect(container.querySelector('dialog h2').textContent).toBe('Game 1 won')
    click('Save')
    expect(container.querySelector('dialog').textContent).toContain('Write the card name.')
    expect(document.activeElement).toBe(container.querySelector('dialog input[type="text"]'))
    type(' Oasis ')
    click('Save')
    expect(container.querySelector('dialog')).toBeNull()
    expect(document.activeElement).toBe(button('Draw the Bot'))
    expect(text()).toContain('Add Oasis.')
    expect(text()).toContain('Difficulty: Warlord')
    expect(tally()).toContain('Wins 1 of 5')
    expect(names()).toHaveLength(1)
    expect(toast()).toContain('Added Oasis')
    click('Undo')
    expect(text()).toContain('Game 1: choose a card to add or remove.')
  })

  it('cerrar el panel deja la victoria y se puede anotar o corregir después', () => {
    start()
    win()
    click('Close')
    expect(tally()).toContain('Wins 1')
    click('Choose card for game 1')
    seg(0, 1)
    type('Glori')
    click('Save')
    click('Edit last card change')
    expect(container.querySelector('dialog input[type="text"]').value).toBe('Glori')
    type('Glory')
    click('Save')
    expect(text()).toContain('Remove Glory.')
  })

  it('al perder queda el mismo rival, con "Redraw" y el doble de recursos', () => {
    start()
    click('Draw the Bot')
    const [, bot] = names()
    click('I lost')
    expect(container.querySelector('dialog h2').textContent).toBe('Game 1 lost')
    expect(container.querySelector('dialog').textContent).toContain(`${bot} again`)
    click('Continue')
    expect(container.querySelector('dialog')).toBeNull()
    expect(names()[1]).toBe(bot)
    expect(text()).toContain('6 Materials')
    expect(toast()).toContain('Game 1 lost')
    click('Redraw')
    expect(names()[1]).not.toBe(bot)
    click('Undo')
    expect(names()[1]).toBe(bot)
  })

  it('un doble toque no anota dos partidas y "Undo" la quita', () => {
    start()
    click('Draw the Bot')
    act(() => {
      button('I lost').click()
      button('I lost').click()
    })
    settle()
    expect(tally()).toContain('Losses 1')
    click('Undo')
    expect(tally()).toContain('Losses 0')
    expect(button('Past games')).toBeUndefined()
  })

  it('"Undo last game" vuelve a la partida anterior y también se deshace', () => {
    start()
    win('Oasis')
    click('Past games')
    expect(container.querySelector('dialog').textContent).toContain('Added Oasis')
    click('Undo last game')
    expect(tally()).toContain('Wins 0')
    expect(names()).toHaveLength(2)
    expect(document.activeElement).toBe(button('I lost'))
    click('Undo')
    expect(tally()).toContain('Wins 1')
    expect(text()).toContain('Add Oasis.')
  })

  it('la quinta victoria termina la campaña, sin pedir carta', () => {
    start()
    for (const card of ['A', 'B', 'C', 'D']) win(card)
    win()
    expect(title()).toBe('Campaign won')
    expect(container.querySelector('dialog')).toBeNull()
    expect(new Set(stored().results.map(({ bot }) => bot)).size).toBe(5)
    click('Undo last game')
    expect(title()).toBe('Campaign')
    expect(tally()).toContain('Wins 4')
  })

  it('la cuarta derrota la termina', () => {
    start()
    click('Draw the Bot')
    for (let i = 0; i < 3; i += 1) {
      click('I lost')
      if (i === 2) expect(container.querySelector('dialog').textContent).toContain('One more loss ends the campaign.')
      click('Continue')
    }
    click('I lost')
    expect(container.querySelector('dialog')).toBeNull()
    expect(title()).toBe('Campaign lost')
    click('End campaign')
    expect(localStorage.getItem(CAMPAIGN_KEY)).toBeNull()
    click('Undo')
    expect(title()).toBe('Campaign lost')
  })

  it('pide confirmación para terminar solo si hay partidas jugadas', () => {
    start()
    click('End campaign')
    expect(button('Draw nation')).toBeDefined()
    click('Undo')
    win('Oasis')
    const inSheet = (label) => {
      act(() => [...container.querySelectorAll('dialog button')].find((b) => b.textContent === label).click())
      settle()
    }
    click('End campaign')
    expect(container.querySelector('dialog').textContent).toContain('1 win and 0 losses')
    inSheet('Keep playing')
    expect(tally()).toContain('Wins 1')
    // Un doble toque abre el panel, pero no termina la campaña.
    act(() => button('End campaign').click())
    act(() => [...container.querySelectorAll('dialog button')].at(-1).click())
    expect(tally()).toContain('Wins 1')
    settle()
    inSheet('End campaign')
    expect(localStorage.getItem(CAMPAIGN_KEY)).toBeNull()
    click('Undo')
    expect(text()).toContain('Add Oasis.')
  })

  it('con Supreme Ruler es una "Grand campaign", sin cambiar la dificultad de Solo', () => {
    setup()
    const option = (label) =>
      [...container.querySelectorAll('dialog .h-option')].find((o) => o.textContent.startsWith(label))
    click('First difficulty')
    expect(option('Supreme Ruler').textContent).toContain('Every game at this level.')
    act(() => option('Supreme Ruler').querySelector('input').click())
    click('Apply')
    expect(button('Difficulty').textContent).toContain('Every game at this level.')
    seg(0, 0)
    expect(button('Difficulty').textContent).toContain('Chieftain')
    click('Difficulty')
    expect(option('Supreme Ruler')).toBeUndefined()
    click('Close')
    seg(0, 2)
    act(() => root.unmount())
    mount()
    click('Players')
    expect(button('Difficulty').textContent).toContain('Supreme Ruler')
    click('Start campaign')
    expect(title()).toBe('Grand campaign')
    expect(text()).toContain('Commons Unrest cards: 10')
    click('Draw the Bot')
    click('I won')
    expect(container.querySelector('dialog').textContent).toContain('Set aside 1 Commons Unrest card too.')
    type('Oasis')
    click('Save')
    expect(text()).toContain('Commons Unrest cards: 9')
    click('Edit last card change')
    expect(container.querySelector('dialog').textContent).not.toContain('Set aside')
    click('Close')
    for (let i = 0; i < 4; i += 1) {
      win()
      if (i < 3) click('Close')
    }
    expect(title()).toBe('Grand campaign won')
    click('Back')
    expect(text()).toContain('Grand campaign won')
  })

  it('se retoma desde "Players", también al recargar, y convive con otra partida', () => {
    start()
    win('Oasis')
    act(() => root.unmount())
    mount()
    click('Players')
    expect(text()).toContain('game 2')
    expect(text()).toContain('1 win, 0 losses')
    expect(text()).toContain('One campaign at a time')
    seg(0, 0)
    click('Draw nations')
    expect(title()).toBe('Solo game')
    click('Players')
    seg(0, 2)
    click('Resume campaign')
    expect(text()).toContain('Add Oasis.')
    click('Back')
    click('Back')
    expect(title()).toBe('Solo game')
  })

  it('con 2 naciones se elige una antes de empezar', () => {
    setup()
    seg(1, 1)
    click('Start campaign')
    expect(title()).toBe('Pick your nation')
    expect(button('End campaign')).toBeDefined()
    expect(button('Players')).toBeUndefined()
    act(() => container.querySelector('main input[type="radio"]').click())
    click('Confirm choice')
    expect(title()).toBe('Campaign')
    click('Undo')
    expect(title()).toBe('Pick your nation')
  })

  it('con menos de 6 naciones no deja empezar', () => {
    act(() => root.unmount())
    const filters = { ...DEFAULT_FILTERS, boxes: ['legends'], complexity: [1, 2] }
    localStorage.setItem(GAME_KEY, JSON.stringify({ count: 1, mode: 'campaign', each: 1, filters }))
    mount()
    click('Players')
    expect(button('Start campaign')).toBeUndefined()
    expect(button('Change filters')).toBeDefined()
    expect(text()).toContain('a campaign needs 6')
  })

  it('lo que no valida no se borra al abrir, y "Clear data" se lleva todo', () => {
    act(() => root.unmount())
    localStorage.setItem(CAMPAIGN_KEY, '{"v":2}')
    mount()
    expect(localStorage.getItem(CAMPAIGN_KEY)).toBe('{"v":2}')
    start()
    click('Settings')
    click('Clear data')
    expect(localStorage.getItem(CAMPAIGN_KEY)).toBeNull()
    expect(localStorage.getItem(GAME_KEY)).toBeNull()
    click('Undo')
    expect(stored().results).toEqual([])
  })

  it('si otra pestaña termina la campaña y la partida a la vez, vuelve a la portada', () => {
    start()
    act(() => {
      localStorage.clear()
      window.dispatchEvent(new StorageEvent('storage', { key: CAMPAIGN_KEY }))
      window.dispatchEvent(new StorageEvent('storage', { key: GAME_KEY }))
    })
    expect(button('Draw nation')).toBeDefined()
  })

  it('si otra pestaña borra los datos, no queda un "Undo" de la campaña', () => {
    start()
    click('End campaign')
    expect(toast()).toContain('Campaign ended')
    act(() => {
      localStorage.removeItem(GAME_KEY)
      window.dispatchEvent(new StorageEvent('storage', { key: GAME_KEY }))
    })
    expect(toast()).toBeUndefined()
  })

  it('al cerrar el panel del resultado muestra lo que cambió, arriba', () => {
    const scroll = vi.spyOn(window, 'scrollTo')
    start()
    click('Draw the Bot')
    scroll.mockClear()
    // 'manual' tiene que estar antes de que el panel agregue su entrada; después ya no vale para la pantalla.
    window.history.scrollRestoration = 'auto'
    let restoration
    const push = vi.spyOn(window.history, 'pushState').mockImplementationOnce(function (...args) {
      restoration = window.history.scrollRestoration
      return History.prototype.pushState.apply(window.history, args)
    })
    click('I lost')
    expect(push).toHaveBeenCalled()
    expect(restoration).toBe('manual')
    expect(scroll).not.toHaveBeenCalled()
    click('Continue')
    expect(scroll).toHaveBeenCalledWith(0, 0)
    scroll.mockClear()
    click('Past games')
    click('Close')
    expect(scroll).not.toHaveBeenCalled()
    click('Past games')
    click('Undo last game')
    expect(scroll).toHaveBeenCalledWith(0, 0)
  })

  it('toma los cambios de otra pestaña', () => {
    start()
    click('Draw the Bot')
    const saved = stored()
    fromOtherTab({ ...saved, results: [{ won: false, bot: saved.bot, change: null }] })
    expect(tally()).toContain('Losses 1')
    fromOtherTab(null)
    expect(title()).toBe('Players & nations')
    expect(button('Start campaign')).toBeDefined()
    act(() => vi.advanceTimersByTime(200))
    expect(toast()).toContain('Campaign ended in another tab')
  })
})
