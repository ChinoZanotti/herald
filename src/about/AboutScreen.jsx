import { List, Screen, ScreenTitle, TextLink, TopBar } from '../design-system'
import logoLight from '../design-system/brand/herald-logo-horizontal.svg'
import logoDark from '../design-system/brand/herald-logo-dark-bg.svg'
import { useTheme } from '../theme/theme.js'
import './AboutScreen.css'

// Lo que el build incluye y no es de Herald. Los textos completos están en public/licenses/.
const LICENCES = [
  { title: 'Atkinson Hyperlegible Next', text: 'Font. SIL Open Font License 1.1', file: 'OFL-atkinson-hyperlegible-next.txt' },
  { title: 'React', text: 'Code library. MIT License', file: 'MIT-react.txt' },
  { title: 'Vite', text: 'Build tool. MIT License', file: 'MIT-vite.txt' },
  { title: 'Workbox', text: 'Code library. MIT License', file: 'MIT-workbox.txt' },
].map(({ title, text, file }) => ({
  title,
  text,
  action: (
    <TextLink href={`${import.meta.env.BASE_URL}licenses/${file}`} label={`View ${title} licence (opens in a new tab)`}>
      View
    </TextLink>
  ),
}))

// Qué es Herald, aviso de app no oficial, privacidad y licencias.
export default function AboutScreen({ onBack }) {
  const { shown } = useTheme()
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
        <List items={LICENCES} />
      </section>
    </Screen>
  )
}
