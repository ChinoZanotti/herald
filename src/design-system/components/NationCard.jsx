import Icon from '../icons/Icon.jsx'
import Aggression from './Aggression.jsx'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import { BOXES } from './boxes.js'
import Complexity from './Complexity.jsx'
import { useRoomy } from './useRoomy.js'
import './boxes.css'
import './NationCard.css'

// Carta grande de una nación revelada: mismo tamaño que el dorso (es su otra cara).
// Canto en el color del texto y marco interior del color de la caja, como el marco del dorso.
// Arriba la caja y el nombre, al medio los atributos con su etiqueta y abajo los avisos: las etiquetas informan y no se
// tocan; el botón "Special setup" aparece solo si se pasa `onSetup`.
// La tipografía tiene dos tamaños según el ancho de la carta (useRoomy): en la chica el nombre va
// en type-title-l porque type-display no entra en nombres largos.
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
  onSetup,
  headingLevel = 2,
}) {
  const [ref, roomy] = useRoomy()
  const label = `h-muted ${roomy ? 'type-body' : 'type-caption'}`
  const boxInfo = BOXES[box]
  const Heading = `h${headingLevel}`
  const classes = ['h-card', 'h-card--lg', roomy && 'h-card--roomy', `h-box-${box}`].filter(Boolean).join(' ')

  return (
    <article ref={ref} className={classes}>
      <div className="h-card__body">
        <div className="h-card__head">
          {boxInfo && (
            <span className={`h-boxtag ${roomy ? 'type-body-strong' : 'type-caption'}`}>
              <Icon name={boxInfo.icon} size={roomy ? 32 : 24} />
              <span className="h-sr">Box: </span>
              {boxInfo.label}
            </span>
          )}
          <Heading className={`h-card__name ${roomy ? 'type-display' : 'type-title-l'}`}>{name}</Heading>
        </div>
        <dl className="h-card__stats">
          <div>
            <dt className={label}>Complexity</dt>
            <dd>
              <Complexity value={complexity} large={roomy} />
            </dd>
          </div>
          <div>
            <dt className={label}>Aggression</dt>
            <dd>
              <Aggression value={aggression} large={roomy} />
            </dd>
          </div>
        </dl>
        {/* Siempre presente: reserva el lugar para que el resto no se mueva entre cartas.
            Ninguna nación combina las dos etiquetas. */}
        <div className="h-card__notice">
          {tradeRoutes && (
            <Badge variant="info" large={roomy} icon="trade-routes" srText="Can only be played with Trade Routes">
              Needs Trade Routes
            </Badge>
          )}
          {exhaustTokens && (
            <Badge
              variant="warning"
              large={roomy}
              // El ícono es un "3": con otra cantidad contradiría al texto.
              icon={exhaustTokens === 3 ? 'exhaust-3' : undefined}
              srText={`Uses ${exhaustTokens} Exhaust tokens instead of ${usualExhaustTokens}`}
            >
              {exhaustTokens} Exhaust tokens, not {usualExhaustTokens}
            </Badge>
          )}
          {onSetup && (
            <Button icon="setup" label={`Special setup for ${name}`} aria-haspopup="dialog" onClick={onSetup}>
              Special setup
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
