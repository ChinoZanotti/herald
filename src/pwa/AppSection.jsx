import { useRef } from 'react'
import { Button } from '../design-system'
import { promptInstall, usePwa } from './pwa.js'

const TEXT = {
  install: 'Install Herald to open it full screen, even with no connection.',
  installed: 'Installed. Herald works with no connection.',
  ready:
    'Herald works offline in this browser. To install it, look for “Install” or “Add to Home screen” in the browser menu.',
  saving: 'Herald is still being saved to work offline. Keep it open for a moment.',
}

// "App" en Settings: instalar Herald y saber si ya funciona sin conexión. `onSteps` abre los pasos de iPhone.
export default function AppSection({ onSteps }) {
  const { offline, install, installed } = usePwa()
  const text = useRef(null)
  if (offline === 'unavailable') return null
  const canInstall = install !== null && !installed
  const status = installed && offline === 'ready' ? 'installed' : offline
  // El botón se va con el foco puesto: lo recibe el texto, que dice cómo quedó.
  const openPrompt = async () => {
    await promptInstall()
    text.current?.focus()
  }

  return (
    <section className="h-stack">
      <h2 className="h-muted type-caption">App</h2>
      <p ref={text} tabIndex={-1}>
        {TEXT[canInstall ? 'install' : status]}
      </p>
      {canInstall && (
        <Button block onClick={install === 'ios' ? onSteps : openPrompt}>
          Install Herald
        </Button>
      )}
    </section>
  )
}
