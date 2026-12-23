import Icon from '../icons/Icon.jsx'
import './Badge.css'

// Etiqueta informativa, no tocable. `srText` reemplaza al texto visible en lectores de pantalla
// cuando la versión corta necesita más contexto.
export default function Badge({ variant, icon, srText, children }) {
  return (
    <span className={['h-badge', variant && `h-badge--${variant}`, 'type-caption'].filter(Boolean).join(' ')}>
      {icon && <Icon name={icon} size={14} />}
      {srText ? (
        <>
          <span aria-hidden="true">{children}</span>
          <span className="h-sr">{srText}</span>
        </>
      ) : (
        children
      )}
    </span>
  )
}
