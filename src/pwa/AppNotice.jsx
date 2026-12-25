import { useEffect, useState } from 'react'
import { Banner } from '../design-system'
import InstallSheet from './InstallSheet.jsx'
import { dismissInstall, promptInstall, reloadApp, usePwa } from './pwa.js'

// Aviso de la portada, uno a la vez: hay una versión nueva o, si no, se puede instalar. `onGone` recibe el foco
// cuando el aviso se va con el botón que se tocó. `onStepsChange(abierto)` avisa del panel de iPhone.
export default function AppNotice({ playing, onGone, onStepsChange }) {
  const { offline, install, installed, offer, update } = usePwa()
  const [stepsOpen, setStepsOpen] = useState(false)
  const [updating, setUpdating] = useState(false)
  // Un instante después que la región, también al volver a la portada: si no, muchos lectores no lo anuncian.
  const [said, setSaid] = useState(false)
  useEffect(() => {
    if (!update) return undefined
    const timer = setTimeout(() => setSaid(true), 100)
    return () => clearTimeout(timer)
  }, [update])
  const canInstall = offer && install !== null && !installed && offline !== 'unavailable'

  const showSteps = (open) => {
    setStepsOpen(open)
    onStepsChange(open)
  }

  const openInstall = async () => {
    if (install === 'ios') {
      showSteps(true)
      return
    }
    await promptInstall()
    onGone()
  }

  const applyUpdate = () => {
    setUpdating(true)
    reloadApp()
  }

  return (
    <>
      {/* Siempre en la página: así un lector de pantalla lo anuncia cuando aparece. */}
      <p className="h-sr" role="status">
        {said ? 'New version of Herald ready' : ''}
      </p>
      {update && (
        <Banner icon="redraw" title="New version ready" action={updating ? 'Updating…' : 'Update'} busy={updating} onAction={applyUpdate}>
          Your game and campaign are kept. The deck starts over.
        </Banner>
      )}
      {!update && canInstall && (
        <Banner
          icon="install"
          title="Install Herald"
          action="Install"
          onAction={openInstall}
          closeLabel="Dismiss install notice"
          onClose={() => {
            dismissInstall()
            onGone()
          }}
        >
          It works offline.
        </Banner>
      )}
      {stepsOpen && <InstallSheet playing={playing} onClose={() => showSteps(false)} />}
    </>
  )
}
