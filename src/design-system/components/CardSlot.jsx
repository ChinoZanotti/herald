import './CardSlot.css'
import './NationCard.css'

// Hueco de la carta en la pantalla de sorteo: ocupa el alto libre de la pantalla y la carta crece
// hasta llenarlo, siempre en 5:7. Tiene una altura mínima (la del dorso) para pantallas bajas.
// `flipKey` revela la carta con un giro de dos caras: sale el dorso y entra la carta. Un valor
// nuevo repite el giro (la carta de adentro tiene que llevar esa misma `key`); sin valor, no gira.
export default function CardSlot({ flipKey, children }) {
  const flips = flipKey !== undefined && flipKey !== null
  return (
    <div className="h-cardslot">
      {/* Solo se ve durante el giro. */}
      {flips && <div key={`flip-${flipKey}`} className="h-card h-card--back h-cardslot__flip" aria-hidden="true" />}
      {children}
    </div>
  )
}
