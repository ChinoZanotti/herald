import Icon from '../icons/Icon.jsx'
import './Callout.css'

// Aviso dentro del contenido: un título corto y una frase. No es tocable ni se anuncia solo.
export default function Callout({ title, children }) {
  return (
    <div className="h-callout">
      <Icon name="info" size={22} />
      <div>
        <p className="type-body-strong">{title}</p>
        <p className="type-small">{children}</p>
      </div>
    </div>
  )
}
