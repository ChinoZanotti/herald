// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installDialog } from '../test/dialog.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
installDialog()

const KEY = 'herald:app:v1'
const IPHONE = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5 }

class Worker extends EventTarget {
  constructor(state) {
    super()
    this.state = state
    this.postMessage = vi.fn()
  }

  go(state) {
    this.state = state
    act(() => this.dispatchEvent(new Event('statechange')))
  }
}

let pwa
let container
let root
let registration
let workers
let reload
let added

const text = () => container.textContent
const button = (label) =>
  [...container.querySelectorAll('button')].find((b) => b.textContent === label || b.getAttribute('aria-label') === label)
const click = (label) => act(async () => button(label).click())
const saved = () => JSON.parse(localStorage.getItem(KEY))

// Los módulos guardan estado: cada test arranca con copias nuevas.
async function start({ playing = false, device } = {}) {
  // Propiedades propias: tapan las del prototipo y se borran al terminar.
  for (const [key, value] of Object.entries(device ?? {})) Object.defineProperty(navigator, key, { configurable: true, value })
  pwa = await import('./pwa.js')
  const { default: AppNotice } = await import('./AppNotice.jsx')
  const { default: AppSection } = await import('./AppSection.jsx')
  await act(async () => {
    root.render(
      <>
        <AppNotice playing={playing} onGone={() => {}} onStepsChange={() => {}} />
        <AppSection onSteps={() => {}} />
      </>,
    )
    await pwa.startPwa()
  })
}

const offerPrompt = () => {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: vi.fn(async () => {}) })
  act(() => window.dispatchEvent(event))
  return event
}

function serviceWorker({ active = null, waiting = null, installing = null, controller = null, register } = {}) {
  registration = Object.assign(new EventTarget(), { active, waiting, installing, update: vi.fn(async () => {}) })
  workers = Object.assign(new EventTarget(), { controller, register: register ?? vi.fn(async () => registration) })
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: workers })
}

beforeEach(() => {
  vi.resetModules()
  added = []
  // Los oyentes de `window` y `document` sobrevivirían al test.
  for (const target of [window, document]) {
    const original = target.addEventListener
    vi.spyOn(target, 'addEventListener').mockImplementation((...args) => {
      added.push([target, args])
      original.apply(target, args)
    })
  }
  reload = vi.fn()
  vi.stubGlobal('location', { ...window.location, reload })
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  vi.restoreAllMocks()
  for (const [target, args] of added) target.removeEventListener(...args)
  vi.unstubAllGlobals()
  vi.useRealTimers()
  for (const key of ['serviceWorker', ...Object.keys(IPHONE)]) delete navigator[key]
  container.remove()
  localStorage.clear()
})

describe('sin conexión', () => {
  it('la primera vez avisa cuando terminó de guardarse, una sola vez', async () => {
    const worker = new Worker('installing')
    serviceWorker({ installing: worker })
    await start()
    const ready = vi.fn()
    pwa.onOfflineReady(ready)
    expect(workers.register).toHaveBeenCalledWith('/sw.js')
    expect(text()).toContain('still being saved')
    worker.go('installed')
    expect(text()).not.toContain('New version')
    worker.go('activated')
    expect(ready).toHaveBeenCalledTimes(1)
    expect(text()).toContain('works offline in this browser')
  })

  it('si no hay service worker, no ofrece nada', async () => {
    await start()
    offerPrompt()
    expect(text()).toBe('')
  })

  it('si no se pudo registrar, no ofrece nada', async () => {
    serviceWorker({ register: vi.fn(async () => Promise.reject(new Error('no'))) })
    localStorage.setItem(KEY, JSON.stringify({ visited: true }))
    await start()
    offerPrompt()
    expect(text()).toBe('')
  })

  it('si falla al guardarse la primera vez, deja de prometerlo', async () => {
    const worker = new Worker('installing')
    serviceWorker({ installing: worker })
    await start()
    worker.go('redundant')
    expect(text()).toBe('')
  })
})

describe('versión nueva', () => {
  it('avisa cuando está lista y no recarga hasta tocar "Update"', async () => {
    serviceWorker({ active: new Worker('activated'), controller: {} })
    await start()
    expect(text()).not.toContain('New version')
    const next = new Worker('installing')
    registration.installing = next
    act(() => registration.dispatchEvent(new Event('updatefound')))
    registration.waiting = next
    next.go('installed')
    await vi.waitFor(() => expect(container.querySelector('[role="status"]').textContent).not.toBe(''))
    expect(container.querySelector('[role="status"]').textContent).toBe('New version of Herald ready')
    expect(text()).toContain('New version ready')
    expect(reload).not.toHaveBeenCalled()
    await click('Update')
    expect(next.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' })
    expect(button('Updating…').getAttribute('aria-busy')).toBe('true')
    expect(reload).not.toHaveBeenCalled()
    next.go('activated')
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('avisa si ya estaba esperando al abrir', async () => {
    serviceWorker({ active: new Worker('activated'), waiting: new Worker('installed'), controller: {} })
    await start()
    expect(text()).toContain('New version ready')
  })

  it('si actualizó otra pestaña, avisa y "Update" solo recarga', async () => {
    serviceWorker({ active: new Worker('activated'), controller: {} })
    await start()
    act(() => workers.dispatchEvent(new Event('controllerchange')))
    expect(reload).not.toHaveBeenCalled()
    await click('Update')
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('tapa el aviso de instalar', async () => {
    localStorage.setItem(KEY, JSON.stringify({ visited: true }))
    serviceWorker({ active: new Worker('activated'), waiting: new Worker('installed'), controller: {} })
    await start()
    offerPrompt()
    expect(button('Update')).toBeTruthy()
    expect(button('Install')).toBeUndefined()
  })

  it('al volver a la app después de una hora, busca una versión nueva', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    serviceWorker({ active: new Worker('activated'), controller: {} })
    await start()
    document.dispatchEvent(new Event('visibilitychange'))
    expect(registration.update).not.toHaveBeenCalled()
    vi.setSystemTime(Date.now() + 61 * 60 * 1000)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(registration.update).toHaveBeenCalledTimes(1)
  })
})

describe('instalar', () => {
  beforeEach(() => serviceWorker({ active: new Worker('activated'), controller: {} }))

  it('en la primera visita solo está en Settings', async () => {
    await start()
    const event = offerPrompt()
    expect(event.defaultPrevented).toBe(true)
    expect(button('Install')).toBeUndefined()
    expect(button('Install Herald')).toBeTruthy()
    expect(saved()).toEqual({ visited: true, dismissed: false })
  })

  it('desde la segunda, abre la ventana del navegador', async () => {
    localStorage.setItem(KEY, JSON.stringify({ visited: true }))
    await start()
    expect(button('Install')).toBeUndefined()
    const event = offerPrompt()
    await click('Install')
    expect(event.prompt).toHaveBeenCalledTimes(1)
    expect(button('Install')).toBeUndefined()
  })

  it('cerrarlo es para siempre, pero sigue en Settings', async () => {
    localStorage.setItem(KEY, JSON.stringify({ visited: true }))
    await start()
    offerPrompt()
    await click('Dismiss install notice')
    expect(button('Install')).toBeUndefined()
    expect(button('Install Herald')).toBeTruthy()
    expect(saved().dismissed).toBe(true)
  })

  it('desde Settings, el foco queda en el texto cuando el botón se va', async () => {
    await start()
    offerPrompt()
    await click('Install Herald')
    expect(button('Install Herald')).toBeUndefined()
    expect(document.activeElement.textContent).toContain('works offline in this browser')
  })

  it('al instalarse deja de ofrecerlo', async () => {
    localStorage.setItem(KEY, JSON.stringify({ visited: true }))
    await start()
    offerPrompt()
    act(() => window.dispatchEvent(new Event('appinstalled')))
    expect(button('Install')).toBeUndefined()
    expect(text()).toContain('Installed.')
  })

  it('en iPhone muestra los pasos, y avisa solo si hay algo que perder de vista', async () => {
    localStorage.setItem(KEY, JSON.stringify({ visited: true }))
    await start({ device: IPHONE, playing: true })
    await click('Install')
    const dialog = container.querySelector('dialog')
    expect(dialog.textContent).toContain('Install on iPhone')
    expect(dialog.querySelectorAll('li')).toHaveLength(3)
    expect(dialog.textContent).toContain('starts empty')
    await click('Close')
    expect(container.querySelector('dialog')).toBeNull()
  })

  it('reconoce los dispositivos de Apple', async () => {
    const { iosDevice } = await import('./pwa.js')
    expect(iosDevice(IPHONE)).toBe('iPhone')
    expect(iosDevice({ userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 5 })).toBe('iPad')
    expect(iosDevice({ userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 0 })).toBeNull()
    expect(iosDevice({ userAgent: 'Linux; Android 16', platform: 'Linux', maxTouchPoints: 5 })).toBeNull()
  })

  it('un dato guardado inválido no rompe nada', async () => {
    for (const bad of ['{', '5', 'null', '{"visited":"si","dismissed":1}']) {
      localStorage.setItem(KEY, bad)
      vi.resetModules()
      const fresh = await import('./pwa.js')
      await act(() => fresh.startPwa())
    }
    expect(saved()).toEqual({ visited: true, dismissed: false })
  })
})
