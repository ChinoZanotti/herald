import Icon from '../icons/Icon.jsx'
import Aggression from './Aggression.jsx'
import { BOXES } from './boxes.js'
import Complexity from './Complexity.jsx'
import NationNotices from './NationNotices.jsx'
import './boxes.css'
import './NationCard.css'
import './NationRow.css'

// Carta de nación en fila, para listas de resultados. La franja lateral lleva el patrón de la caja,
// que además se reconoce por ícono y nombre. Los mismos datos que NationCard, sin botones.
// Sin `complexity` no la muestra: describe jugar esa nación, no enfrentar a su Bot.
// `reveal`: aparece girando, cuando se vuelve a sortear (cambiar su `key` repite el giro).
export default function NationRow({
  name,
  box,
  complexity,
  aggression,
  tradeRoutes = false,
  exhaustTokens,
  usualExhaustTokens,
  reveal = false,
  headingLevel = 3,
}) {
  const Heading = `h${headingLevel}`
  return (
    <article className={`h-card h-card--row h-box-${box}${reveal ? ' h-card--reveal' : ''}`}>
      <div className="h-card__strip" />
      <div className="h-card__body">
        <span className="h-boxtag type-caption">
          <Icon name={BOXES[box].icon} size={16} />
          <span className="h-sr">Box: </span>
          {BOXES[box].label}
        </span>
        <Heading className="h-card__name type-title">{name}</Heading>
        <div className="h-card__facts">
          {complexity !== undefined && <Complexity value={complexity} />}
          <Aggression value={aggression} />
        </div>
        {(tradeRoutes || exhaustTokens) && (
          <div className="h-card__facts">
            <NationNotices
              tradeRoutes={tradeRoutes}
              exhaustTokens={exhaustTokens}
              usualExhaustTokens={usualExhaustTokens}
            />
          </div>
        )}
      </div>
    </article>
  )
}
