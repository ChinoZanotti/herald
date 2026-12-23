import Icon from '../icons/Icon.jsx'
import { AGGRESSION } from './aggression.js'
import './Aggression.css'

// Agresión de una nación: 1 a 4 picos más el nombre del nivel (nunca solo color).
export default function Aggression({ value }) {
  const info = AGGRESSION[value]
  if (!info) return null
  return (
    <span className={`h-agg h-agg-${info.level} type-caption`}>
      <Icon name={`aggression-${info.level}`} size={16} />
      {info.label}
    </span>
  )
}
