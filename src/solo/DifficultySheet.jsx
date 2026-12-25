import { useState } from 'react'
import { BottomSheet, Button, GameText, OptionList } from '../design-system'
import { DIFFICULTIES } from './difficulty.js'

// Dificultad del Bot, entre `levels`. Trabaja sobre un borrador: marcar una opción no cierra el panel, y cerrarlo sin
// confirmar lo descarta.
export default function DifficultySheet({ title = 'Difficulty', levels = DIFFICULTIES, value, onApply, onClose }) {
  const [draft, setDraft] = useState(value)
  const options = levels.map(({ id, label, text, choice }) => ({
    value: id,
    label,
    text: <GameText>{choice ? `${choice} ${text}` : text}</GameText>,
  }))
  return (
    <BottomSheet
      title={title}
      onClose={onClose}
      footer={
        <Button variant="primary" block onClick={() => onApply(draft)}>
          {draft === value ? 'Done' : 'Apply'}
        </Button>
      }
    >
      <OptionList legend={title} options={options} value={draft} onChange={setDraft} />
    </BottomSheet>
  )
}
