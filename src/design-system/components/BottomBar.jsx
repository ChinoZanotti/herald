import Icon from '../icons/Icon.jsx'
import './BottomBar.css'

// Barra inferior: la acción principal al alcance del pulgar. Nunca más de una acción primaria.
// `note`: aviso sobre la acción, siempre a la vista. Pasar '' cuando no hay nada que avisar: la región
// tiene que existir antes que el texto para que se anuncie.
// `wrap`: para dos botones con texto; si no entran (texto grande), van uno por renglón.
export default function BottomBar({ note, wrap = false, children }) {
  if (note === undefined) return <div className={`h-bottombar${wrap ? ' h-bottombar--wrap' : ''}`}>{children}</div>
  return (
    <div className="h-bottombar h-bottombar--note">
      <p className={note ? 'h-bottombar__note type-body-strong' : 'h-sr'} role="status">
        {note && <Icon name="warning" size={20} />}
        {/* En un <span>: si el navegador tradujo la página, React no puede quitar un texto suelto. */}
        {note && <span>{note}</span>}
      </p>
      {children}
    </div>
  )
}
