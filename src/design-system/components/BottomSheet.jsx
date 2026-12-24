import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import Button from './Button.jsx'
import { useBackToClose } from './useBackToClose.js'
import './BottomSheet.css'

// Un segundo toque accidental sobre el botón que cerró el panel cae en lo que queda debajo (a menudo la
// acción principal). Por un instante se ignoran los toques; el teclado (`detail` 0) no hace falta frenarlo.
const CLOSE_COOLDOWN_MS = 400
let stopIgnoring = null

function ignoreTaps() {
  stopIgnoring?.()
  const block = (e) => {
    if (e.detail === 0) return
    e.preventDefault()
    e.stopPropagation()
  }
  document.addEventListener('click', block, true)
  const timer = setTimeout(() => stopIgnoring?.(), CLOSE_COOLDOWN_MS)
  stopIgnoring = () => {
    clearTimeout(timer)
    document.removeEventListener('click', block, true)
    stopIgnoring = null
  }
}

// Panel modal: sube desde abajo en el celular y se centra desde 600 px. Se abre al montarse y se
// cierra al desmontarse: `{open && <BottomSheet … />}`. Usa <dialog> nativo: el foco queda adentro
// y vuelve a donde estaba al cerrar.
// Se cierra con la X, Escape, Atrás o tocando el fondo: siempre pide `onClose`.
// `footer` queda fijo abajo (resultado y acción principal del panel).
export default function BottomSheet({ title, onClose, footer, children }) {
  const titleId = useId()
  const dialog = useRef(null)
  const heading = useRef(null)
  const pressedBackdrop = useRef(false)
  useBackToClose(onClose)

  useLayoutEffect(() => {
    const node = dialog.current
    node.showModal()
    // El foco va al título: así se lee primero qué se abrió y no se destaca la X.
    heading.current.focus()
    return () => node.close()
  }, [])

  useEffect(() => {
    // StrictMode monta dos veces: el panel recién abierto sí acepta toques.
    stopIgnoring?.()
    return ignoreTaps
  }, [])

  // La página de atrás no se desplaza mientras el panel está abierto.
  useEffect(() => {
    document.documentElement.classList.add('h-scroll-lock')
    return () => document.documentElement.classList.remove('h-scroll-lock')
  }, [])

  return (
    <dialog
      ref={dialog}
      className="h-scrim"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // El navegador puede cerrarlo sin `cancel`. Si sigue abierto, es el eco de un cierre anterior.
      onClose={() => {
        if (!dialog.current?.open) onClose()
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        // Que el mismo Escape no cierre también el toast que está detrás.
        e.preventDefault()
        onClose()
      }}
      // Solo cuenta como toque en el fondo si empezó y terminó ahí (no al arrastrar desde el panel).
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && pressedBackdrop.current) onClose()
      }}
    >
      <div className="h-sheet type-body">
        <div className="h-sheet__head">
          <h2 ref={heading} id={titleId} className="h-sheet__title h-grow type-title" tabIndex={-1}>
            {title}
          </h2>
          <Button variant="icon" icon="close" label="Close" onClick={onClose} />
        </div>
        <div className="h-sheet__body">{children}</div>
        {footer && <div className="h-sheet__foot">{footer}</div>}
      </div>
    </dialog>
  )
}
