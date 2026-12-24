import { useId } from 'react'
import { AGGRESSION, BOXES, Chip, LevelSelector, MAX_COMPLEXITY, Switch } from '../design-system'
import { Deck } from '../game/deck.js'
import { BOX_IDS, OPTIONS, toggleOption } from './filters.js'
import { complexityLabel, tradeRoutesHelp } from './filtersText.js'

const boxCount = (id) => Deck.filter((nation) => nation.box === id).length

const COMPLEXITY_LEVELS = OPTIONS.complexity.map((value) => ({
  value,
  label: complexityLabel(value),
  icon: 'complexity',
  // Empieza con lo que se ve, para el control por voz (WCAG 2.5.3).
  srLabel: value > MAX_COMPLEXITY ? `${complexityLabel(value)}, more than ${MAX_COMPLEXITY}` : undefined,
}))

const AGGRESSION_LEVELS = OPTIONS.aggression.map((value) => ({
  value,
  label: AGGRESSION[value].label,
  icon: `aggression-${AGGRESSION[value].level}`,
}))

// Controles de los filtros, sin contenedor: hoy van en FiltersSheet y después en la pantalla de Setup.
export default function DeckFilters({ value, onChange }) {
  const boxesId = useId()
  const toggle = (group) => (option) => onChange(toggleOption(value, group, option))
  return (
    <>
      <div className="h-stack" role="group" aria-labelledby={boxesId}>
        <h3 id={boxesId} className="h-muted type-caption">
          Boxes
        </h3>
        <div className="h-row h-wrap">
          {BOX_IDS.map((id) => (
            <Chip key={id} box={id} pressed={value.boxes.includes(id)} onChange={() => toggle('boxes')(id)}>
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
      <LevelSelector
        legend="Complexity"
        levels={COMPLEXITY_LEVELS}
        selected={value.complexity}
        onToggle={toggle('complexity')}
        inline
      />
      <LevelSelector
        legend="Aggression"
        levels={AGGRESSION_LEVELS}
        selected={value.aggression}
        onToggle={toggle('aggression')}
      />
    </>
  )
}
