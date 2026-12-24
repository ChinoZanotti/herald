// @vitest-environment jsdom
import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import { GAME_KEY } from './gameStorage.js'
import { FILTERS_KEY } from '../filters/filtersStorage.js'
import { TAP_COOLDOWN_MS } from '../game/tapGuard.js'
import { installDialog } from '../test/dialog.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()
window.scrollTo = () => {}

let container
let root

const title = () => container.querySelector('h1').textContent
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
// Lo que deja el navegador al volver a la entrada anterior.
const back = () => {
  const depth = history.state?.heraldLayer ?? 0
  history.replaceState(depth > 1 ? { heraldLayer: depth - 1 } : null, '')
  act(() => window.dispatchEvent(new PopStateEvent('popstate')))
  settle()
}
const players = () => [...container.querySelectorAll('.h-player h2')].map((h) => h.textContent)
const fields = () => [...container.querySelectorAll('main input[type="text"]')]
// React reemplaza el setter de `value`: hay que usar el original para que note el cambio.
const type = (index, value) =>
  act(() => {
    const field = fields()[index]
    field.focus()
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, value)
    field.dispatchEvent(new Event('input', { bubbles: true }))
  })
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

describe('Partida entre varios', () => {
  it('reparte una nación distinta a cada jugador', () => {
    click('Players')
    expect(title()).toBe('Players & nations')
    expect(document.activeElement).toBe(container.querySelector('h1'))
    expect(document.title).toBe('Players & nations – Herald')
    expect(container.querySelector('output').textContent).toBe('2 players')
    click('Add player')
    click('Add player')
    expect(container.querySelector('output').textContent).toBe('4 players')
    expect(button('Add player').disabled).toBe(true)
    expect(document.activeElement).toBe(button('Remove player'))
    click('Deal nations')
    expect(title()).toBe('Your nations')
    expect(names()).toHaveLength(4)
    expect(new Set(names()).size).toBe(4)
  })

  it('un doble toque en "Deal nations" no toca lo que aparece debajo', () => {
    click('Players')
    press('Deal nations')
    press('Players')
    expect(title()).toBe('Your nations')
  })

  it('Atrás cierra primero el panel y después vuelve a la portada', () => {
    click('Players')
    click('Filters')
    expect(history.state).toEqual({ heraldLayer: 2 })
    back()
    expect(container.querySelector('dialog')).toBeNull()
    expect(title()).toBe('Players & nations')
    back()
    expect(title()).toBe('Draw a nation')
    expect(history.go).not.toHaveBeenCalled()
    expect(document.title).toBe('Herald')
  })

  it('la flecha vuelve a la portada y quita su entrada del historial', () => {
    click('Players')
    click('Deal nations')
    expect(history.go).not.toHaveBeenCalled()
    click('Back')
    expect(title()).toBe('Draw a nation')
    expect(history.go).toHaveBeenCalledTimes(1)
    expect(history.state).toBeNull()
  })

  it('desde "Your nations", Atrás en "Players & nations" vuelve al reparto y después a la portada', () => {
    click('Players')
    click('Deal nations')
    const dealt = names()
    click('Players')
    expect(history.state).toEqual({ heraldLayer: 2 })
    back()
    expect(names()).toEqual(dealt)
    click('Players')
    click('Back')
    expect(names()).toEqual(dealt)
    expect(history.state).toEqual({ heraldLayer: 1 })
    back()
    expect(title()).toBe('Draw a nation')
  })

  it('dice si la partida usa Trade Routes', () => {
    click('Players')
    click('Deal nations')
    expect(container.querySelector('main').textContent).toContain('Trade Routes off')
    click('Players')
    click('Filters')
    act(() => container.querySelector('dialog [role="switch"]').click())
    click('Apply')
    click('Deal nations')
    expect(container.querySelector('main').textContent).toContain('Trade Routes on')
    expect(history.state).toEqual({ heraldLayer: 1 })
  })

  it('conserva el sorteo de la portada y permite retomar la partida', () => {
    click('Draw nation')
    const drawn = container.querySelector('article h2').textContent
    click('Players')
    click('Deal nations')
    const dealt = names()
    click('Back')
    expect(container.querySelector('article h2').textContent).toBe(drawn)
    resume()
    expect(names()).toEqual(dealt)
  })

  it('volver a repartir se puede deshacer, con su cantidad de jugadores', () => {
    click('Players')
    click('Deal nations')
    const first = names()
    click('Players')
    click('Add player')
    click('Deal nations')
    expect(names()).toHaveLength(3)
    click('Undo')
    expect(names()).toEqual(first)
    expect(container.textContent).toContain('Previous nations restored')
    click('Players')
    expect(container.querySelector('output').textContent).toBe('2 players')
  })

  it('si faltan naciones lo dice y ofrece cambiar los filtros', () => {
    act(() => root.unmount())
    localStorage.setItem(FILTERS_KEY, JSON.stringify({ ...DEFAULT_FILTERS, complexity: [6] }))
    mount()
    const status = () => container.querySelector('.h-bottombar [role="status"]').textContent
    click('Players')
    expect(status()).toBe('')
    click('Add player')
    expect(status()).toBe('Not enough nations: 1 more needed')
    expect(button('Deal nations')).toBeUndefined()
    button('Change filters').focus()
    click('Change filters')
    expect(container.querySelector('dialog .h-btn--primary').textContent).toBe('Done')
    // Al alcanzar las naciones, el foco pasa al botón que reemplaza a "Change filters".
    act(() => container.querySelector('dialog input[type="checkbox"]').click())
    click('Apply')
    expect(status()).toBe('')
    expect(document.activeElement).toBe(button('Deal nations'))
  })

  it('los filtros de la partida no cambian los de la portada', () => {
    click('Players')
    click('Filters')
    act(() => container.querySelector('dialog [role="switch"]').click())
    click('Apply')
    expect(container.querySelector('.h-summary').textContent).toContain('Trade Routes on')
    click('Back')
    expect(container.querySelector('.h-summary').textContent).toContain('Trade Routes off')
    expect(localStorage.getItem(FILTERS_KEY)).toBeNull()
  })
})

describe('Nombres y jugador inicial', () => {
  it('un campo por jugador; los vacíos usan "Player N"', () => {
    click('Players')
    click('Add player')
    expect(fields().map((f) => f.labels[0].textContent)).toEqual(['Player 1 name', 'Player 2 name', 'Player 3 name'])
    expect(fields()[0].maxLength).toBe(24)
    type(0, 'Ana')
    type(2, '<b>Bruno</b>')
    click('Deal nations')
    expect(players()).toEqual(['Ana', 'Player 2', '<b>Bruno</b>'])
  })

  describe('sorteo del jugador inicial', () => {
    const first = () => [...container.querySelectorAll('.h-player')].map((p) => p.textContent.includes('First player'))
    const main = () => container.querySelector('main').textContent
    const lit = () => container.querySelector('.h-drawlist__row--on').textContent
    const status = () => container.querySelector('dialog [role="status"]').textContent
    const finish = () => {
      for (let i = 0; i < 12; i++) act(() => vi.advanceTimersByTime(400))
    }
    let random

    beforeEach(() => {
      random = vi.spyOn(Math, 'random').mockReturnValue(0.99)
      click('Players')
      type(1, 'Bruno')
      click('Deal nations')
    })

    it('repartir no elige a nadie; el sorteo salta entre los nombres y frena en el elegido', () => {
      expect(first()).toEqual([false, false])
      expect(main()).toContain('No first player yet')
      press('Draw first player')
      expect(lit()).toBe('Player 1')
      act(() => vi.advanceTimersByTime(300))
      expect(lit()).toBe('Bruno')
      expect(status()).toBe('')
      expect(first()).toEqual([false, false])
      finish()
      expect(lit()).toBe('BrunoGoes first')
      expect(status()).toBe('Bruno goes firstPicked at random')
      click('Done')
      expect(container.querySelector('dialog')).toBeNull()
      expect(first()).toEqual([false, true])
      expect(main()).toContain('Bruno goes first')
      expect(container.querySelector('.h-toast')).toBeNull()
    })

    it('"Skip" muestra el resultado, y un doble toque no cierra el panel', () => {
      press('Draw first player')
      press('Skip')
      expect(button('Skip')).toBeDefined()
      settle()
      press('Skip')
      press('Done')
      expect(lit()).toBe('BrunoGoes first')
      settle()
      click('Done')
      expect(first()).toEqual([false, true])
    })

    it('un doble toque en "Done" no vuelve a sortear ni cambia de pantalla', () => {
      press('Draw first player')
      finish()
      press('Done')
      press('Redraw first player')
      press('Players')
      expect(container.querySelector('dialog')).toBeNull()
      expect(title()).toBe('Your nations')
      expect(container.querySelector('main > [role="status"]').textContent).toBe('')
    })

    it('cerrar a mitad de camino conserva el resultado y lo anuncia', () => {
      press('Draw first player')
      back()
      expect(container.querySelector('main > [role="status"]').textContent).toBe('Bruno goes first')
      expect(container.querySelector('dialog')).toBeNull()
      expect(first()).toEqual([false, true])
      remount()
      resume()
      expect(first()).toEqual([false, true])
      expect(button('Redraw first player')).toBeDefined()
    })

    it('sin animaciones abre con el resultado', () => {
      window.matchMedia = () => ({ matches: true })
      press('Draw first player')
      delete window.matchMedia
      expect(lit()).toBe('BrunoGoes first')
      expect(status()).toBe('')
      settle()
      expect(status()).toContain('Bruno goes first')
    })

    it('volver a sortear se puede deshacer; si sale el mismo, no avisa', () => {
      press('Draw first player')
      back()
      click('Redraw first player')
      back()
      expect(container.querySelector('.h-toast')).toBeNull()
      random.mockReturnValue(0)
      click('Redraw first player')
      expect(first()).toEqual([false, true])
      back()
      expect(first()).toEqual([true, false])
      click('Undo')
      expect(first()).toEqual([false, true])
    })

    it('volver a repartir empieza sin jugador inicial, y "Undo" lo recupera', () => {
      press('Draw first player')
      back()
      click('Players')
      click('Deal nations')
      expect(first()).toEqual([false, false])
      click('Undo')
      expect(first()).toEqual([false, true])
    })
  })

  it('corregir un nombre no cambia el reparto', () => {
    click('Players')
    type(0, 'Ama')
    click('Deal nations')
    const dealt = names()
    click('Players')
    type(0, 'Ana')
    click('Back')
    expect(players()).toEqual(['Ana', 'Player 2'])
    expect(names()).toEqual(dealt)
  })

  it('mientras se escribe no marca el otro nombre igual; al salir, sí', () => {
    click('Players')
    type(1, 'Ana')
    type(0, 'Ana')
    expect(container.querySelector('.h-field__error')).toBeNull()
    act(() => fields()[0].blur())
    expect(fields()[1].getAttribute('aria-invalid')).toBe('true')
  })

  it('si se vuelve con un nombre repetido, la mesa muestra "Player N"', () => {
    click('Players')
    type(0, 'Ana')
    click('Deal nations')
    click('Players')
    type(1, 'Ana')
    click('Back')
    expect(players()).toEqual(['Ana', 'Player 2'])
  })

  it('Enter pasa al nombre siguiente y en el último cierra el teclado', () => {
    const enter = () =>
      act(() =>
        document.activeElement.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
        ),
      )
    click('Players')
    act(() => fields()[0].focus())
    enter()
    expect(document.activeElement).toBe(fields()[1])
    enter()
    expect(document.activeElement).toBe(document.body)
  })

  it('con un nombre repetido no reparte y lleva al campo', () => {
    click('Players')
    type(0, 'Ana')
    type(1, 'ana')
    expect(container.querySelector('.h-field__error')).toBeNull()
    click('Deal nations')
    expect(title()).toBe('Players & nations')
    expect(document.activeElement).toBe(fields()[1])
    expect(fields()[1].getAttribute('aria-invalid')).toBe('true')
    expect(container.querySelector('.h-field__error').textContent).toBe('That name is already taken.')
    type(1, 'Bruno')
    click('Deal nations')
    expect(players()).toEqual(['Ana', 'Bruno'])
  })
})

describe('2 naciones por jugador, elegir una', () => {
  const radio = (text) => [...container.querySelectorAll('main label')].find((l) => l.textContent.includes(text))
  const cards = () => [...container.querySelectorAll('.h-choice')]
  const choose = (index) => act(() => cards()[index].click())
  const nameOf = (index) => cards()[index].querySelector('.h-card__name').textContent
  const dealTwo = () => {
    click('Players')
    type(0, 'Ana')
    act(() => radio('2, pick one').click())
    click('Deal nations')
  }

  it('cada jugador elige en su turno y después se ven las elegidas', () => {
    dealTwo()
    expect(title()).toBe('Ana, pick one')
    expect(container.querySelector('main').textContent).toContain('Player 1 of 2')
    expect(cards()).toHaveLength(2)
    expect(button('Confirm choice').disabled).toBe(true)
    choose(1)
    const first = nameOf(1)
    click('Confirm choice')
    expect(title()).toBe('Player 2, pick one')
    expect(document.activeElement).toBe(container.querySelector('h1'))
    expect(button('Confirm choice').disabled).toBe(true)
    choose(0)
    const second = nameOf(0)
    // Un doble toque en el último no sortea el jugador inicial.
    press('Confirm choice')
    press('Draw first player')
    expect(title()).toBe('Your nations')
    expect(container.querySelector('dialog')).toBeNull()
    expect(names()).toEqual([first, second])
  })

  it('"Undo" devuelve el turno, también después del último', () => {
    dealTwo()
    choose(0)
    click('Confirm choice')
    expect(container.querySelector('.h-toast').textContent).toContain('Choice confirmed')
    click('Undo')
    expect(title()).toBe('Ana, pick one')
    choose(0)
    click('Confirm choice')
    choose(0)
    click('Confirm choice')
    click('Undo')
    expect(title()).toBe('Player 2, pick one')
  })

  it('"End game" a mitad de la elección se deshace con lo confirmado', () => {
    dealTwo()
    choose(0)
    click('Confirm choice')
    const stored = localStorage.getItem(GAME_KEY)
    click('End game')
    expect(title()).toBe('Draw a nation')
    click('Undo')
    expect(title()).toBe('Player 2, pick one')
    expect(localStorage.getItem(GAME_KEY)).toBe(stored)
  })

  it('se retoma a mitad de la elección con las mismas naciones', () => {
    dealTwo()
    choose(0)
    click('Confirm choice')
    const options = [nameOf(0), nameOf(1)]
    remount()
    resume()
    expect(title()).toBe('Player 2, pick one')
    expect([nameOf(0), nameOf(1)]).toEqual(options)
  })

  it('deshacer un reparto no deja elegida una carta del descartado', () => {
    // Dos valores fijos: cada uno baraja distinto y siempre igual.
    const random = vi.spyOn(Math, 'random').mockReturnValue(0)
    dealTwo()
    const options = [nameOf(0), nameOf(1)]
    click('Players')
    random.mockReturnValue(0.99)
    click('Deal nations')
    expect([nameOf(0), nameOf(1)]).not.toEqual(options)
    choose(0)
    click('Undo')
    expect([nameOf(0), nameOf(1)]).toEqual(options)
    expect(button('Confirm choice').disabled).toBe(true)
  })

  it('volver a repartir con 2 y deshacer recupera el reparto de 1', () => {
    click('Players')
    click('Deal nations')
    const dealt = names()
    click('Players')
    act(() => radio('2, pick one').click())
    click('Deal nations')
    expect(title()).toBe('Player 1, pick one')
    click('Undo')
    expect(names()).toEqual(dealt)
    click('Players')
    expect(radio('2, pick one').querySelector('input').checked).toBe(false)
  })
})

describe('Volver a sortear la nación de un jugador', () => {
  const toast = () => container.querySelector('.h-toast')?.textContent

  it('cambia solo la suya, conserva al jugador inicial y se puede deshacer', () => {
    click('Players')
    type(1, 'Ana')
    click('Deal nations')
    press('Draw first player')
    back()
    const goesFirst = container.querySelector('main .h-badge').textContent
    const before = names()
    button('Redraw for Ana').focus()
    press('Redraw for Ana')
    // Un doble toque no sortea dos veces.
    const after = names()
    press('Redraw for Ana')
    // Ni hace girar la carta de otro jugador.
    press('Redraw for Player 1')
    expect(container.querySelector('.h-player .h-card--reveal h3').textContent).toBe(after[1])
    settle()
    expect(names()).toEqual(after)
    expect(after[0]).toBe(before[0])
    expect(after[1]).not.toBe(before[1])
    expect(toast()).toContain(`Ana gets ${after[1]}`)
    expect(document.activeElement).toBe(button('Redraw for Ana'))
    expect(container.querySelector('main .h-badge').textContent).toBe(goesFirst)
    expect(container.querySelectorAll('.h-card--reveal')).toHaveLength(1)
    click('Undo')
    expect(names()).toEqual(before)
    expect(toast()).toContain('Previous nation restored')
  })

  it('con 2 por jugador, elige de nuevo entre otras dos', () => {
    click('Players')
    act(() => [...container.querySelectorAll('.h-seg label')][1].click())
    click('Deal nations')
    const choose = () => {
      act(() => container.querySelector('.h-choice').click())
      click('Confirm choice')
    }
    choose()
    choose()
    const before = names()
    click('Redraw for Player 1')
    expect(title()).toBe('Player 1, pick one')
    expect(container.querySelector('.h-callout').textContent).toContain('Everyone else has picked.')
    click('Undo')
    expect(names()).toEqual(before)
    click('Redraw for Player 1')
    choose()
    expect(names()[0]).not.toBe(before[0])
    expect(names()[1]).toBe(before[1])
  })

  it('sin naciones libres, no se puede y dice por qué', () => {
    act(() => root.unmount())
    localStorage.setItem(FILTERS_KEY, JSON.stringify({ ...DEFAULT_FILTERS, complexity: [6] }))
    mount()
    click('Players')
    click('Deal nations')
    expect(button('Redraw for Player 1').disabled).toBe(true)
    expect(container.querySelector('main').textContent).toContain('Not enough nations left to redraw with these filters.')
  })
})

describe('Terminar la partida', () => {
  const toast = () => container.querySelector('.h-toast')?.textContent ?? ''

  it('vuelve a la portada, conserva los nombres y se puede deshacer', () => {
    click('Players')
    type(0, 'Ana')
    click('Add player')
    click('Deal nations')
    const dealt = names()
    click('End game')
    expect(title()).toBe('Draw a nation')
    expect(document.activeElement).toBe(container.querySelector('h1'))
    expect(history.state).toBeNull()
    expect(toast()).toContain('Game ended')
    expect(JSON.parse(localStorage.getItem(GAME_KEY)).game).toBeNull()
    // Robar en la portada no quita el "Undo".
    click('Draw nation')
    const drawn = container.querySelector('article h2').textContent
    click('Undo')
    expect(title()).toBe('Your nations')
    expect(names()).toEqual(dealt)
    expect(players()[0]).toBe('Ana')
    expect(toast()).toContain('Game restored')
    click('Back')
    expect(container.querySelector('article h2').textContent).toBe(drawn)
    resume()
    click('End game')
    remount()
    click('Players')
    expect(fields()).toHaveLength(3)
    expect(fields()[0].value).toBe('Ana')
  })

  it('un doble toque no deshace', () => {
    click('Players')
    click('Deal nations')
    press('End game')
    act(() => vi.advanceTimersByTime(150))
    press('Undo')
    expect(title()).toBe('Draw a nation')
    expect(toast()).toContain('Game ended')
    settle()
    click('Undo')
    expect(title()).toBe('Your nations')
  })
})

describe('Doble toque al cerrar un panel', () => {
  // Un toque real trae `detail` 1; el teclado y `click()`, 0.
  const touch = (element) =>
    act(() => element.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true, cancelable: true })))
  const left = () => container.querySelector('progress').getAttribute('value')
  const primary = () => container.querySelector('.h-bottombar .h-btn--primary')
  const inDialog = (text) => [...container.querySelectorAll('dialog button')].find((b) => b.textContent === text)
  const flip = () => act(() => container.querySelector('dialog [role="switch"]').click())

  it.each(['Done', 'Apply and reshuffle'])('"%s" en los filtros no roba una carta', (text) => {
    click('Filters')
    if (text !== 'Done') flip()
    touch(inDialog(text))
    const before = left()
    touch(primary())
    expect(left()).toBe(before)
    settle()
    touch(primary())
    expect(left()).toBe(String(before - 1))
  })

  it('"Apply" en la partida no reparte', () => {
    click('Players')
    click('Filters')
    flip()
    touch(inDialog('Apply'))
    touch(primary())
    expect(title()).toBe('Players & nations')
  })

  it('"Clear data" conserva el "Undo"', () => {
    click('Filters')
    flip()
    click('Apply and reshuffle')
    click('About')
    touch(inDialog('Clear data'))
    touch(primary())
    expect(container.querySelector('article h2')).toBeNull()
    expect(button('Undo')).toBeDefined()
  })

  it('el teclado no espera', () => {
    click('Filters')
    press('Done')
    const before = left()
    press('Draw nation')
    expect(left()).toBe(String(before - 1))
  })
})

describe('Otra pestaña', () => {
  const change = (value) => {
    if (value === null) localStorage.removeItem(GAME_KEY)
    else localStorage.setItem(GAME_KEY, value)
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: GAME_KEY })))
  }

  it('toma la partida de la otra pestaña en vez de pisarla', () => {
    click('Players')
    type(0, 'Ana')
    click('Deal nations')
    const dealt = names()
    const stored = localStorage.getItem(GAME_KEY)
    click('End game')
    change(stored)
    expect(localStorage.getItem(GAME_KEY)).toBe(stored)
    resume()
    expect(names()).toEqual(dealt)
    expect(players()[0]).toBe('Ana')
  })

  it('si la otra terminó o borró la partida, cierra las pantallas sin datos', () => {
    click('Players')
    click('Deal nations')
    const ended = JSON.stringify({ ...JSON.parse(localStorage.getItem(GAME_KEY)), game: null })
    change(ended)
    settle()
    expect(title()).toBe('Draw a nation')
    expect(container.querySelector('.h-toast').textContent).toContain('Game updated in another tab')
    click('Players')
    change(null)
    expect(title()).toBe('Draw a nation')
    expect(localStorage).toHaveLength(0)
  })
})

describe('Otra pestaña, desde la portada', () => {
  it('no toca el sorteo en curso ni su "Undo"', () => {
    click('Draw nation')
    const drawn = container.querySelector('article h2').textContent
    click('Reshuffle')
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: GAME_KEY })))
    click('Undo')
    expect(container.querySelector('article h2').textContent).toBe(drawn)
  })
})

describe('Lo que está en curso', () => {
  const text = () => container.querySelector('main').textContent

  it('sin nada en curso, la pantalla solo prepara', () => {
    click('Players')
    expect(text()).not.toContain('In progress')
    expect(text()).not.toContain('New game')
  })

  it('avisa que empezar reemplaza la partida, salvo que sea una campaña', () => {
    click('Players')
    type(0, 'Ana')
    click('Deal nations')
    click('Players')
    expect(text()).toContain('Ana, Player 2')
    expect(text()).toContain('Starting it replaces your current game.')
    click('Remove player')
    act(() => container.querySelectorAll('main fieldset')[0].querySelectorAll('input')[2].click())
    expect(text()).toContain('Ana, Player 2')
    expect(text()).not.toContain('Starting it replaces')
  })

  it('retomar vuelve a la misma partida, y Atrás a la portada', () => {
    click('Players')
    click('Deal nations')
    const dealt = names()
    click('Players')
    click('2 players')
    expect(names()).toEqual(dealt)
    expect(history.state).toEqual({ heraldLayer: 1 })
    back()
    expect(title()).toBe('Draw a nation')
  })

  it('"Players" desde la portada seguido de otro toque no retoma', () => {
    click('Players')
    click('Deal nations')
    click('Back')
    press('Players')
    press('2 players')
    expect(title()).toBe('Players & nations')
  })
})

describe('Datos guardados', () => {
  const headerOf = (text) => [...container.querySelectorAll('.h-topbar button')].some((b) => b.textContent === text)

  it('recuerda la partida al recargar', () => {
    expect(localStorage.getItem(GAME_KEY)).toBeNull()
    click('Players')
    click('Add player')
    click('Deal nations')
    const dealt = names()
    remount()
    expect(title()).toBe('Draw a nation')
    resume()
    expect(names()).toEqual(dealt)
    click('Players')
    expect(container.querySelector('output').textContent).toBe('3 players')
  })

  it('sin nada guardado, "Clear data" no se puede tocar', () => {
    click('About')
    expect(button('Clear data').disabled).toBe(true)
    expect(container.querySelector('dialog').textContent).toContain('Nothing saved yet')
  })

  it('"Clear data" borra todo, vuelve a la portada y se puede deshacer', () => {
    act(() => root.unmount())
    const filters = JSON.stringify({ ...DEFAULT_FILTERS, tradeRoutes: true })
    localStorage.setItem(FILTERS_KEY, filters)
    mount()
    click('Draw nation')
    const drawn = container.querySelector('article h2').textContent
    click('Players')
    click('Deal nations')
    const dealt = names()
    const stored = localStorage.getItem(GAME_KEY)
    click('About')
    click('Clear data')
    expect(title()).toBe('Draw a nation')
    expect(history.state).toBeNull()
    expect(headerOf('Players')).toBe(true)
    expect(container.querySelector('.h-toast').textContent).toContain('Data cleared')
    expect(container.querySelector('.h-summary').textContent).toContain('Trade Routes off')
    expect(localStorage).toHaveLength(0)
    click('Undo')
    expect(container.querySelector('article h2').textContent).toBe(drawn)
    expect(JSON.parse(localStorage.getItem(FILTERS_KEY))).toEqual(JSON.parse(filters))
    expect(localStorage.getItem(GAME_KEY)).toBe(stored)
    resume()
    expect(names()).toEqual(dealt)
  })

  it('"Clear data" no toca el sorteo en curso si no tenía filtros', () => {
    click('Players')
    click('Back')
    click('Draw nation')
    const drawn = container.querySelector('article h2').textContent
    click('About')
    click('Clear data')
    expect(container.querySelector('article h2').textContent).toBe(drawn)
    expect(localStorage).toHaveLength(0)
    // Robar no quita el "Undo", y deshacer no toca el sorteo.
    click('Draw nation')
    const next = container.querySelector('article h2').textContent
    click('Undo')
    expect(container.querySelector('article h2').textContent).toBe(next)
    expect(localStorage.getItem(GAME_KEY)).not.toBeNull()
  })
})
