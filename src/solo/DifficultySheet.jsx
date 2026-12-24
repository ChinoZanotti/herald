import { useState } from 'react'
import { BottomSheet, Button, OptionList } from '../design-system'
import { DIFFICULTIES } from './difficulty.js'

const OPTIONS = DIFFICULTIES.map(({ id, label, text }) => ({ value: id, label, text }))

// Dificultad del Bot. Trabaja sobre un borrador: marcar una opción no cierra el panel, y cerrarlo sin
// confirmar lo descarta.
export default function DifficultySheet({ value, onApply, onClose }) {
  const [draft, setDraft] = useState(value)
  return (
    <BottomSheet
      title="Difficulty"
      onClose={onClose}
      footer={
        <Button variant="primary" block onClick={() => onApply(draft)}>
          {draft === value ? 'Done' : 'Apply'}
        </Button>
      }
    >
      <OptionList legend="Difficulty" options={OPTIONS} value={draft} onChange={setDraft} />
    </BottomSheet>
  )
}
