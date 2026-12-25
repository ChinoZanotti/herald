import Icon from '../icons/Icon.jsx'
import './Steps.css'

// Pasos numerados para seguir en orden. `items`: [{ title, text, icon }], con títulos únicos. `icon`: el símbolo
// que hay que buscar, al lado del título.
export default function Steps({ items }) {
  return (
    // role: Safari deja de anunciar la lista cuando no tiene viñetas.
    <ol className="h-steps" role="list">
      {items.map(({ title, text, icon }, index) => (
        <li key={title}>
          <span className="h-steps__number type-caption" aria-hidden="true">{index + 1}</span>
          <div>
            <p className="h-steps__title type-body-strong">
              {title}
              {icon && <Icon name={icon} size={20} />}
            </p>
            <p className="h-muted">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
