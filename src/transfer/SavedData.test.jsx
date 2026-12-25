// @vitest-environment jsdom
import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { CAMPAIGN_KEY } from '../campaign/campaignStorage.js'
import { FILTERS_KEY } from '../filters/filtersStorage.js'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import { nationById } from '../game/deck.js'
import { TAP_COOLDOWN_MS } from '../game/tapGuard.js'
import { newConfig } from '../multiplayer/game.js'
import { GAME_KEY } from '../multiplayer/gameStorage.js'
import { installDialog } from '../test/dialog.js'
import { exportText } from './transfer.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()

let container
let root

const visible = (selector) => [...container.querySelectorAll(selector)].filter((el) => !el.closest('.h-covered'))
const title = () => visible('h1').map((h) => h.textContent).join()
const sheet = () => container.querySelector('dialog')
const button = (text) =>
  visible('button').findLast((b) => b.textContent.trim() === text || b.getAttribute('aria-label') === text)
const click = async (text) => {
  await act(async () => button(text).click())
  act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
}
const choose = async (text, name = 'herald.json', size = text.length) => {
  const input = container.querySelector('input[type="file"]')
  Object.defineProperty(input, 'files', { configurable: true, value: [{ name, size, text: async () => text }] })
  await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })))
}

const filters = { ...DEFAULT_FILTERS, boxes: ['classics'] }
const nations = ['b-06', 'b-08'].map(nationById)
const file = exportText({
  filters,
  config: { ...newConfig(filters), count: 2, names: ['Ana', 'Leo', '', ''] },
  game: { mode: 'group', filters, players: nations.map((nation) => ({ options: [nation], nation })), first: null },
  campaign: null,
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(history, 'go').mockImplementation((delta) => {
    const depth = (history.state?.heraldLayer ?? 0) + delta
    history.replaceState(depth > 0 ? { heraldLayer: depth } : null, '')
  })
  window.scrollTo = vi.fn()
  URL.createObjectURL = vi.fn(() => 'blob:x')
  URL.revokeObjectURL = vi.fn()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root.render(<StrictMode><App /></StrictMode>))
})

afterEach(() => {
  act(() => root.unmount())
  act(() => vi.runOnlyPendingTimers())
  container.remove()
  localStorage.clear()
  history.replaceState(null, '')
  delete window.matchMedia
  delete navigator.canShare
  delete navigator.share
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('Import data', () => {
  it('muestra qué trae, no cambia nada hasta confirmar, y "Undo" lo devuelve', async () => {
    await click('Settings')
    await choose(file)
    expect(sheet().textContent).toContain('herald.json')
    expect(sheet().textContent).toContain('Ana, Leo')
    expect(localStorage).toHaveLength(0)
    await click('Import')
    expect(title()).toBe('Draw a nation')
    expect(document.activeElement.textContent).toBe('Draw a nation')
    expect(history.state).toBeNull()
    expect(container.textContent).toContain('Data imported')
    expect(JSON.parse(localStorage.getItem(GAME_KEY)).game.nations).toEqual(['b-06', 'b-08'])
    expect(JSON.parse(localStorage.getItem(FILTERS_KEY)).boxes).toEqual(['classics'])
    await click('Undo')
    expect(localStorage).toHaveLength(0)
    expect(container.textContent).toContain('Data restored')
  })

  it('con otra partida abierta, la reemplaza y vuelve a la portada', async () => {
    await click('Players')
    await click('Deal nations')
    const before = localStorage.getItem(GAME_KEY)
    await click('Settings')
    await choose(file)
    expect(sheet().querySelector('strong').textContent).toContain('Replaces your game')
    await click('Import')
    expect(title()).toBe('Draw a nation')
    await click('Undo')
    expect(localStorage.getItem(GAME_KEY)).toBe(before)
  })

  it('si otra pestaña cambia la campaña, "Undo" ya no la pisa', async () => {
    await click('Settings')
    await choose(file)
    await click('Import')
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: CAMPAIGN_KEY })))
    expect(button('Undo')).toBeUndefined()
  })

  it('"Cancel" no cambia nada', async () => {
    await click('Settings')
    await choose(file)
    await click('Cancel')
    expect(sheet()).toBeNull()
    expect(title()).toBe('Settings')
    expect(localStorage).toHaveLength(0)
  })

  it('si no sirve, lo dice y deja elegir otro', async () => {
    await click('Settings')
    await choose('x')
    expect(sheet().textContent).toContain('Cannot read this file')
    await choose(file)
    expect(container.querySelectorAll('dialog')).toHaveLength(1)
    expect(sheet().textContent).toContain('Import this file?')
    await choose(file.replace('"version": 1', '"version": 2'))
    expect(sheet().textContent).toContain('Update Herald first')
  })

  it('ni lee uno enorme', async () => {
    await click('Settings')
    await choose(file, 'x.json', 10_000_000)
    expect(sheet().textContent).toContain('Cannot read this file')
  })
})

describe('Export data', () => {
  const onPhone = (share) => {
    window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
    navigator.canShare = () => true
    navigator.share = vi.fn(share)
  }
  const openWithData = async () => {
    await click('Players')
    await click('Settings')
  }

  it('sin nada guardado no se puede', async () => {
    await click('Settings')
    expect(button('Export data').disabled).toBe(true)
    expect(button('Import data').disabled).toBe(false)
  })

  it('en la computadora lo descarga', async () => {
    let name
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click() {
      name = this.download
    })
    await openWithData()
    await click('Export data')
    expect(name).toMatch(/^herald-\d{4}-\d\d-\d\d\.json$/)
    expect(container.textContent).toContain('File downloaded')
    expect(URL.createObjectURL.mock.calls[0][0].size).toBeGreaterThan(0)
  })

  it('un doble toque no baja dos', async () => {
    const link = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await openWithData()
    await act(async () => button('Export data').click())
    await act(async () => button('Export data').click())
    expect(link).toHaveBeenCalledOnce()
    act(() => vi.advanceTimersByTime(TAP_COOLDOWN_MS))
    await click('Export data')
    expect(link).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['lo comparte', async () => {}, 0],
    ['si se cancela, no hace nada más', async () => Promise.reject(new DOMException('', 'AbortError')), 0],
    ['si el navegador no lo acepta, lo descarga', async () => Promise.reject(new DOMException('', 'NotAllowedError')), 1],
  ])('en el celular: %s', async (_, share, downloads) => {
    const link = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await openWithData()
    onPhone(share)
    await click('Export data')
    expect(navigator.share).toHaveBeenCalledOnce()
    expect(link).toHaveBeenCalledTimes(downloads)
  })
})
