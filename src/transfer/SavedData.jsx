import { useCallback, useId, useRef, useState } from 'react'
import { Button, ToastRegion } from '../design-system'
import { TAP_COOLDOWN_MS, preventKeyRepeat } from '../game/tapGuard.js'
import { makeToast } from '../toast.js'
import ImportErrorSheet from './ImportErrorSheet.jsx'
import ImportSheet from './ImportSheet.jsx'
import { saveFile } from './saveFile.js'
import { MAX_FILE_BYTES, canExport, exportName, exportText, readExport } from './transfer.js'

// Cada archivo abre un panel nuevo, que se vuelve a anunciar.
let lastPick = 0

async function readFile(file) {
  if (file.size > MAX_FILE_BYTES) return { error: 'bad' }
  try {
    return readExport(await file.text())
  } catch {
    // Se borró o se movió, o no hay permiso.
    return { error: 'bad' }
  }
}

// "Saved data" en Settings: llevar lo guardado a otro dispositivo, traerlo o borrarlo.
//   any:      si hay algo guardado, aunque la app no lo pueda leer
//   current:  { filters, config, game, campaign, drawing }; `drawing`, si el mazo de la portada está empezado
//   onImport: recibe lo que trae un archivo ya validado
export default function SavedData({ any, current, clear, onImport }) {
  const id = useId()
  const input = useRef(null)
  const exporting = useRef(false)
  const exportable = canExport(current)
  const [picked, setPicked] = useState(null) // { id, name, data } o { id, error }
  const [toast, setToast] = useState(null)
  const dismissToast = useCallback(() => setToast(null), [])
  const close = useCallback(() => setPicked(null), [])
  const choose = () => input.current.click()

  const exportData = async () => {
    // Un segundo toque bajaría otro archivo, o uno por detrás del panel de compartir.
    if (exporting.current) return
    exporting.current = true
    const result = await saveFile(exportName(), exportText(current))
    // El panel de compartir ya dice cómo salió.
    if (result === 'downloaded') setToast(makeToast({ icon: 'check', message: 'File downloaded' }))
    setTimeout(() => {
      exporting.current = false
    }, TAP_COOLDOWN_MS)
  }

  const onPick = async ({ target }) => {
    const [file] = target.files
    if (!file) return
    const read = await readFile(file)
    // Para poder elegir otra vez el mismo.
    target.value = ''
    setPicked({ id: (lastPick += 1), name: file.name, ...read })
  }

  return (
    <section className="h-stack">
      <h2 className="h-muted type-caption">Saved data</h2>
      <p>
        {any
          ? 'Your filters, player names, current game and campaign are saved only in this browser.'
          : 'Nothing saved yet. Your filters, player names, current game and campaign will be saved only in this browser.'}
      </p>
      <p id={`${id}-move`}>
        {exportable && 'Export them to a file to keep a copy or move to another device.'}
        {!exportable && any && 'Herald cannot read what is saved, so there is nothing to export.'}
        {!any && 'If you exported a file on another device, import it here.'}
      </p>
      <Button
        block
        disabled={!exportable}
        aria-describedby={any ? `${id}-move` : undefined}
        onClick={exportData}
        onKeyDown={preventKeyRepeat}
      >
        Export data
      </Button>
      <Button block aria-describedby={`${id}-move`} onClick={choose}>
        Import data
      </Button>
      <input ref={input} type="file" accept=".json,application/json" hidden onChange={onPick} />
      {any && <p id={`${id}-clear`}>Clearing also resets the filters, which may reshuffle the deck. Your theme is kept.</p>}
      <Button variant="danger" block disabled={!any} aria-describedby={any ? `${id}-clear` : undefined} onClick={clear}>
        Clear data
      </Button>
      <ToastRegion toast={toast} onDismiss={dismissToast} withBottomBar={false} paused={picked !== null} />
      {picked?.data && (
        <ImportSheet key={picked.id} {...picked} current={current} onImport={onImport} onClose={close} />
      )}
      {picked?.error && <ImportErrorSheet key={picked.id} error={picked.error} onRetry={choose} onClose={close} />}
    </section>
  )
}
