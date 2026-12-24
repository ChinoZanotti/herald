import Progress from './Progress.jsx'
import './TurnCounter.css'

// Turno actual de una partida con un máximo de turnos: el número en grande y cuántos quedan después.
// No se anuncia solo: la pantalla decide cuándo.
export default function TurnCounter({ turn, total }) {
  const after = total - turn
  return (
    <div className="h-turn">
      <p className="h-turn__value">
        <span className="h-turn__label h-muted type-caption">Turn </span>
        <span className="type-counter">{turn}</span>
        <span className="h-muted type-small"> of {total}</span>
      </p>
      <Progress left={turn} total={total} decorative text={after === 0 ? 'Last turn' : `${after} more after this`} />
    </div>
  )
}
