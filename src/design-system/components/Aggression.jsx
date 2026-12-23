import Icon from '../icons/Icon.jsx'
import { AGGRESSION } from './aggression.js'
import './Aggression.css'

// Agresión de una nación: 1 a 4 picos más el nombre del nivel (nunca solo color). `large` es para la carta grande.
export default function Aggression({ value, large = false }) {
  const info = AGGRESSION[value]
  if (!info) return null
  return (
    <span className={`h-agg h-agg-${info.level} ${large ? 'type-title' : 'type-caption'}`}>
      <Icon name={`aggression-${info.level}`} size={large ? 24 : 16} />
      {info.label}
    </span>
  )
}
