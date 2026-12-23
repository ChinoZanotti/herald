// Galería de componentes del sistema de diseño. Solo en desarrollo: `npm run dev` y abrir `?gallery`.
// No entra en el build de producción (main.jsx la carga detrás de import.meta.env.DEV).
import { useCallback, useState } from 'react'
import {
  BottomBar,
  Button,
  CardBack,
  CardSlot,
  EmptyCard,
  Footer,
  NationCard,
  Progress,
  Screen,
  ToastRegion,
  TopBar,
} from '../design-system'
import './Gallery.css'

function Section({ title, children }) {
  return (
    <section className="g-section">
      <h2 className="type-caption h-muted">{title}</h2>
      {children}
    </section>
  )
}

export default function Gallery() {
  const [theme, setTheme] = useState('dark')
  const [toast, setToast] = useState(null)
  const [revealKey, setRevealKey] = useState(0)

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    setTheme(next)
  }
  const dismiss = useCallback(() => setToast(null), [])

  return (
    <Screen
      toast={<ToastRegion toast={toast} onDismiss={dismiss} />}
      topBar={
        <TopBar>
          <Button variant="text" onClick={toggleTheme}>
            {theme === 'dark' ? 'Light theme' : 'Dark theme'}
          </Button>
        </TopBar>
      }
      bottomBar={
        <BottomBar>
          <Button variant="secondary" icon="shuffle" label="Reshuffle" />
          <Button variant="primary" block>
            Draw nation
          </Button>
        </BottomBar>
      }
    >
      <h1 className="type-title-l">Design system gallery</h1>

      <Section title="Buttons">
        <div className="h-stack">
          <Button variant="primary" block>
            Primary
          </Button>
          <Button variant="primary" block disabled>
            Disabled
          </Button>
          <Button variant="primary" block busy>
            Drawing…
          </Button>
          <div className="h-row h-wrap">
            <Button icon="shuffle">Secondary</Button>
            <Button variant="text">Text</Button>
            <Button variant="danger" icon="close">
              Danger
            </Button>
            <Button variant="icon" icon="undo" label="Undo" />
            <Button variant="secondary" icon="shuffle" label="Reshuffle" />
          </div>
        </div>
      </Section>

      <Section title="Progress">
        <Progress left={9} total={14} />
        <Progress left={0} total={14} />
      </Section>

      <Section title="Card back">
        <CardBack />
      </Section>

      <Section title="Nation card (large)">
        <div className="h-stack">
          <NationCard key={revealKey} name="Polynesians" box="horizons" revealing headingLevel={3} />
          <Button icon="shuffle" onClick={() => setRevealKey((k) => k + 1)}>
            Replay reveal
          </Button>
          <NationCard name="Example Classics" box="classics" headingLevel={3} />
          <NationCard name="Example Legends with a long name" box="legends" headingLevel={3} />
          <NationCard name="Carthaginians" box="classics" headingLevel={3} />
        </div>
      </Section>

      <Section title="Card slot (reserved height: back, nation, empty)">
        <div className="h-stack">
          <CardSlot>
            <CardBack />
          </CardSlot>
          <CardSlot>
            <NationCard name="Carthaginians" box="classics" headingLevel={3} />
          </CardSlot>
          <CardSlot>
            <EmptyCard title="Deck exhausted" headingLevel={3}>
              Every nation in this deck has been dealt.
            </EmptyCard>
          </CardSlot>
        </div>
      </Section>

      <Section title="Empty card">
        <EmptyCard title="Deck exhausted" headingLevel={3} action={<Button icon="shuffle">Reshuffle</Button>}>
          Every nation in this deck has been dealt.
        </EmptyCard>
      </Section>

      <Section title="Toast">
        <div className="h-row h-wrap">
          <Button
            onClick={() =>
              setToast({
                id: Date.now(),
                icon: 'shuffle',
                message: 'Deck reshuffled',
                actionLabel: 'Undo',
                onAction: () => setToast({ id: Date.now(), icon: 'check', message: 'Undone' }),
              })
            }
          >
            With Undo
          </Button>
          <Button onClick={() => setToast({ id: Date.now(), icon: 'check', message: 'Copied' })}>Plain</Button>
        </div>
      </Section>

      <Footer />
    </Screen>
  )
}
