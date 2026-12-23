import { useState } from 'react'
import { BottomSheet, Button } from '../design-system'
import DeckFilters from './DeckFilters.jsx'
import { matchingNations, sameFilters, sameNations } from './filters.js'

function applyLabel(current, draft) {
  if (sameFilters(current, draft)) return 'Done'
  return sameNations(current, draft) ? 'Apply' : 'Apply and reshuffle'
}

// Panel de filtros. Trabaja sobre un borrador: nada cambia hasta aplicar, y cerrarlo lo descarta.
export default function FiltersSheet({ filters, onApply, onClose }) {
  const [draft, setDraft] = useState(filters)
  const count = matchingNations(draft).length

  return (
    <BottomSheet
      title="Filters"
      onClose={onClose}
      footer={
        <>
          <p className="type-body-strong" role="status">
            {count > 0 ? `${count} nations match` : 'Pick at least one box'}
          </p>
          <Button variant="primary" block disabled={count === 0} onClick={() => onApply(draft)}>
            {applyLabel(filters, draft)}
          </Button>
        </>
      }
    >
      <DeckFilters value={draft} onChange={setDraft} />
    </BottomSheet>
  )
}
