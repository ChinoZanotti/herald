import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

let Root = App
// Galería del sistema de diseño, solo en desarrollo (?gallery). En el build de producción
// import.meta.env.DEV es false y este bloque, con su import, se elimina.
if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('gallery')) {
  Root = lazy(() => import('./dev/Gallery.jsx'))
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={null}>
      <Root />
    </Suspense>
  </StrictMode>,
)
