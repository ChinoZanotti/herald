import { useId } from 'react'
import { BOXES, Chip, Switch } from '../design-system'
import { Deck } from '../game/deck.js'
import { BOX_IDS, toggleBox } from './filters.js'
import { tradeRoutesHelp } from './filtersText.js'

const boxCount = (id) => Deck.filter((nation) => nation.box === id).length

// Controles de los filtros, sin contenedor: hoy van en FiltersSheet y después en la pantalla de Setup.
export default function DeckFilters({ value, onChange }) {
  const boxesId = useId()
  return (
    <>
      <div className="h-stack" role="group" aria-labelledby={boxesId}>
        <h3 id={boxesId} className="h-muted type-caption">
          Boxes
        </h3>
        <div className="h-row h-wrap">
          {BOX_IDS.map((id) => (
            <Chip key={id} box={id} pressed={value.boxes.includes(id)} onChange={() => onChange(toggleBox(value, id))}>
              {`${BOXES[id].label} (${boxCount(id)})`}
            </Chip>
          ))}
        </div>
      </div>
      <Switch
        label="Trade Routes"
        description={tradeRoutesHelp(value)}
        checked={value.tradeRoutes}
        onChange={(tradeRoutes) => onChange({ ...value, tradeRoutes })}
      />
    </>
  )
}
