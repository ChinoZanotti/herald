import { useRef, useState } from 'react'
import { BottomSheet, Button } from '../design-system'
import DeckFilters from './DeckFilters.jsx'
import { matchingNations, resetLevels, sameFilters, sameNations } from './filters.js'
import { matchText } from './filtersText.js'

function applyLabel(current, draft, reshuffles) {
  if (sameFilters(current, draft)) return 'Done'
  return !reshuffles || sameNations(current, draft) ? 'Apply' : 'Apply and reshuffle'
}

// Panel de filtros. Trabaja sobre un borrador: nada cambia hasta aplicar, y cerrarlo lo descarta.
// `reshuffles`: si aplicar rebaraja un mazo en juego, para decirlo en el botón.
export default function FiltersSheet({ filters, onApply, onClose, reshuffles = true }) {
  const [draft, setDraft] = useState(filters)
  const result = useRef(null)
  const noMatches = matchingNations(draft).length === 0

  // El botón desaparece al usarlo: el foco pasa al resultado para no perderse.
  const reset = () => {
    setDraft(resetLevels(draft))
    result.current.focus()
  }

  return (
    <BottomSheet
      title="Filters"
      onClose={onClose}
      footer={
        <>
          <p ref={result} className="type-body-strong" role="status" tabIndex={-1}>
            {matchText(draft)}
          </p>
          {/* Sin naciones, "Reset levels" ocupa el lugar de aplicar: el pie no cambia de alto y los
              niveles no se corren bajo el dedo. Con alguna caja elegida siempre da resultados. */}
          {noMatches && draft.boxes.length > 0 ? (
            <Button key="reset" variant="secondary" block onClick={reset}>
              Reset levels
            </Button>
          ) : (
            <Button key="apply" variant="primary" block disabled={noMatches} onClick={() => onApply(draft)}>
              {applyLabel(filters, draft, reshuffles)}
            </Button>
          )}
        </>
      }
    >
      <DeckFilters value={draft} onChange={setDraft} />
    </BottomSheet>
  )
}
