import { useId } from 'react'
import Icon from '../icons/Icon.jsx'
import './OptionList.css'

// Una opción entre varias que necesitan explicación. Son radios nativos: Tab entra al grupo y las flechas
// cambian la opción. La elegida se distingue por el borde y un check. Para pocas opciones cortas, usar
// SegmentedControl. `legend` solo la lee un lector de pantalla. options = [{ value, label, text }].
export default function OptionList({ legend, options, value, onChange }) {
  const name = useId()
  return (
    <fieldset className="h-options">
      <legend className="h-sr">{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="h-option">
          <input
            type="radio"
            className="h-sr"
            name={name}
            aria-labelledby={`${name}-${option.value}`}
            aria-describedby={`${name}-${option.value}-text`}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span className="h-option__cell">
            <span className="h-grow">
              <span id={`${name}-${option.value}`} className="h-option__text type-body-strong">
                {option.label}
              </span>
              <span id={`${name}-${option.value}-text`} className="h-option__text h-muted type-small">
                {option.text}
              </span>
            </span>
            <span className="h-option__check">
              <Icon name="check" />
            </span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
