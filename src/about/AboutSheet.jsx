import { useId } from 'react'
import { BottomSheet, Button } from '../design-system'

// Aviso de app no oficial y datos guardados. Cuando exista la pantalla About, la reemplaza.
// saved = { any, clear }: si hay algo guardado y cómo borrarlo.
export default function AboutSheet({ saved, onClose }) {
  const hint = useId()
  return (
    <BottomSheet title="About" onClose={onClose}>
      <p>
        Herald is an unofficial fan-made tool. Not affiliated with or endorsed by the publisher or designers of
        Imperium.
      </p>
      <div className="h-stack">
        <h3 className="h-muted type-caption">Saved data</h3>
        <p id={hint}>
          {saved.any
            ? 'Your filters, player names, current game and campaign are saved only in this browser. Clearing them also resets the filters, which may reshuffle the deck.'
            : 'Nothing saved yet. Your filters, player names, current game and campaign will be saved only in this browser.'}
        </p>
        <Button
          variant="danger"
          block
          disabled={!saved.any}
          aria-describedby={hint}
          onClick={() => {
            onClose()
            saved.clear()
          }}
        >
          Clear data
        </Button>
      </div>
    </BottomSheet>
  )
}
