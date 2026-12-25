import { useId, useState } from 'react'
import { BottomSheet, Button } from '../design-system'
import AppSection from '../pwa/AppSection.jsx'
import InstallSheet from '../pwa/InstallSheet.jsx'

// Aviso de app no oficial, instalar la app y datos guardados. Cuando exista la pantalla About, la reemplaza.
// saved = { any, playing, clear }: si hay algo guardado, si hay una partida o una campaña, y cómo borrarlo.
export default function AboutSheet({ saved, onClose }) {
  const hint = useId()
  const [stepsOpen, setStepsOpen] = useState(false)
  if (stepsOpen) return <InstallSheet playing={saved.playing} onClose={onClose} />
  return (
    <BottomSheet title="About" onClose={onClose}>
      <p>
        Herald is an unofficial fan-made tool. Not affiliated with or endorsed by the publisher or designers of
        Imperium.
      </p>
      <AppSection onSteps={() => setStepsOpen(true)} />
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
