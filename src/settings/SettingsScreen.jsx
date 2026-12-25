import { useState } from 'react'
import { FilterSummary, Screen, ScreenTitle, SegmentedControl, TopBar } from '../design-system'
import AppSection from '../pwa/AppSection.jsx'
import InstallSheet from '../pwa/InstallSheet.jsx'
import { chooseTheme, useTheme } from '../theme/theme.js'
import SavedData from '../transfer/SavedData.jsx'

const THEME_OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

// Tema, instalar la app y datos guardados. La última fila lleva a About.
// `saved`: lo guardado y qué se puede hacer con eso (ver SavedData). `saved.playing`: si hay una partida o una campaña.
export default function SettingsScreen({ saved, onAbout, onBack }) {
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
      <SavedData {...saved} />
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
