// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import { Deck } from './game/deck.js'
import { TAP_COOLDOWN_MS } from './game/tapGuard.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const TOTAL = Deck.length
let container
let root

const primary = () => container.querySelector('.h-btn--primary')
const left = () => Number(container.querySelector('progress').getAttribute('value'))
const tap = () => act(() => primary().click())
const wait = (ms) => act(() => vi.advanceTimersByTime(ms))

beforeEach(() => {
  vi.useFakeTimers()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root.render(<App />))
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.useRealTimers()
})

describe('App: anuncio de la nación', () => {
  it('dice los mismos datos que muestra la carta', () => {
    for (let i = 0; i < TOTAL; i++) {
      tap()
      const said = container.querySelector('p[role="status"]').textContent
      const nation = Deck.find((n) => n.name === container.querySelector('article h2').textContent)
      expect(said).toContain(`Nation drawn: ${nation.name}, `)
      expect(said).toContain(nation.complexity > 5 ? 'complexity more than 5' : `complexity ${nation.complexity} out of 5`)
      expect(said.includes('requires Trade Routes')).toBe(Boolean(nation.tradeRoutes))
      expect(said.includes('3 Exhaust tokens, not 5')).toBe(nation.exhaustTokens === 3)
      wait(TAP_COOLDOWN_MS)
    }
  })
})

describe('App: doble toque en el botón principal', () => {
  it('dos toques seguidos roban una sola carta', () => {
    tap()
    tap()
    expect(left()).toBe(TOTAL - 1)
  })

  it('pasada la espera, otro toque roba de nuevo', () => {
    tap()
    wait(TAP_COOLDOWN_MS)
    tap()
    expect(left()).toBe(TOTAL - 2)
  })

  it('un doble toque al agotarse el mazo no rebaraja', () => {
    // Robar todas: la última queda a la vista.
    for (let i = 0; i < TOTAL; i++) {
      tap()
      wait(TAP_COOLDOWN_MS)
    }
    expect(primary().textContent).toBe('Draw nation')
    tap() // mazo agotado: el mismo botón pasa a "Reshuffle deck"
    expect(primary().textContent).toBe('Reshuffle deck')
    tap() // segundo toque accidental: ignorado
    expect(primary().textContent).toBe('Reshuffle deck')
    expect(left()).toBe(0)
    wait(TAP_COOLDOWN_MS)
    tap() // a propósito: ahora sí baraja
    expect(left()).toBe(TOTAL)
  })

  it('Enter sostenido no repite el clic', () => {
    const e = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true })
    act(() => primary().dispatchEvent(e))
    expect(e.defaultPrevented).toBe(true)
    const first = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    act(() => primary().dispatchEvent(first))
    expect(first.defaultPrevented).toBe(false)
  })
})
