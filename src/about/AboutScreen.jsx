import { Button, List, Screen, ScreenTitle, TopBar } from '../design-system'
import logoLight from '../design-system/brand/herald-logo-horizontal.svg'
import logoDark from '../design-system/brand/herald-logo-dark-bg.svg'
import { useTheme } from '../theme/theme.js'
import { LICENCES } from './licences.js'
import './AboutScreen.css'

// Qué es Herald, aviso de app no oficial, privacidad y licencias. `onLicence(file, e)` abre el texto de una.
export default function AboutScreen({ onLicence, onBack }) {
  const { shown } = useTheme()
  const licences = LICENCES.map(({ title, text, file }) => ({
    title,
    text,
    action: (
      <Button variant="text" aria-label={`View ${title} licence`} onClick={(e) => onLicence(file, e)}>
        View
      </Button>
    ),
  }))
  return (
    <Screen topBar={<TopBar onBack={onBack} />}>
      <ScreenTitle focusOnMount documentTitle="About">
        About
      </ScreenTitle>
      <img className="h-about-logo" src={shown === 'light' ? logoLight : logoDark} width="1060" height="340" alt="Herald" />
      <p>
        A setup companion for the Imperium board games: Classics, Legends and Horizons. It draws nations and helps you
        set up. You still need the game and its rulebook.
      </p>
      <section className="h-stack">
        <h2 className="h-muted type-caption">Unofficial</h2>
        <p>
          Herald is an unofficial fan-made tool. Not affiliated with or endorsed by the publisher or designers of
          Imperium.
        </p>
      </section>
      <section className="h-stack">
        <h2 className="h-muted type-caption">Privacy</h2>
        <p>No accounts, no ads, no tracking. What you save stays in this browser, unless you export it.</p>
      </section>
      <section className="h-stack">
        <h2 className="h-muted type-caption">Licences</h2>
        <List items={licences} />
      </section>
    </Screen>
  )
}
