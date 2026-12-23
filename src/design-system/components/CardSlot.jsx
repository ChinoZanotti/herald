import './CardSlot.css'

// Hueco de la carta en la pantalla de sorteo: ocupa el alto libre de la pantalla y la carta crece
// hasta llenarlo, siempre en 5:7. Tiene una altura mínima (la del dorso) para pantallas bajas.
export default function CardSlot({ children }) {
  return <div className="h-cardslot">{children}</div>
}
