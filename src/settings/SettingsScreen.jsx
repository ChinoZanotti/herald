import { useId, useState } from 'react'
import { Button, FilterSummary, Screen, ScreenTitle, SegmentedControl, TopBar } from '../design-system'
import AppSection from '../pwa/AppSection.jsx'
import InstallSheet from '../pwa/InstallSheet.jsx'
import { chooseTheme, useTheme } from '../theme/theme.js'

const THEME_OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

// Tema, instalar la app y datos guardados. La última fila lleva a About.
// saved = { any, playing, clear }: si hay algo guardado, si hay una partida o una campaña, y cómo borrarlo.
export default function SettingsScreen({ saved, onAbout, onBack }) {
  const hint = useId()
  const { choice } = useTheme()
  const [stepsOpen, setStepsOpen] = useState(false)

  return (
    <Screen topBar={<TopBar onBack={onBack} />}>
      <ScreenTitle focusOnMount documentTitle="Settings">
        Settings
      </ScreenTitle>
      <SegmentedControl
        legend="Theme"
        hint="System follows your device."
        options={THEME_OPTIONS}
        value={choice}
        onChange={chooseTheme}
      />
      <AppSection onSteps={() => setStepsOpen(true)} />
      <section className="h-stack">
        <h2 className="h-muted type-caption">Saved data</h2>
        <p id={hint}>
          {saved.any
            ? 'Your filters, player names, current game and campaign are saved only in this browser. Clearing them also resets the filters, which may reshuffle the deck. Your theme is kept.'
            : 'Nothing saved yet. Your filters, player names, current game and campaign will be saved only in this browser.'}
        </p>
        <Button variant="danger" block disabled={!saved.any} aria-describedby={hint} onClick={saved.clear}>
          Clear data
        </Button>
      </section>
      <FilterSummary
        label="About Herald"
        action="Open"
        dialog={false}
        summary={['Unofficial fan-made tool. Licences.']}
        onClick={onAbout}
      />
      {stepsOpen && <InstallSheet playing={saved.playing} onClose={() => setStepsOpen(false)} />}
    </Screen>
  )
}
