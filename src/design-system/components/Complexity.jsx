import Icon from '../icons/Icon.jsx'
import { MAX_COMPLEXITY as MAX, complexityText } from './complexityText.js'
import './Complexity.css'

// Complejidad de una nación: hexágonos más el número, que va siempre visible para que la escala
// no se lea como una reseña. Un 6 significa "más allá de 5" y se muestra como "5+", nunca "6/5".
// `large` es para la carta grande.
export default function Complexity({ value, large = false }) {
  const beyond = value > MAX
  const pips = Array.from({ length: Math.max(MAX, value) }, (_, i) => i + 1)
  const pipClass = (pip) => {
    if (pip > value) return 'is-off'
    return pip > MAX ? 'is-beyond' : ''
  }
  return (
    <span className={`h-cx ${large ? 'type-title' : 'type-caption'}`}>
      {pips.map((pip) => (
        <Icon key={pip} name="complexity" size={large ? 24 : 14} className={pipClass(pip)} />
      ))}
      <span className="h-cx__value" aria-hidden="true">
        {beyond ? `${MAX}+` : `${value}/${MAX}`}
      </span>
      <span className="h-sr">{complexityText(value)}</span>
    </span>
  )
}
