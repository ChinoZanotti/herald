import Icon from '../icons/Icon.jsx'
import Aggression from './Aggression.jsx'
import Badge from './Badge.jsx'
import { BOXES } from './boxes.js'
import Complexity from './Complexity.jsx'
import './boxes.css'
import './NationCard.css'

// Carta grande de una nación revelada: mismo tamaño que el dorso (es su otra cara).
// Canto en el color del texto y marco interior del color de la caja, como el marco del dorso.
// Arriba la caja y el nombre, al medio los atributos con su etiqueta y abajo el aviso especial.
// El nombre va en type-title-l: con el ancho del dorso, type-display no entra en nombres largos.
// `exhaustTokens` y `usualExhaustTokens` son los de esta partida (con Trade Routes hay uno más).
// No muestra la página del reglamento: cambia según la caja, el idioma y la edición.
export default function NationCard({
  name,
  box,
  complexity,
  aggression,
  tradeRoutes = false,
  exhaustTokens,
  usualExhaustTokens = 5,
  revealing = false,
  headingLevel = 2,
}) {
  const boxInfo = BOXES[box]
  const Heading = `h${headingLevel}`
  const classes = ['h-card', 'h-card--lg', `h-box-${box}`, revealing && 'is-revealing'].filter(Boolean).join(' ')

  return (
    <article className={classes}>
      <div className="h-card__body">
        <div className="h-card__head">
          {boxInfo && (
            <span className="h-boxtag type-caption">
              <Icon name={boxInfo.icon} size={24} />
              <span className="h-sr">Box: </span>
              {boxInfo.label}
            </span>
          )}
          <Heading className="h-card__name type-title-l">{name}</Heading>
        </div>
        <dl className="h-card__stats">
          <div>
            <dt className="h-muted type-caption">Complexity</dt>
            <dd>
              <Complexity value={complexity} />
            </dd>
          </div>
          <div>
            <dt className="h-muted type-caption">Aggression</dt>
            <dd>
              <Aggression value={aggression} />
            </dd>
          </div>
        </dl>
        {/* Siempre presente: reserva el lugar para que el resto no se mueva entre cartas.
            Ninguna nación combina los dos avisos. */}
        <div className="h-card__notice">
          {tradeRoutes && (
            <Badge variant="info" icon="trade-routes" srText="Can only be played with Trade Routes">
              Needs Trade Routes
            </Badge>
          )}
          {exhaustTokens && (
            <Badge
              variant="warning"
              // El ícono es un "3": con otra cantidad contradiría al texto.
              icon={exhaustTokens === 3 ? 'exhaust-3' : undefined}
              srText={`Uses ${exhaustTokens} Exhaust tokens instead of ${usualExhaustTokens}`}
            >
              {exhaustTokens} Exhaust tokens, not {usualExhaustTokens}
            </Badge>
          )}
        </div>
      </div>
    </article>
  )
}
