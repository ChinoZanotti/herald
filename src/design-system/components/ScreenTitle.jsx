import { use, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { CoveredContext } from './coveredContext.js'
import './ScreenTitle.css'

// Título de una pantalla. Con `focusOnMount` recibe el foco al entrar, así un lector de pantalla
// anuncia el cambio y la página empieza arriba. No usarlo al abrir la app.
// `ref`: para darle el foco cuando desaparece el control que lo tenía.
// `documentTitle`: nombre de la pestaña mientras la pantalla está a la vista.
// Tapada por otra pantalla (CoveredContext), no toca el scroll, el foco ni el nombre de la pestaña.
export default function ScreenTitle({ children, focusOnMount = false, documentTitle, ref }) {
  const heading = useRef(null)
  const covered = use(CoveredContext)
  const [bornCovered] = useState(covered)
  useImperativeHandle(ref, () => heading.current)

  useEffect(() => {
    if (!focusOnMount || bornCovered) return
    window.scrollTo(0, 0)
    heading.current.focus({ preventScroll: true })
  }, [focusOnMount, bornCovered])

  useEffect(() => {
    if (!documentTitle || covered) return undefined
    const previous = document.title
    document.title = `${documentTitle} – Herald`
    return () => {
      document.title = previous
    }
  }, [documentTitle, covered])

  return (
    <h1 ref={heading} className="h-title type-title-l" tabIndex={-1}>
      {children}
    </h1>
  )
}
