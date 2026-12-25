import { BottomSheet, Button, GameText, List } from '../design-system'
import { preventKeyRepeat } from '../game/tapGuard.js'
import { importItems } from './importItems.js'
import './ImportSheet.css'

// Qué trae el archivo y qué reemplaza acá, antes de cambiar nada.
export default function ImportSheet({ name, data, current, onImport, onClose }) {
  const items = importItems(data, current).map(({ title, text, replaces, gameTerms }) => {
    const shown = gameTerms ? <GameText>{text}</GameText> : text
    return {
      title,
      text: replaces ? (
        <>
          <span className="h-import__text">{shown}</span> <strong>{replaces}</strong>
        </>
      ) : (
        shown
      ),
    }
  })
  return (
    <BottomSheet
      title="Import this file?"
      onClose={onClose}
      footer={
        <>
          <Button block onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" block onClick={() => onImport(data)} onKeyDown={preventKeyRepeat}>
            Import
          </Button>
        </>
      }
    >
      <p className="h-import__name h-muted">{name}</p>
      <List items={items} />
    </BottomSheet>
  )
}
