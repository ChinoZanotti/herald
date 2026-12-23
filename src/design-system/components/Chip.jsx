import Icon from '../icons/Icon.jsx'
import { BOXES } from './boxes.js'
import './boxes.css'
import './Chip.css'

// Opción de selección múltiple. Elegida: borde de acento, relleno y check (nunca solo color).
// `box` (opcional) le pone el ícono y el color de una caja.
export default function Chip({ pressed, onChange, box, children, ...rest }) {
  return (
    <button
      type="button"
      className={['h-chip', 'type-label', box && `h-box-${box}`].filter(Boolean).join(' ')}
      aria-pressed={pressed}
      {...rest}
      onClick={() => onChange(!pressed)}
    >
      {box && (
        <span className="h-boxtag">
          <Icon name={BOXES[box].icon} size={18} />
        </span>
      )}
      {children}
      {pressed && <Icon name="check" size={16} />}
    </button>
  )
}
