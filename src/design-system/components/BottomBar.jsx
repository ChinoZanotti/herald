import Icon from '../icons/Icon.jsx'
import './BottomBar.css'

// Barra inferior: la acción principal al alcance del pulgar. Nunca más de una acción primaria.
// `note`: aviso sobre la acción, siempre a la vista. Pasar '' cuando no hay nada que avisar: la región
// tiene que existir antes que el texto para que se anuncie.
export default function BottomBar({ note, children }) {
  if (note === undefined) return <div className="h-bottombar">{children}</div>
  return (
    <div className="h-bottombar h-bottombar--note">
      <p className={note ? 'h-bottombar__note type-body-strong' : 'h-sr'} role="status">
        {note && <Icon name="warning" size={20} />}
        {note}
      </p>
      {children}
    </div>
  )
}
