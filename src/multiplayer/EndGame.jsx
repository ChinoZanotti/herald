import { useId } from 'react'
import { Button } from '../design-system'
import { preventKeyRepeat } from '../game/tapGuard.js'

// Cierra la partida: va al final de sus pantallas, lejos de la barra inferior. No pide confirmación;
// App ofrece "Undo".
export default function EndGame({ onEnd }) {
  const hint = useId()
  return (
    <div className="h-stack">
      <Button variant="danger" block aria-describedby={hint} onClick={onEnd} onKeyDown={preventKeyRepeat}>
        End game
      </Button>
      <p id={hint} className="h-muted type-small">
        Player names and settings are kept.
      </p>
    </div>
  )
}
