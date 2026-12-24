// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ToastRegion from './ToastRegion.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root

// Montada con un toast, la región espera 100 ms vacía antes de mostrarlo.
function render(el) {
  act(() => root.render(el))
  act(() => vi.advanceTimersByTime(100))
}

// Arnés con estado real: onDismiss desmonta el toast, como en la app.
function Harness({ initial, onDismissSpy }) {
  const [toast, setToast] = useState(initial)
  return (
    <>
      <button type="button" id="outside">
        Outside
      </button>
      <ToastRegion
        toast={toast}
        onDismiss={() => {
          onDismissSpy?.()
          setToast(null)
        }}
      />
    </>
  )
}

const toastEl = () => container.querySelector('.h-toast')
const actionBtn = () => container.querySelector('.h-toast button')
const press = (key) => {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  act(() => document.dispatchEvent(e))
  return e
}

beforeEach(() => {
  vi.useFakeTimers()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('ToastRegion: temporizador', () => {
  it('sin acción se cierra a los 3 s', () => {
    const spy = vi.fn()
    render(<Harness initial={{ id: 1, message: 'Saved' }} onDismissSpy={spy} />)
    act(() => vi.advanceTimersByTime(2999))
    expect(toastEl()).not.toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(toastEl()).toBeNull()
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('con acción se cierra a los 6 s', () => {
    render(<Harness initial={{ id: 1, message: 'Deck reshuffled', actionLabel: 'Undo' }} />)
    act(() => vi.advanceTimersByTime(5999))
    expect(toastEl()).not.toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(toastEl()).toBeNull()
  })

  it('se pausa con el foco adentro y retoma el tiempo que quedaba al salir', () => {
    render(<Harness initial={{ id: 1, message: 'Deck reshuffled', actionLabel: 'Undo' }} />)
    act(() => vi.advanceTimersByTime(4000))
    act(() => actionBtn().focus())
    act(() => vi.advanceTimersByTime(20000))
    expect(toastEl()).not.toBeNull()
    act(() => container.querySelector('#outside').focus())
    act(() => vi.advanceTimersByTime(1999))
    expect(toastEl()).not.toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(toastEl()).toBeNull()
  })

  it('se pausa con el puntero encima', () => {
    render(<Harness initial={{ id: 1, message: 'Saved' }} />)
    act(() => toastEl().dispatchEvent(new MouseEvent('pointerover', { bubbles: true })))
    act(() => vi.advanceTimersByTime(10000))
    expect(toastEl()).not.toBeNull()
    act(() =>
      toastEl().dispatchEvent(
        new MouseEvent('pointerout', { bubbles: true, relatedTarget: container.querySelector('#outside') }),
      ),
    )
    act(() => vi.advanceTimersByTime(3000))
    expect(toastEl()).toBeNull()
  })

  it('se pausa con la pestaña oculta', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
    render(<Harness initial={{ id: 1, message: 'Saved' }} />)
    hidden.mockReturnValue(true)
    act(() => document.dispatchEvent(new Event('visibilitychange')))
    act(() => vi.advanceTimersByTime(10000))
    expect(toastEl()).not.toBeNull()
    hidden.mockReturnValue(false)
    act(() => document.dispatchEvent(new Event('visibilitychange')))
    act(() => vi.advanceTimersByTime(3000))
    expect(toastEl()).toBeNull()
  })
})

describe('ToastRegion: teclado y foco', () => {
  it('Escape lo cierra', () => {
    render(<Harness initial={{ id: 1, message: 'Saved' }} />)
    press('Escape')
    expect(toastEl()).toBeNull()
  })

  it('Escape ya manejado por otra capa (defaultPrevented) no lo cierra', () => {
    render(<Harness initial={{ id: 1, message: 'Saved' }} />)
    const stop = (e) => e.preventDefault()
    document.addEventListener('keydown', stop, { capture: true })
    press('Escape')
    document.removeEventListener('keydown', stop, { capture: true })
    expect(toastEl()).not.toBeNull()
  })

  it('la acción cierra primero, corre después y devuelve el foco a donde estaba', () => {
    const order = []
    const onAction = vi.fn(() => order.push('action'))
    render(
      <Harness
        initial={{ id: 1, message: 'Deck reshuffled', actionLabel: 'Undo', onAction }}
        onDismissSpy={() => order.push('dismiss')}
      />,
    )
    const outside = container.querySelector('#outside')
    act(() => outside.focus())
    act(() => actionBtn().focus())
    act(() => actionBtn().click())
    expect(order).toEqual(['dismiss', 'action'])
    expect(toastEl()).toBeNull()
    expect(document.activeElement).toBe(outside)
  })

  it('Escape con el foco adentro lo devuelve a donde estaba', () => {
    render(<Harness initial={{ id: 1, message: 'Deck reshuffled', actionLabel: 'Undo' }} />)
    const outside = container.querySelector('#outside')
    act(() => outside.focus())
    act(() => actionBtn().focus())
    press('Escape')
    expect(document.activeElement).toBe(outside)
  })

  it('si nace con un toast, primero aparece vacía para que se anuncie', () => {
    act(() => root.render(<Harness initial={{ id: 1, message: 'Data cleared' }} />))
    expect(container.querySelector('[role="status"]').textContent).toBe('')
    act(() => vi.advanceTimersByTime(100))
    expect(toastEl()).not.toBeNull()
  })

  it('la región role="status" queda montada sin toast', () => {
    render(<ToastRegion toast={null} onDismiss={() => {}} />)
    expect(container.querySelector('[role="status"]')).not.toBeNull()
  })
})
