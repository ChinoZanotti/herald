import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { dropStaleLayers } from './design-system'
import { showFatalError } from './fatalError.js'

// Muestra la app. Va aparte de main.jsx para que un error al cargarla también tenga salida.
let Root = App
// Galería del sistema de diseño, solo en desarrollo (?gallery). En el build de producción
// import.meta.env.DEV es false y este bloque, con su import, se elimina.
if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('gallery')) {
  Root = lazy(() => import('./dev/Gallery.jsx'))
}

dropStaleLayers()

createRoot(document.getElementById('root'), { onUncaughtError: showFatalError }).render(
  <StrictMode>
    <Suspense fallback={null}>
      <Root />
    </Suspense>
  </StrictMode>,
)
