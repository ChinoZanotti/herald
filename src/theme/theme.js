import { useSyncExternalStore } from 'react'

// Tema de la app, fuera de React: lo arranca main.jsx y lo elige la persona en Settings.
//   choice: 'system' (sigue al dispositivo) | 'light' | 'dark'. Se guarda; "Clear data" no lo borra
//   shown:  'light' | 'dark', el que se ve. public/theme.js lo pone antes de pintar
export const THEME_KEY = 'herald:theme:v1'
export const THEMES = ['system', 'light', 'dark']

let state = Object.freeze({ choice: 'system', shown: 'dark' })
let device = null
const listeners = new Set()

// Lo guardado no es confiable.
function loadChoice() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    return THEMES.includes(saved) ? saved : 'system'
  } catch {
    return 'system'
  }
}

function show(choice) {
  const shown = choice === 'system' ? (device?.matches ? 'light' : 'dark') : choice
  state = Object.freeze({ choice, shown })
  document.documentElement.dataset.theme = shown
  // La barra del navegador, con el fondo de la app.
  const color = getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim()
  if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  listeners.forEach((listener) => listener())
}

export function startTheme() {
  device = window.matchMedia?.('(prefers-color-scheme: light)') ?? null
  device?.addEventListener('change', () => show(state.choice))
  // Otra pestaña lo cambió. Con `key` null se borró todo.
  window.addEventListener('storage', ({ key }) => {
    if (key === THEME_KEY || key === null) show(loadChoice())
  })
  show(loadChoice())
}

export function chooseTheme(choice) {
  try {
    localStorage.setItem(THEME_KEY, choice)
  } catch {
    // Sin permiso: vale hasta cerrar la app.
  }
  show(choice)
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useTheme = () => useSyncExternalStore(subscribe, () => state)
