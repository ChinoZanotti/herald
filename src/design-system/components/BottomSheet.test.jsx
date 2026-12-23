// @vitest-environment jsdom
import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installDialog } from '../../test/dialog.js'
import BottomSheet from './BottomSheet.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()

let container
let root
let onClose
const dialog = () => container.querySelector('dialog')
const render = (open) =>
  act(() =>
    root.render(
      <StrictMode>
        <button id="opener">Open</button>
        {open && (
          <BottomSheet title="Filters" onClose={onClose}>
            <p>Body</p>
          </BottomSheet>
        )}
      </StrictMode>,
    ),
  )

beforeEach(() => {
  onClose = vi.fn()
  container = document.createElement('div')
  document.body.append(container)
  vi.useFakeTimers()
  vi.spyOn(history, 'go')
  root = createRoot(container)
  render(false)
  container.querySelector('#opener').focus()
  render(true)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.runAllTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
  history.replaceState(null, '')
})

describe('BottomSheet', () => {
  it('abre con nombre, foco en el título y la página bloqueada', () => {
    expect(dialog().open).toBe(true)
    const title = document.getElementById(dialog().getAttribute('aria-labelledby'))
    expect(title.textContent).toBe('Filters')
    expect(document.activeElement).toBe(title)
    expect(document.documentElement.classList.contains('h-scroll-lock')).toBe(true)
  })

  it('al desmontarse devuelve el foco y desbloquea la página', () => {
    render(false)
    expect(document.activeElement.id).toBe('opener')
    expect(document.documentElement.classList.contains('h-scroll-lock')).toBe(false)
  })

  it('pide cerrar con la X, con cancel (Atrás) y con Escape, sin dejar pasar ese Escape', () => {
    act(() => container.querySelector('[aria-label="Close"]').click())
    expect(onClose).toHaveBeenCalledTimes(1)
    const cancel = new Event('cancel', { cancelable: true })
    act(() => dialog().dispatchEvent(cancel))
    expect(cancel.defaultPrevented).toBe(true)
    expect(onClose).toHaveBeenCalledTimes(2)
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    act(() => dialog().dispatchEvent(escape))
    expect(escape.defaultPrevented).toBe(true)
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('Atrás cierra el panel en vez de salir', () => {
    expect(history.state).toEqual({ heraldLayer: 1 })
    history.replaceState(null, '') // lo que deja el navegador al volver a la entrada anterior
    act(() => window.dispatchEvent(new PopStateEvent('popstate')))
    expect(onClose).toHaveBeenCalledTimes(1)
    render(false)
    vi.runAllTimers()
    expect(history.go).not.toHaveBeenCalled()
  })

  it('cerrado de otra forma, quita su entrada del historial una sola vez', () => {
    vi.runAllTimers() // StrictMode montó dos veces: no debe haber quitado nada
    expect(history.go).not.toHaveBeenCalled()
    render(false)
    vi.runAllTimers()
    expect(history.go).toHaveBeenCalledTimes(1)
    expect(history.go).toHaveBeenCalledWith(-1)
  })

  it('al reabrir enseguida reutiliza la entrada', () => {
    const before = history.length
    render(false)
    render(true)
    vi.runAllTimers()
    expect(history.length).toBe(before)
    expect(history.go).not.toHaveBeenCalled()
  })

  it('el evento close solo cuenta si el panel quedó cerrado', () => {
    act(() => dialog().dispatchEvent(new Event('close')))
    expect(onClose).not.toHaveBeenCalled()
    dialog().open = false
    act(() => dialog().dispatchEvent(new Event('close')))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('tocar el fondo cierra; tocar adentro o arrastrar desde adentro, no', () => {
    const fire = (el, type) => act(() => el.dispatchEvent(new MouseEvent(type, { bubbles: true })))
    const inside = container.querySelector('p')
    fire(inside, 'pointerdown')
    fire(inside, 'click')
    fire(inside, 'pointerdown')
    fire(dialog(), 'click')
    expect(onClose).not.toHaveBeenCalled()
    fire(dialog(), 'pointerdown')
    fire(dialog(), 'click')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
