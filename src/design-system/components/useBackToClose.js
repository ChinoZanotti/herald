import { useEffect, useRef } from 'react'

// Hace que "Atrás" (gesto o botón) cierre una capa en vez de salir de la app. Al abrir agrega una
// entrada al historial con la misma URL; "Atrás" la consume y cierra. Si se cierra de otra forma,
// la entrada se quita sola. No depende de que el navegador cierre el <dialog> con "Atrás":
// no todos lo hacen.
const LAYER = 'heraldLayer'
const onLayerEntry = () => Boolean(window.history.state?.[LAYER])

// Quitar la entrada se demora un instante: si enseguida se abre otra capa (o StrictMode vuelve a
// montar la misma), se reutiliza en vez de cruzarse con ella.
let pendingRemoval = null

export function useBackToClose(onClose) {
  const latest = useRef(onClose)
  useEffect(() => {
    latest.current = onClose
  }, [onClose])

  useEffect(() => {
    clearTimeout(pendingRemoval)
    // También se reutiliza la que quedó de recargar la página con una capa abierta.
    if (!onLayerEntry()) window.history.pushState({ [LAYER]: true }, '')

    const onPopState = () => {
      if (!onLayerEntry()) latest.current()
    }
    window.addEventListener('popstate', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
      pendingRemoval = setTimeout(() => {
        if (onLayerEntry()) window.history.back()
      }, 0)
    }
  }, [])
}
