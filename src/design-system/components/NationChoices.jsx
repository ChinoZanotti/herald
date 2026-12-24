import { useId } from 'react'
import Icon from '../icons/Icon.jsx'
import Aggression from './Aggression.jsx'
import Badge from './Badge.jsx'
import { BOXES } from './boxes.js'
import Complexity from './Complexity.jsx'
import NationNotices from './NationNotices.jsx'
import './boxes.css'
import './NationCard.css'
import './NationChoices.css'

// Elegir una nación entre pocas: cartas medianas que son radios nativos. La elegida se marca con
// canto de acento y un check. nations = [{ id, name, box, complexity, aggression, tradeRoutes,
// exhaustTokens, usualExhaustTokens, specialSetup }]; `value` es el id elegido o null.
export default function NationChoices({ legend, nations, value, onChange }) {
  const name = useId()
  return (
    <fieldset className="h-choices">
      <legend className="h-sr">{legend}</legend>
      {nations.map((nation) => (
        <label key={nation.id} className="h-choice">
          <input
            type="radio"
            className="h-sr"
            name={name}
            checked={nation.id === value}
            onChange={() => onChange(nation.id)}
          />
          <span className={`h-card h-card--md h-box-${nation.box}`}>
            <span className="h-card__body">
              <span className="h-boxtag type-caption">
                <Icon name={BOXES[nation.box].icon} size={16} />
                <span className="h-sr">Box: </span>
                {BOXES[nation.box].label}
              </span>
              <span className="h-card__name type-title">{nation.name}</span>
              <span className="h-choice__facts">
                <Complexity value={nation.complexity} />
                <Aggression value={nation.aggression} />
              </span>
              {(nation.tradeRoutes || nation.exhaustTokens || nation.specialSetup) && (
                <span className="h-choice__facts">
                  <NationNotices
                    tradeRoutes={nation.tradeRoutes}
                    exhaustTokens={nation.exhaustTokens}
                    usualExhaustTokens={nation.usualExhaustTokens}
                  />
                  {nation.specialSetup && (
                    <Badge variant="warning" icon="setup">
                      Special setup
                    </Badge>
                  )}
                </span>
              )}
            </span>
            <span className="h-choice__check">
              <Icon name="check" />
            </span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
