import { useEffect, useRef } from 'react'

// Hace que "Atrás" (gesto o botón) cierre una capa en vez de salir de la app. Una capa es un panel
// o una pantalla que no es la portada, y pueden apilarse: Atrás cierra la de arriba. Cada una agrega
// una entrada al historial con la misma URL y su profundidad; "Atrás" la consume y cierra. Si se
// cierra de otra forma, la entrada se quita sola. No depende de que el navegador cierre el <dialog>
// con "Atrás": no todos lo hacen.
const LAYER = 'heraldLayer'
const entryDepth = () => Number(window.history.state?.[LAYER]) || 0

let openLayers = 0

// Quitar entradas se demora un instante: si enseguida se abre otra capa (o StrictMode vuelve a
// montar la misma), se reutilizan en vez de cruzarse con ella.
let pendingRemoval = null

// Al recargar con capas abiertas la app vuelve a la portada, pero sus entradas siguen en el historial y
// "Atrás" parecería no hacer nada. Se quitan una vez, antes de mostrar la app.
export function dropStaleLayers() {
  const stale = entryDepth()
  if (stale > 0) window.history.go(-stale)
}

export function useBackToClose(onClose) {
  const latest = useRef(onClose)
  useEffect(() => {
    latest.current = onClose
  }, [onClose])

  useEffect(() => {
    clearTimeout(pendingRemoval)
    openLayers += 1
    const depth = openLayers
    if (entryDepth() < depth) window.history.pushState({ [LAYER]: depth }, '')

    const onPopState = () => {
      if (entryDepth() < depth) latest.current()
    }
    window.addEventListener('popstate', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
      openLayers -= 1
      clearTimeout(pendingRemoval)
      pendingRemoval = setTimeout(() => {
        const extra = entryDepth() - openLayers
        if (extra > 0) window.history.go(-extra)
      }, 0)
    }
  }, [])
}
