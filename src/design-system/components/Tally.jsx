import './Tally.css'

// Marcador: cuánto se lleva de cada cosa y cuánto hace falta. `items`: [{ label, value, total }].
// No se anuncia solo: la pantalla decide cuándo.
export default function Tally({ items }) {
  return (
    <div className="h-tally">
      {items.map(({ label, value, total }) => (
        <p key={label} className="h-tally__item">
          <span className="h-tally__label h-muted type-caption">{`${label} `}</span>
          <span className="type-counter">{value}</span>
          <span className="h-muted type-small"> of {total}</span>
        </p>
      ))}
    </div>
  )
}
