import Icon from '../icons/Icon.jsx'
import { BOXES } from './boxes.js'
import './NationCard.css'

// Carta grande de una nación revelada: mismo tamaño que el dorso (es su otra cara).
// Canto en el color del texto y marco interior del color de la caja, como el marco del dorso.
// La caja se reconoce por color, ícono (24 px) y nombre. El nombre va en type-title-l: con el
// ancho del dorso, type-display no entra en nombres largos ("Carthaginians").
// Los atributos de complejidad, agresión y página se suman cuando lleguen los datos.
export default function NationCard({ name, box, revealing = false, headingLevel = 2 }) {
  const boxInfo = BOXES[box]
  const Heading = `h${headingLevel}`
  const classes = ['h-card', 'h-card--lg', `h-box-${box}`, revealing && 'is-revealing'].filter(Boolean).join(' ')

  return (
    <article className={classes}>
      <div className="h-card__body">
        {boxInfo && (
          <div className="h-row">
            <span className="h-boxtag type-caption">
              <Icon name={boxInfo.icon} size={24} />
              {boxInfo.label}
            </span>
          </div>
        )}
        <Heading className="h-card__name type-title-l">{name}</Heading>
      </div>
    </article>
  )
}
