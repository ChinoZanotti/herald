import { useId, useRef } from 'react'
import Button from './Button.jsx'
import './Stepper.css'

// Número entre `min` y `max` con botones para restar y sumar. En los límites el botón se
// deshabilita y el foco pasa al otro, para no perderse. `unit` completa el número al anunciarlo.
export default function Stepper({ label, unit, value, min, max, onChange, removeLabel, addLabel }) {
  const id = useId()
  const remove = useRef(null)
  const add = useRef(null)

  const change = (next, other) => {
    onChange(next)
    if (next === min || next === max) other.current.focus()
  }

  return (
    <div className="h-stepper" role="group" aria-labelledby={id}>
      <span id={id} className="h-grow type-body-strong">
        {label}
      </span>
      <Button
        ref={remove}
        icon="minus"
        label={removeLabel}
        disabled={value <= min}
        onClick={() => change(value - 1, add)}
      />
      <output className="h-stepper__value type-title-l">
        {value}
        <span className="h-sr"> {unit}</span>
      </output>
      <Button ref={add} icon="plus" label={addLabel} disabled={value >= max} onClick={() => change(value + 1, remove)} />
    </div>
  )
}
