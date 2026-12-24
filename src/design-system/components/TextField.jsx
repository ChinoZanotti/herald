import { useId } from 'react'
import Icon from '../icons/Icon.jsx'
import './TextField.css'

// Campo de texto de una línea. El label queda siempre a la vista; el placeholder no lo reemplaza.
// `error`: texto debajo del campo, que también lo marca como inválido. `onChange` recibe el texto.
// `aria-describedby`: el id de una ayuda que está fuera del campo.
export default function TextField({ label, value, onChange, error, 'aria-describedby': hintId, ...rest }) {
  const id = useId()
  const errorId = useId()
  return (
    <div className="h-field">
      <label className="h-muted type-caption" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        className="h-field__input type-body"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={[error && errorId, hintId].filter(Boolean).join(' ') || undefined}
        {...rest}
      />
      {error && (
        <p id={errorId} className="h-field__error type-small">
          <Icon name="warning" size={16} />
          {error}
        </p>
      )}
    </div>
  )
}
