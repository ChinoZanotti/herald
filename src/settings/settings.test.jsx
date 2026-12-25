// @vitest-environment jsdom
import { readFileSync, readdirSync } from 'node:fs'
import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { LICENCES } from '../about/licences.js'
import { CAMPAIGN_KEY } from '../campaign/campaignStorage.js'
import { GAME_KEY } from '../multiplayer/gameStorage.js'
import { TAP_COOLDOWN_MS } from '../game/tapGuard.js'
import { installDialog } from '../test/dialog.js'
import { THEME_KEY, startTheme } from '../theme/theme.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()

let container
let root
let device

const html = document.documentElement
// Solo lo que se ve: la pantalla de abajo sigue montada.
const visible = (selector) => [...container.querySelectorAll(selector)].filter((el) => !el.closest('.h-covered'))
const title = () => visible('h1').map((h) => h.textContent).join()
const button = (text) =>
  visible('button').find((b) => b.textContent.trim().startsWith(text) || b.getAttribute('aria-label') === text)
const press = (text) => act(() => button(text).click())
const click = (text) => {
  press(text)
  act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
}
const theme = (label) => visible('.h-seg__option').find((l) => l.textContent === label).querySelector('input')
const back = () => {
  const depth = history.state?.heraldLayer ?? 0
  history.replaceState(depth > 1 ? { heraldLayer: depth - 1 } : null, '')
  act(() => window.dispatchEvent(new PopStateEvent('popstate')))
  act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
}
const mount = () => {
  root = createRoot(container)
  act(() => root.render(<StrictMode><App /></StrictMode>))
}
// Lo que prefiere el dispositivo.
const setDevice = (light) =>
  act(() => {
    device.matches = light
    device.dispatchEvent(new Event('change'))
  })

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(history, 'go').mockImplementation((delta) => {
    const depth = (history.state?.heraldLayer ?? 0) + delta
    history.replaceState(depth > 0 ? { heraldLayer: depth } : null, '')
  })
  window.scrollTo = vi.fn()
  device = Object.assign(new EventTarget(), { matches: false })
  window.matchMedia = () => device
  startTheme()
  container = document.createElement('div')
  document.body.append(container)
  mount()
})

afterEach(() => {
  act(() => root.unmount())
  act(() => vi.runOnlyPendingTimers())
  container.remove()
  localStorage.clear()
  history.replaceState(null, '')
  delete globalThis.fetch
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('Settings y About', () => {
  it('se abre desde la portada y About está adentro; la flecha vuelve de a una', () => {
    click('Settings')
    expect(title()).toBe('Settings')
    expect(document.title).toContain('Settings')
    click('About Herald')
    expect(title()).toBe('About')
    expect(container.textContent).toContain('unofficial fan-made tool')
    click('Back')
    expect(title()).toBe('Settings')
    // En la misma fila, no arriba de todo.
    expect(document.activeElement).toBe(button('About Herald'))
    click('Back')
    expect(title()).toBe('Draw a nation')
    expect(history.state).toBeNull()
  })

  it('"Atrás" del dispositivo también vuelve de a una', () => {
    click('Players')
    click('Settings')
    click('About Herald')
    back()
    expect(title()).toBe('Settings')
    back()
    expect(title()).toBe('Players & nations')
    back()
    expect(title()).toBe('Draw a nation')
  })

  it('al volver, la pantalla de abajo es la misma: foco en el botón y mismo scroll', () => {
    click('Players')
    window.scrollY = 120
    const opener = button('Settings')
    click('Settings')
    expect(container.querySelector('.h-covered').contains(opener)).toBe(true)
    click('Back')
    expect(button('Settings')).toBe(opener)
    expect(document.activeElement).toBe(opener)
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 120)
    window.scrollY = 0
  })

  it('no pierde lo que se estaba eligiendo', () => {
    click('Players')
    act(() => visible('.h-seg__option').find((l) => l.textContent.startsWith('2, pick')).querySelector('input').click())
    click('Deal nations')
    act(() => visible('main input[type="radio"]')[0].click())
    click('Settings')
    click('Back')
    expect(visible('main input[type="radio"]')[0].checked).toBe(true)
  })

  it('un doble toque en la flecha no sigue de largo', () => {
    click('Players')
    click('Settings')
    press('Back')
    press('Back')
    expect(title()).toBe('Players & nations')
  })

  it('un aviso con "Undo" sigue ahí al volver', () => {
    click('Draw nation')
    click('Reshuffle')
    expect(button('Undo')).toBeDefined()
    click('Settings')
    expect(document.title).toContain('Settings')
    act(() => vi.advanceTimersByTime(60_000))
    expect(button('Undo')).toBeUndefined()
    click('Back')
    expect(button('Undo')).toBeDefined()
  })

  it('"Clear data" cierra Settings y conserva el tema', () => {
    click('Players')
    click('Settings')
    act(() => theme('Light').click())
    click('Clear data')
    expect(title()).toBe('Draw a nation')
    expect(document.activeElement.textContent).toBe('Draw a nation')
    expect(container.textContent).toContain('Data cleared')
    expect(localStorage.getItem(THEME_KEY)).toBe('light')
    expect(history.state).toBeNull()
  })

  it('lista todas las licencias publicadas', () => {
    expect(LICENCES.map(({ file }) => file).sort()).toEqual(readdirSync('public/licenses').sort())
  })

  it('una licencia se lee dentro de la app, y la flecha vuelve a la misma fila', async () => {
    globalThis.fetch = vi.fn(async (url) => ({
      ok: true,
      text: async () => readFileSync(`public/licenses/${url.split('/').at(-1)}`, 'utf8'),
    }))
    click('Settings')
    click('About Herald')
    const view = button('View React licence')
    await act(async () => view.click())
    act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
    expect(title()).toBe('React')
    expect(document.title).toContain('React licence')
    expect(visible('.h-licence')[0].textContent).toContain('Permission is hereby granted')
    click('Back')
    expect(title()).toBe('About')
    expect(document.activeElement).toBe(view)
    back()
    expect(title()).toBe('Settings')
  })

  it('si una licencia no carga, lo dice y deja reintentar', async () => {
    globalThis.fetch = vi.fn(async () => ({ ok: false, status: 404 }))
    click('Settings')
    click('About Herald')
    await act(async () => button('View Vite licence').click())
    expect(visible('[role="status"]')[0].textContent).toContain('Could not load')
    globalThis.fetch = vi.fn(async () => ({ ok: true, text: async () => 'Hello' }))
    await act(async () => button('Try again').click())
    expect(visible('.h-licence')[0].textContent).toBe('Hello')
    expect(button('Try again')).toBeUndefined()
    expect(document.activeElement.textContent).toBe('Vite')
  })
})

describe('Settings mientras otra pestaña cambia los datos', () => {
  // Quitar entradas del historial avisa, como en el navegador.
  const removeEntries = () => {
    const depth = history.state?.heraldLayer ?? 0
    history.go.mockImplementation((delta) => {
      history.replaceState(depth + delta > 0 ? { heraldLayer: depth + delta } : null, '')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
  }

  it('sigue abierto si se borra la partida de abajo, y vuelve a la portada', () => {
    click('Players')
    click('Deal nations')
    click('Settings')
    click('About Herald')
    removeEntries()
    localStorage.removeItem(GAME_KEY)
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: GAME_KEY })))
    act(() => vi.runOnlyPendingTimers())
    expect(title()).toBe('About')
    expect(document.title).toContain('About')
    click('Back')
    expect(title()).toBe('Settings')
    click('Back')
    expect(title()).toBe('Draw a nation')
    expect(document.title).not.toContain('nations')
    expect(document.activeElement.textContent).toBe('Draw a nation')
  })

  it('"Clear data" también sirve para lo que no se pudo leer', () => {
    localStorage.setItem(CAMPAIGN_KEY, '{')
    click('Settings')
    expect(button('Clear data').disabled).toBe(false)
    click('Clear data')
    expect(localStorage).toHaveLength(0)
  })
})

describe('Tema', () => {
  it('empieza en "System" y sigue al dispositivo', () => {
    click('Settings')
    expect(theme('System').checked).toBe(true)
    expect(html.dataset.theme).toBe('dark')
    setDevice(true)
    expect(html.dataset.theme).toBe('light')
    expect(localStorage.getItem(THEME_KEY)).toBeNull()
  })

  it('lo elegido se guarda y ya no sigue al dispositivo', () => {
    click('Settings')
    act(() => theme('Dark').click())
    setDevice(true)
    expect(html.dataset.theme).toBe('dark')
    expect(localStorage.getItem(THEME_KEY)).toBe('dark')
    expect(theme('Dark').checked).toBe(true)
  })

  it('el logo de About cambia con el tema', () => {
    click('Settings')
    click('About Herald')
    const logo = () => visible('main img')[0].getAttribute('src')
    const dark = logo()
    setDevice(true)
    expect(logo()).not.toBe(dark)
  })

  it('toma el que se eligió en otra pestaña', () => {
    localStorage.setItem(THEME_KEY, 'light')
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY })))
    expect(html.dataset.theme).toBe('light')
  })

  it('public/theme.js, que corre antes que la app, decide lo mismo', async () => {
    for (const saved of [null, 'system', 'light', 'dark', '"light"', 'x']) {
      for (const light of [true, false]) {
        localStorage.clear()
        if (saved !== null) localStorage.setItem(THEME_KEY, saved)
        device.matches = light
        act(() => startTheme())
        const expected = html.dataset.theme
        html.dataset.theme = ''
        vi.resetModules()
        await import('../../public/theme.js')
        expect(html.dataset.theme).toBe(expected)
      }
    }
  })
})
