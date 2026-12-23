import { useId } from 'react'
import './Switch.css'

// Interruptor de efecto inmediato. El estado se ve por la posición y el check, no solo por color.
// `description` es la línea de ayuda; si está deshabilitado, ahí va el motivo.
export default function Switch({ label, description, checked, onChange, ...rest }) {
  const id = useId()
  return (
    <button
      type="button"
      role="switch"
      className="h-switch type-body"
      aria-checked={checked}
      aria-labelledby={`${id}-label`}
      aria-describedby={description ? `${id}-desc` : undefined}
      {...rest}
      onClick={() => onChange(!checked)}
    >
      <span className="h-grow">
        <span id={`${id}-label`}>{label}</span>
        {description && (
          <span id={`${id}-desc`} className="h-switch__desc h-muted type-small">
            {description}
          </span>
        )}
      </span>
      <span className="h-switch__track" aria-hidden="true" />
    </button>
  )
}
