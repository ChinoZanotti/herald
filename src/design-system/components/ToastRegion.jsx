import { useEffect, useRef, useState } from 'react'
import Icon from '../icons/Icon.jsx'
import Button from './Button.jsx'
import './ToastRegion.css'

const DURATION_WITH_ACTION = 6000
const DURATION_PLAIN = 3000

function useDocumentHidden() {
  const [hidden, setHidden] = useState(() => document.hidden)
  useEffect(() => {
    const onChange = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])
  return hidden
}

function Toast({ message, icon, actionLabel, onAction, duration, onDismiss, paused: held }) {
  const node = useRef(null)
  // Elemento que tenía el foco antes de entrar al toast: se lo devolvemos al cerrar (WCAG 2.4.3).
  const returnFocus = useRef(null)
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const hidden = useDocumentHidden()
  // Tiempo que le queda al toast; se descuenta solo mientras corre (no pausado).
  const remaining = useRef(duration ?? (actionLabel ? DURATION_WITH_ACTION : DURATION_PLAIN))
  const paused = held || focused || hovered || hidden

  useEffect(() => {
    if (paused) return undefined
    const startedAt = Date.now()
    const timer = setTimeout(onDismiss, remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current -= Date.now() - startedAt
    }
  }, [paused, onDismiss])

  useEffect(() => {
    // Cierre por el usuario: si el foco estaba adentro, vuelve a donde estaba antes.
    const close = () => {
      if (node.current?.contains(document.activeElement)) returnFocus.current?.focus?.()
      onDismiss()
    }
    const onKey = (e) => {
      // Una capa superior (sheet, diálogo) que maneje Escape debe hacer preventDefault().
      if (e.key === 'Escape' && !e.defaultPrevented) close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onDismiss])

  const runAction = () => {
    if (node.current?.contains(document.activeElement)) returnFocus.current?.focus?.()
    // Primero cerrar y después la acción: así la acción puede abrir un toast nuevo.
    onDismiss()
    onAction?.()
  }

  return (
    <div
      ref={node}
      className="h-toast type-body"
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) returnFocus.current = e.relatedTarget
        setFocused(true)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {icon && <Icon name={icon} size={20} />}
      <span>{message}</span>
      {actionLabel && (
        <Button variant="text" onClick={runAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

// Región de avisos: siempre montada (role="status") para que los lectores de pantalla anuncien
// cada toast nuevo. Va fija sobre la barra inferior. Un toast a la vez.
// toast = { id, message, icon?, actionLabel?, onAction?, duration? } | null
// Con acción dura 6 s y sin acción 3 s (o `duration`, en ms); se pausa con foco, puntero encima o pestaña oculta.
// `paused` lo mantiene mientras no se puede alcanzar (p. ej. detrás de un BottomSheet).
// `inContent`: va dentro del contenido, justo antes del control que no tiene que tapar.
// Escape lo cierra. No usar para errores que requieren acción.
export default function ToastRegion({ toast, onDismiss, paused = false, withBottomBar = true, inContent = false }) {
  // Si la pantalla se monta con un toast ya puesto, la región aparece vacía un instante antes que el
  // texto; si no, muchos lectores de pantalla no lo anuncian.
  const [ready, setReady] = useState(toast === null)
  useEffect(() => {
    if (ready) return undefined
    const timer = setTimeout(() => setReady(true), 100)
    return () => clearTimeout(timer)
  }, [ready])

  const region = (
    <div className={`h-toast-region${withBottomBar ? '' : ' h-toast-region--no-bar'}`} role="status">
      {ready && toast && <Toast key={toast.id} {...toast} onDismiss={onDismiss} paused={paused} />}
    </div>
  )
  return inContent ? <div className="h-toast-anchor">{region}</div> : region
}
