import Icon from '../icons/Icon.jsx'
import Button from './Button.jsx'
import './Banner.css'

// Aviso fijo arriba del contenido, con una acción. No tapa nada ni se va solo; con `onClose` se puede cerrar.
// `busy`: la acción tarda; `action` debe decir qué pasa ("Updating…").
// No se anuncia: si aparece con la pantalla ya abierta, hace falta una región viva aparte.
export default function Banner({ icon, title, children, action, busy, onAction, closeLabel = 'Dismiss', onClose }) {
  return (
    <div className="h-banner">
      <Icon name={icon} size={22} />
      <div className="h-banner__text">
        <p className="type-body-strong">{title}</p>
        <p className="h-muted type-small">{children}</p>
      </div>
      <div className="h-banner__actions">
        <Button variant="text" busy={busy} onClick={onAction}>
          {action}
        </Button>
        {onClose && <Button variant="icon" icon="close" label={closeLabel} onClick={onClose} />}
      </div>
    </div>
  )
}
