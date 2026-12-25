import { useId } from 'react'
import './SegmentedControl.css'

// Una opción entre pocas. Son radios nativos: Tab entra al grupo y las flechas cambian la opción.
// La elegida se distingue por relleno y subrayado. options = [{ value, label }].
// `hint` es una frase de ayuda, debajo.
export default function SegmentedControl({ legend, hint, options, value, onChange }) {
  const name = useId()
  return (
    <fieldset className="h-seg" aria-describedby={hint && `${name}-hint`}>
      <legend className="h-seg__legend h-muted type-caption">{legend}</legend>
      <div className="h-seg__row">
        {options.map((option) => (
          <label key={option.value} className="h-seg__option">
            <input
              type="radio"
              className="h-sr"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className="h-seg__cell type-label">{option.label}</span>
          </label>
        ))}
      </div>
      {hint && (
        <p id={`${name}-hint`} className="h-seg__hint h-muted type-small">
          {hint}
        </p>
      )}
    </fieldset>
  )
}
