import './Button.css'
import './TextLink.css'

// Enlace con el aspecto del botón de texto. Abre aparte, para no salir de la app. `label` es el nombre completo si
// el texto a la vista no alcanza ("View"), y tiene que empezar con él.
export default function TextLink({ href, label, children }) {
  return (
    <a
      className="h-btn h-btn--text h-link type-body-strong"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      {children}
    </a>
  )
}
