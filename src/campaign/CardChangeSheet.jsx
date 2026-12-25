import { useId, useRef, useState } from 'react'
import { BottomSheet, Button, GameText, SegmentedControl, TextField } from '../design-system'
import { startedTapGuard } from '../game/tapGuard.js'
import { MAX_CARD_LENGTH } from './campaign.js'

const TYPES = [
  { value: 'add', label: 'Add a card' },
  { value: 'remove', label: 'Remove a card' },
]
const HINTS = {
  add: 'A Commons card you gained this game, now in your hand, deck, discard pile or History. Not Fame.',
  remove: 'A card from your starting deck. Not a Nation, Accession, Development or Power card.',
}

// Carta que se suma o se quita del mazo inicial por ganar una partida. Se escribe a mano: la app no conoce
// las cartas. Cerrarlo sin guardar la deja pendiente. `change`: lo anotado antes, para corregirlo.
// `note`: algo más que hay que hacer por esa victoria.
export default function CardChangeSheet({ game, note, change, onSave, onClose }) {
  const [type, setType] = useState(change?.type ?? 'add')
  const [card, setCard] = useState(change?.card ?? '')
  const [tried, setTried] = useState(false)
  const field = useRef(null)
  const hintId = useId()
  // Un doble toque en "I won" puede caer en "Save": la espera empieza al abrirse.
  const [allowTap] = useState(startedTapGuard)
  const name = card.trim()

  const save = () => {
    if (!allowTap()) return
    if (name === '') {
      setTried(true)
      field.current.focus()
      return
    }
    onSave({ type, card: name })
  }

  return (
    <BottomSheet
      title={`Game ${game} won`}
      onClose={onClose}
      footer={
        <Button variant="primary" block onClick={save}>
          Save
        </Button>
      }
    >
      <p>Change your starting deck for the rest of the campaign.</p>
      {note && <p><GameText>{note}</GameText></p>}
      <SegmentedControl legend="Your change" options={TYPES} value={type} onChange={setType} />
      <p id={hintId} className="h-muted type-small" role="status">
        <GameText>{HINTS[type]}</GameText>
      </p>
      <TextField
        ref={field}
        aria-describedby={hintId}
        label="Card name"
        value={card}
        maxLength={MAX_CARD_LENGTH}
        autoComplete="off"
        autoCapitalize="words"
        autoCorrect="off"
        enterKeyHint="done"
        spellCheck={false}
        error={tried && name === '' ? 'Write the card name.' : undefined}
        onChange={(next) => setCard(next.slice(0, MAX_CARD_LENGTH))}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
          e.preventDefault()
          save()
        }}
      />
    </BottomSheet>
  )
}
