import { useId } from 'react'
import { Button } from '../design-system'
import { preventKeyRepeat } from '../game/tapGuard.js'

// Cierra la partida: va al final de sus pantallas (`label` cambia el texto en la campaña), lejos de la barra inferior. No pide confirmación (salvo la campaña con
// partidas jugadas, ver EndCampaignSheet);
// App ofrece "Undo". `hint` dice qué se conserva.
export default function EndGame({ onEnd, label = 'End game', hint = 'Player names and settings are kept.', ...rest }) {
  const id = useId()
  return (
    <div className="h-stack">
      <Button variant="danger" block aria-describedby={id} onClick={onEnd} onKeyDown={preventKeyRepeat} {...rest}>
        {label}
      </Button>
      <p id={id} className="h-muted type-small">
        {hint}
      </p>
    </div>
  )
}
