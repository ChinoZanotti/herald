import './CardSlot.css'

// Hueco de la carta en la pantalla de sorteo: ocupa el alto libre de la pantalla y la carta crece
// hasta llenarlo, siempre en 5:7. Tiene una altura mínima (la del dorso) para pantallas bajas.
// `leaving` es la carta que estaba a la vista: gira y del otro lado aparece `children`, como las dos
// caras de una sola carta. Un `flipKey` nuevo repite el giro (`children` tiene que llevar esa misma
// `key`). Sin `leaving`, la carta aparece sin girar.
export default function CardSlot({ leaving = null, flipKey, children }) {
  return (
    <div className={`h-cardslot${leaving ? ' h-cardslot--flip' : ''}`}>
      {children}
      {/* Solo se ve durante el giro. inert: su botón de "Special setup" no se puede tocar ni enfocar. */}
      {leaving && (
        <div key={`leaving-${flipKey}`} className="h-cardslot__leaving" aria-hidden="true" inert>
          {leaving}
        </div>
      )}
    </div>
  )
}
