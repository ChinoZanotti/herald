import { useEffect, useState } from 'react'
import { BottomSheet, Button, DrawList } from '../design-system'
import { createTapGuard, preventKeyRepeat } from '../game/tapGuard.js'

// Cuánto se queda la marca en cada fila, en ms: arranca rápido y frena. El primero incluye lo que
// tarda en subir el panel. Van acá y no en los tokens porque son una secuencia, no una duración.
const STEPS = [290, 90, 90, 90, 100, 120, 140, 170, 210, 260, 340]
// La región viva tiene que existir vacía un instante antes que el texto para que se anuncie.
const ANNOUNCE_DELAY = 100

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

// Ventana de espera ya empezada: el segundo toque sobre el botón que abrió el panel cae en este.
function startedTapGuard() {
  const allow = createTapGuard()
  allow()
  return allow
}

// Muestra el sorteo del jugador inicial. El resultado (`winner`) ya está decidido y guardado: la
// animación solo lo revela, así que se puede saltar o cerrar en cualquier momento. `onClose` recibe
// si llegó a anunciarse.
export default function FirstPlayerSheet({ names, winner, onClose }) {
  const [step, setStep] = useState(() => (reducedMotion() ? STEPS.length : 0))
  const [announced, setAnnounced] = useState(false)
  const [allowTap] = useState(startedTapGuard)
  const done = step === STEPS.length

  useEffect(() => {
    if (done) {
      const timer = setTimeout(() => setAnnounced(true), ANNOUNCE_DELAY)
      return () => clearTimeout(timer)
    }
    const timer = setTimeout(() => {
      // Al terminar, "Skip" pasa a "Done": un toque para saltar que llega tarde no cierra el panel.
      if (step + 1 === STEPS.length) allowTap()
      setStep(step + 1)
    }, STEPS[step])
    return () => clearTimeout(timer)
  }, [step, done, allowTap])

  const close = () => onClose(announced)

  const primaryAction = () => {
    if (!allowTap()) return
    if (done) close()
    else setStep(STEPS.length)
  }

  // Cuenta hacia atrás desde el elegido, para que el último paso caiga en él.
  const left = STEPS.length - step
  const current = (((winner - left) % names.length) + names.length) % names.length

  return (
    <BottomSheet
      title="First player"
      onClose={close}
      footer={
        // El mismo botón en los dos estados: el foco no se pierde.
        <Button variant={done ? 'primary' : 'secondary'} block onClick={primaryAction} onKeyDown={preventKeyRepeat}>
          {done ? 'Done' : 'Skip'}
        </Button>
      }
    >
      <DrawList names={names} current={current} done={done} doneLabel="Goes first" />
      <div>
        {!announced && (
          <div aria-hidden="true">
            <p className="type-title">{done ? `${names[winner]} goes first` : 'Picking…'}</p>
            <p className="h-muted">{done ? 'Picked at random' : 'At random'}</p>
          </div>
        )}
        <div role="status">
          {announced && (
            <>
              <p className="type-title">{names[winner]} goes first</p>
              <p className="h-muted">Picked at random</p>
            </>
          )}
        </div>
      </div>
    </BottomSheet>
  )
}
