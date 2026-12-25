// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import { DEFAULT_FILTERS, matchingNations } from './filters/filters.js'
import { FILTERS_KEY } from './filters/filtersStorage.js'
import { Deck } from './game/deck.js'
import { TAP_COOLDOWN_MS } from './game/tapGuard.js'
import { hasSpecialSetup } from './setup/setupSteps.js'
import { installDialog } from './test/dialog.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()

const TOTAL = matchingNations(DEFAULT_FILTERS).length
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
  localStorage.clear()
  vi.useRealTimers()
})

describe('App: anuncio de la nación', () => {
  it('dice los mismos datos que muestra la carta', () => {
    // Con Trade Routes: están todas y hay un token más para todos.
    act(() => root.unmount())
    localStorage.setItem(FILTERS_KEY, JSON.stringify({ ...DEFAULT_FILTERS, tradeRoutes: true }))
    root = createRoot(container)
    act(() => root.render(<App />))
    for (let i = 0; i < Deck.length; i++) {
      tap()
      // La primera región es la de una versión nueva de la app.
      const said = [...container.querySelectorAll('p[role="status"]')].at(-1).textContent
      const nation = Deck.find((n) => n.name === container.querySelector('article h2').textContent)
      expect(said).toContain(`Nation drawn: ${nation.name}, `)
      expect(said).toContain(nation.complexity > 5 ? 'complexity more than 5' : `complexity ${nation.complexity} out of 5`)
      expect(said.includes('requires Trade Routes')).toBe(Boolean(nation.tradeRoutes))
      expect(said.includes('4 Exhaust tokens, not 6')).toBe(nation.exhaustTokens === 3)
      expect(container.querySelector('article').textContent.includes('4 Exhaust tokens, not 6')).toBe(
        nation.exhaustTokens === 3,
      )
      expect(said.includes(', special setup')).toBe(hasSpecialSetup(nation))
      expect(said.endsWith(', last nation in the deck')).toBe(i === Deck.length - 1)
      expect(Boolean(container.querySelector('.h-cardslot > article button'))).toBe(hasSpecialSetup(nation))
      wait(TAP_COOLDOWN_MS)
    }
  })
})

describe('App: filtros', () => {
  const byText = (text) => [...container.querySelectorAll('button')].find((b) => b.textContent.startsWith(text))
  const click = (text) => act(() => byText(text).click())
  const flip = () => act(() => container.querySelector('[role="switch"]').click())
  const applyButton = () => container.querySelector('dialog .h-btn--primary')
  const apply = () => act(() => applyButton().click())
  const summary = () => [...container.querySelectorAll('.h-summary__line')].map((line) => line.textContent.trim()).join(' | ')
  const drawnName = () => container.querySelector('article h2')?.textContent
  const undo = () => byText('Undo')
  const remount = () => {
    act(() => root.unmount())
    root = createRoot(container)
    act(() => root.render(<App />))
  }

  it('empieza con todo, sin panel y sin escribir en localStorage', () => {
    expect(summary()).toBe('All boxes · Trade Routes off')
    expect(left()).toBe(TOTAL)
    expect(container.querySelector('dialog')).toBeNull()
    expect(localStorage.getItem(FILTERS_KEY)).toBeNull()
  })

  it('no aplica nada hasta tocar el botón, y cerrar descarta el borrador', () => {
    click('Filters')
    expect(applyButton().textContent).toBe('Done')
    click('Horizons')
    expect(container.querySelector('dialog [role="status"]').textContent).toBe('16 nations match')
    expect(applyButton().textContent).toBe('Apply and reshuffle')
    expect(left()).toBe(TOTAL)
    act(() => container.querySelector('[aria-label="Close"]').click())
    expect(container.querySelector('dialog')).toBeNull()
    expect(summary()).toBe('All boxes · Trade Routes off')
    click('Filters')
    expect(applyButton().textContent).toBe('Done')
  })

  it('sin cajas no deja aplicar', () => {
    click('Filters')
    for (const box of ['Horizons', 'Classics', 'Legends']) click(box)
    expect(container.querySelector('dialog [role="status"]').textContent).toBe('Pick at least one box')
    expect(applyButton().disabled).toBe(true)
  })

  it('filtra por niveles y, si no queda ninguna nación, ofrece volver a todos', () => {
    const level = (text) =>
      act(() => [...container.querySelectorAll('.h-level__option')].find((l) => l.textContent === text).click())
    const result = () => container.querySelector('dialog [role="status"]')
    click('Filters')
    for (const text of ['Peaceful', 'Mostly Peaceful', 'Aggressive', '1', '2', '3', '5+']) level(text)
    expect(result().textContent).toBe('No nations match these levels')
    expect(applyButton()).toBeNull()
    click('Reset levels')
    expect(result().textContent).toBe('24 nations match')
    expect(document.activeElement).toBe(result())
    expect(byText('Reset levels')).toBeUndefined()
    level('1')
    level('5+')
    const inRange = matchingNations({ ...DEFAULT_FILTERS, complexity: [2, 3, 4, 5] }).length
    apply()
    expect(summary()).toBe('All boxes · Trade Routes off | Complexity 2 to 5')
    expect(left()).toBe(inRange)
    tap()
    const { complexity } = Deck.find((n) => n.name === drawnName())
    expect(complexity >= 2 && complexity <= 5).toBe(true)
    remount()
    expect(left()).toBe(inRange)
  })

  it('reparte solo las naciones elegidas, también después de rebarajar', () => {
    click('Filters')
    click('Classics')
    apply()
    expect(summary()).toBe('Horizons, Legends · Trade Routes off')
    const expected = Deck.filter((n) => n.box !== 'classics' && !n.tradeRoutes).map((n) => n.name)
    for (let round = 0; round < 2; round++) {
      expect(left()).toBe(16)
      const drawn = []
      for (let i = 0; i < 16; i++) {
        tap()
        const special = Deck.find((n) => n.name === drawnName()).exhaustTokens === 3
        expect(container.querySelector('article').textContent.includes('3 Exhaust tokens, not 5')).toBe(special)
        drawn.push(drawnName())
        wait(TAP_COOLDOWN_MS)
      }
      expect(drawn.sort()).toEqual([...expected].sort())
      tap() // rebaraja
      wait(TAP_COOLDOWN_MS)
    }
  })

  it('a mitad de partida, Undo devuelve la carta, el mazo y los filtros, también los guardados', () => {
    tap()
    const name = drawnName()
    click('Filters')
    click('Legends')
    apply()
    expect(container.querySelector('article')).toBeNull()
    expect(left()).toBe(16)
    expect(JSON.parse(localStorage.getItem(FILTERS_KEY)).boxes).toEqual(['horizons', 'classics'])
    act(() => undo().click())
    expect(drawnName()).toBe(name)
    expect(left()).toBe(TOTAL - 1)
    expect(summary()).toBe('All boxes · Trade Routes off')
    // Los filtros de fábrica no se guardan.
    expect(localStorage.getItem(FILTERS_KEY)).toBeNull()
  })

  it('Trade Routes sin Horizons no rebaraja y actualiza el aviso de Exhaust', () => {
    click('Filters')
    click('Horizons')
    click('Classics')
    apply()
    while (drawnName() !== 'Utopians') {
      tap()
      wait(TAP_COOLDOWN_MS)
    }
    const before = left()
    expect(container.querySelector('article').textContent).toContain('3 Exhaust tokens, not 5')
    click('Filters')
    flip()
    expect(applyButton().textContent).toBe('Apply')
    apply()
    expect(left()).toBe(before)
    expect(drawnName()).toBe('Utopians')
    expect(container.querySelector('article').textContent).toContain('4 Exhaust tokens, not 6')
    expect(summary()).toBe('Legends · Trade Routes on')
  })

  it('el Undo espera mientras hay un panel abierto', () => {
    tap()
    act(() => container.querySelector('[aria-label="Reshuffle"]').click())
    click('Filters')
    wait(20000)
    expect(undo()).toBeDefined()
    act(() => container.querySelector('[aria-label="Close"]').click())
    wait(20000)
    expect(undo()).toBeUndefined()
  })

  it('Reshuffle después de filtrar no ofrece un Undo que cambie los filtros', () => {
    tap()
    click('Filters')
    flip()
    apply()
    expect(undo()).toBeDefined()
    act(() => container.querySelector('[aria-label="Reshuffle"]').click())
    expect(undo()).toBeUndefined()
    expect(summary()).toBe('All boxes · Trade Routes on')
  })

  it('recuerda los filtros al volver a entrar', () => {
    click('Filters')
    click('Horizons')
    apply()
    remount()
    expect(summary()).toBe('Classics, Legends · Trade Routes off')
    expect(left()).toBe(16)
  })

  it('con datos guardados inválidos usa los valores por defecto', () => {
    localStorage.setItem(FILTERS_KEY, '{"boxes":["nope"],"tradeRoutes":true}')
    remount()
    expect(left()).toBe(TOTAL)
  })
})

describe('App: giro de la carta', () => {
  const leaving = () => container.querySelector('.h-cardslot__leaving')
  const drawn = () => container.querySelector('.h-cardslot > article h2').textContent

  it('gira la carta que estaba a la vista: primero el dorso, después la nación anterior', () => {
    expect(leaving()).toBeNull()
    tap()
    expect(leaving().querySelector('.h-card--back')).not.toBeNull()
    const first = drawn()
    wait(TAP_COOLDOWN_MS)
    tap()
    expect(drawn()).not.toBe(first)
    expect(leaving().querySelector('h2').textContent).toBe(first)
    expect(leaving().querySelector('.h-card--back')).toBeNull()
  })

  it('barajar y deshacer no giran', () => {
    tap()
    act(() => container.querySelector('[aria-label="Reshuffle"]').click())
    expect(leaving()).toBeNull()
    act(() => [...container.querySelectorAll('button')].find((b) => b.textContent === 'Undo').click())
    expect(drawn()).toBeTruthy()
    expect(leaving()).toBeNull()
  })
})

describe('App: preparación especial', () => {
  const button = () => container.querySelector('.h-cardslot > article button')
  const drawUntil = (name) => {
    while (container.querySelector('.h-cardslot > article h2')?.textContent !== name) {
      tap()
      wait(TAP_COOLDOWN_MS)
    }
  }

  it('el botón de la carta abre los pasos de esa nación y cerrar vuelve a la carta', () => {
    drawUntil('Cultists')
    const before = left()
    expect(button().textContent).toBe('Special setup')
    expect(button().getAttribute('aria-label')).toBe('Special setup for Cultists')
    act(() => button().click())
    const dialog = container.querySelector('dialog')
    expect(dialog.querySelector('h2').textContent).toBe('Cultists setup')
    expect([...dialog.querySelectorAll('h3')].map((h) => h.textContent)).toEqual([
      'Exhaust tokens',
      'State cards',
      'Ceremony cards',
      'Chaos pile',
    ])
    expect(dialog.textContent).toContain('Take 3, not 5.')
    act(() => container.querySelector('[aria-label="Close"]').click())
    expect(container.querySelector('dialog')).toBeNull()
    expect(left()).toBe(before)
  })

  it('la carta que sale girando no se puede tocar', () => {
    tap()
    expect(container.querySelector('.h-cardslot__leaving').hasAttribute('inert')).toBe(true)
  })
})

describe('App: About', () => {
  it('muestra el aviso de app no oficial', () => {
    expect(container.textContent).not.toContain('unofficial')
    act(() => container.querySelector('[aria-label="About"]').click())
    expect(container.querySelector('dialog').textContent).toContain('unofficial fan-made tool')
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
    for (let i = 1; i < TOTAL; i++) {
      tap()
      wait(TAP_COOLDOWN_MS)
    }
    expect(primary().textContent).toBe('Draw nation')
    tap() // la última queda a la vista y el mismo botón pasa a "Reshuffle deck"
    expect(container.querySelector('article h2')).not.toBeNull()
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
