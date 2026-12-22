import './CardSlot.css'

// Hueco de la carta en la pantalla de sorteo: reserva una altura mínima (la del dorso) para que
// lo que viene debajo no salte al revelar. Es altura mínima: con texto grande la carta crece.
export default function CardSlot({ children }) {
  return <div className="h-cardslot">{children}</div>
}
