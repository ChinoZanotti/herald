import Icon from '../icons/Icon.jsx'
import './LevelSelector.css'

// Niveles de una escala que se prenden y se apagan por separado: así se eligen un mínimo, un máximo
// o niveles sueltos. Son checkboxes nativos. Prendido: relleno, borde y barra inferior (nunca solo color).
// levels = [{ value, label, icon, srLabel? }]; `inline` pone el ícono al lado de textos muy cortos.
export default function LevelSelector({ legend, levels, selected, onToggle, inline = false }) {
  return (
    <fieldset className={`h-level${inline ? ' h-level--inline' : ''}`}>
      <legend className="h-level__legend h-muted type-caption">{legend}</legend>
      <div className="h-level__row">
        {levels.map(({ value, label, icon, srLabel }) => (
          <label key={value} className="h-level__option">
            <input
              type="checkbox"
              className="h-sr"
              aria-label={srLabel}
              checked={selected.includes(value)}
              onChange={() => onToggle(value)}
            />
            <span className="h-level__cell type-caption">
              <Icon name={icon} size={18} />
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
