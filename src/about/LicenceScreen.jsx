import { useEffect, useRef, useState } from 'react'
import { Button, Screen, ScreenTitle, TopBar } from '../design-system'
import { LICENCES, licenceBlocks } from './licences.js'
import './LicenceScreen.css'

async function load(file, signal) {
  const response = await fetch(`${import.meta.env.BASE_URL}licenses/${file}`, { signal })
  if (!response.ok) throw new Error(`${response.status}`)
  return licenceBlocks(await response.text())
}

// Texto completo de una licencia, dentro de la app: así siempre hay una flecha para volver.
export default function LicenceScreen({ file, onBack }) {
  const { title, text } = LICENCES.find((licence) => licence.file === file)
  const [blocks, setBlocks] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const heading = useRef(null)

  useEffect(() => {
    const request = new AbortController()
    load(file, request.signal)
      .then(setBlocks)
      .catch(() => {
        if (!request.signal.aborted) setFailed(true)
      })
    return () => request.abort()
  }, [file, attempt])

  const retry = () => {
    // El botón se va con el foco puesto.
    heading.current.focus()
    setFailed(false)
    setAttempt(attempt + 1)
  }

  return (
    <Screen topBar={<TopBar onBack={onBack} />}>
      <ScreenTitle ref={heading} focusOnMount documentTitle={`${title} licence`}>
        {title}
      </ScreenTitle>
      <p className="h-muted">{text}</p>
      <p role="status" className={blocks ? 'h-sr' : undefined}>
        {!blocks && !failed && 'Loading…'}
        {failed && 'Could not load this licence. Check your connection and try again.'}
      </p>
      {failed && (
        <Button block onClick={retry}>
          Try again
        </Button>
      )}
      {blocks && (
        <div className="h-licence h-stack">
          {blocks.map((block, index) =>
            block.heading ? (
              <h2 key={index} className="type-body-strong">
                {block.text}
              </h2>
            ) : (
              <p key={index}>{block.text}</p>
            ),
          )}
        </div>
      )}
    </Screen>
  )
}
