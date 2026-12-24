import { FilterSummary } from '../design-system'
import { progressText } from './checklist.js'

// Entrada al checklist desde la pantalla de la partida: dice cuánto va. Sin `setup` no hay nada que preparar.
export default function ChecklistRow({ setup, checklist, onOpen }) {
  if (!setup) return null
  return (
    <FilterSummary
      dialog={false}
      label="Setup checklist"
      action="Open"
      summary={[progressText(setup, checklist)]}
      onClick={onOpen}
    />
  )
}
