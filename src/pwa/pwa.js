import { useSyncExternalStore } from 'react'

// Herald instalable y sin conexión: qué se le puede ofrecer a la persona. Vive fuera de React porque los eventos del
// navegador pueden llegar antes de montar la app. Lo arranca main.jsx, solo en el build.
//   offline:   'unavailable' (sin service worker: en desarrollo o si el navegador no deja) | 'saving' | 'ready'
//   install:   null | 'prompt' (el navegador tiene su ventana) | 'ios' (hay que explicar los pasos)
//   installed: abierta como app, o recién instalada
//   offer:     mostrar el aviso de instalar en la portada: desde la segunda visita y hasta cerrarlo
//   update:    hay una versión nueva esperando
const INITIAL = Object.freeze({ offline: 'unavailable', install: null, installed: false, offer: false, update: false })
export const PWA_KEY = 'herald:app:v1'
const CHECK_EVERY_MS = 60 * 60 * 1000

let state = INITIAL
let promptEvent = null
let registration = null
let reloading = false
const listeners = new Set()
const readyListeners = new Set()

function set(changes) {
  state = { ...state, ...changes }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const usePwa = () => useSyncExternalStore(subscribe, () => state)

// Avisa una vez, cuando la app termina de guardarse por primera vez en este navegador.
export function onOfflineReady(listener) {
  readyListeners.add(listener)
  return () => readyListeners.delete(listener)
}

// --- Aviso de instalar ---

// Solo { visited, dismissed }. Lo guardado no es confiable.
function loadNotice() {
  try {
    const saved = JSON.parse(localStorage.getItem(PWA_KEY))
    return { visited: saved?.visited === true, dismissed: saved?.dismissed === true }
  } catch {
    return { visited: false, dismissed: false }
  }
}

function saveNotice(notice) {
  try {
    localStorage.setItem(PWA_KEY, JSON.stringify(notice))
  } catch {
    // Sin permiso: no se recuerda, y el aviso no aparece.
  }
}

// Recargar no es otra visita.
const isReload = () => performance.getEntriesByType?.('navigation')[0]?.type === 'reload'

export function dismissInstall() {
  saveNotice({ visited: true, dismissed: true })
  set({ offer: false })
}

// El iPad se presenta como una Mac, pero con pantalla táctil.
export function iosDevice({ userAgent, platform, maxTouchPoints } = navigator) {
  if (/iPhone|iPod/.test(userAgent)) return 'iPhone'
  if (/iPad/.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1)) return 'iPad'
  return null
}

const isStandalone = () =>
  navigator.standalone === true || Boolean(window.matchMedia?.('(display-mode: standalone)').matches)

// Abre la ventana del navegador. Cada evento sirve una sola vez.
export async function promptInstall() {
  const event = promptEvent
  if (!event) return
  promptEvent = null
  try {
    await event.prompt()
  } catch {
    // El navegador no la abrió: queda su menú.
  }
  // Mientras estaba abierta pudo llegar otro evento.
  if (!promptEvent) set({ install: null })
}

function watchInstall() {
  const installed = isStandalone()
  const { visited, dismissed } = loadNotice()
  set({ installed, install: !installed && iosDevice() ? 'ios' : null, offer: visited && !dismissed })
  if (!visited && !isReload()) saveNotice({ visited: true, dismissed })
  window.addEventListener('beforeinstallprompt', (event) => {
    // Sin el aviso propio del navegador: se ofrece desde la app.
    event.preventDefault()
    promptEvent = event
    set({ install: 'prompt' })
  })
  window.addEventListener('appinstalled', () => {
    promptEvent = null
    set({ installed: true, install: null })
  })
}

// --- Service worker ---

function follow(worker) {
  // Sin otro activo, es la primera vez: no hay nada que actualizar.
  const first = !registration.active
  worker.addEventListener('statechange', () => {
    if (worker.state === 'installed' && !first) set({ update: true })
    if (worker.state === 'activated' && first) {
      set({ offline: 'ready' })
      readyListeners.forEach((listener) => listener())
    }
    if (worker.state === 'redundant' && first && !registration.active) set({ offline: 'unavailable' })
  })
}

// Una app instalada puede quedar abierta días: se busca una versión nueva al volver a ella.
function checkForUpdates() {
  let last = Date.now()
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || Date.now() - last < CHECK_EVERY_MS) return
    last = Date.now()
    // Sin conexión falla, y no importa.
    registration.update().catch(() => {})
  })
}

async function watchWorker() {
  if (!('serviceWorker' in navigator)) return
  const controlled = Boolean(navigator.serviceWorker.controller)
  set({ offline: controlled ? 'ready' : 'saving' })
  // Otra pestaña actualizó: esta sigue con la versión vieja hasta que la persona quiera.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled && !reloading) set({ update: true })
  })
  try {
    registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
  } catch {
    if (!controlled) set({ offline: 'unavailable' })
    return
  }
  set({ offline: registration.active ? 'ready' : 'saving', update: state.update || Boolean(registration.active && registration.waiting) })
  if (registration.installing) follow(registration.installing)
  registration.addEventListener('updatefound', () => follow(registration.installing))
  checkForUpdates()
}

// Recarga con la versión nueva, si hay una esperando.
export function reloadApp() {
  if (reloading) return
  const waiting = registration?.waiting
  const reload = () => window.location.reload()
  if (!waiting) {
    reload()
    return
  }
  reloading = true
  waiting.addEventListener('statechange', () => {
    if (waiting.state === 'activated') reload()
  })
  waiting.postMessage({ type: 'SKIP_WAITING' })
  // Por si no responde.
  setTimeout(reload, 3000)
}

export function startPwa() {
  watchInstall()
  return watchWorker()
}
