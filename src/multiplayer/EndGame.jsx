import { useId } from 'react'
import { Button } from '../design-system'
import { preventKeyRepeat } from '../game/tapGuard.js'

// Cierra la partida: va al final de sus pantallas, lejos de la barra inferior. No pide confirmación;
// App ofrece "Undo". `hint` dice qué se conserva.
export default function EndGame({ onEnd, hint = 'Player names and settings are kept.' }) {
  const id = useId()
  return (
    <div className="h-stack">
      <Button variant="danger" block aria-describedby={id} onClick={onEnd} onKeyDown={preventKeyRepeat}>
        End game
      </Button>
      <p id={id} className="h-muted type-small">
        {hint}
      </p>
    </div>
  )
}
