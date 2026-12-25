// Galería de componentes del sistema de diseño. Solo en desarrollo: `npm run dev` y abrir `?gallery`.
// No entra en el build de producción (main.jsx la carga detrás de import.meta.env.DEV).
import { useCallback, useState } from 'react'
import {
  AGGRESSION,
  Aggression,
  BOXES,
  Badge,
  Banner,
  BottomBar,
  BottomSheet,
  Button,
  Callout,
  CardBack,
  CardSlot,
  ChecklistItem,
  ChecklistSection,
  Chip,
  Complexity,
  DrawList,
  EmptyCard,
  FilterSummary,
  GameIcon,
  GameText,
  LevelSelector,
  List,
  NationCard,
  NationChoices,
  NationRow,
  OptionList,
  PlayerRow,
  Progress,
  Screen,
  ScreenTitle,
  SegmentedControl,
  Stepper,
  Steps,
  Switch,
  Tally,
  TextField,
  ToastRegion,
  TopBar,
  TurnCounter,
} from '../design-system'
import { GAME_ICONS } from '../design-system/components/GameIcon.jsx'
import { makeToast } from '../toast.js'
import './Gallery.css'

function Section({ title, children }) {
  return (
    <section className="g-section">
      <h2 className="type-caption h-muted">{title}</h2>
      {children}
    </section>
  )
}

// Dorso primero y después dos naciones que se alternan, para ver el giro en cada paso.
function FlipDemo({ step }) {
  if (step === 0) return <CardBack />
  return step % 2 ? (
    <NationCard name="Sassanids" box="horizons" complexity={4} aggression="aggressive" tradeRoutes headingLevel={3} />
  ) : (
    <NationCard name="Carthaginians" box="classics" complexity={2} aggression="aggressive" headingLevel={3} />
  )
}

export default function Gallery() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme)
  const [toast, setToast] = useState(null)
  const [tradeRoutes, setTradeRoutes] = useState(true)
  const [boxes, setBoxes] = useState({ horizons: true, classics: false, legends: true })
  const [players, setPlayers] = useState(2)
  const [name, setName] = useState('')
  const [each, setEach] = useState(1)
  const [option, setOption] = useState('a')
  const [choice, setChoice] = useState('tang')
  const [levels, setLevels] = useState([2, 3])
  const [checks, setChecks] = useState([true, false])
  const [sheetOpen, setSheetOpen] = useState(false)
  const closeSheet = useCallback(() => setSheetOpen(false), [])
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
      <ScreenTitle>Design system gallery</ScreenTitle>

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

      <Section title="Tally">
        <Tally
          items={[
            { label: 'Wins', value: 2, total: 5 },
            { label: 'Losses', value: 1, total: 4 },
          ]}
        />
      </Section>

      <Section title="Turn counter">
        <div className="h-stack">
          <TurnCounter turn={4} total={12} />
          <TurnCounter turn={12} total={12} />
        </div>
      </Section>

      <Section title="Switch">
        <Switch label={<GameText>Trade Routes</GameText>} description="Includes 6 Horizons nations that need it" checked={tradeRoutes} onChange={setTradeRoutes} />
        <Switch label="Without description" checked={!tradeRoutes} onChange={(next) => setTradeRoutes(!next)} />
        <Switch label="Disabled" description="The reason goes here" checked={false} disabled />
        <Switch label="Disabled, on" description="The reason goes here" checked disabled />
      </Section>

      <Section title="Stepper">
        <Stepper
          label="Players"
          unit="players"
          value={players}
          min={2}
          max={4}
          onChange={setPlayers}
          removeLabel="Remove player"
          addLabel="Add player"
        />
      </Section>

      <Section title="Text field">
        <div className="h-stack">
          <TextField label="Player 1 name" placeholder="Player 1" value={name} maxLength={24} onChange={setName} />
          <TextField label="With error" value="Ana" error="That name is already taken." onChange={() => {}} />
          <TextField label="Disabled" value="Ana" disabled onChange={() => {}} />
        </div>
      </Section>

      <Section title="Segmented control">
        <SegmentedControl
          legend="Nations per player"
          options={[
            { value: 1, label: '1' },
            { value: 2, label: '2, pick one' },
          ]}
          value={each}
          onChange={setEach}
        />
      </Section>

      <Section title="Option list">
        <OptionList
          legend="Difficulty"
          options={[
            { value: 'a', label: 'First option', text: 'One sentence about it.' },
            { value: 'b', label: 'Second option', text: 'A longer sentence, to see how the text wraps next to the check.' },
          ]}
          value={option}
          onChange={setOption}
        />
      </Section>

      <Section title="Callout">
        <Callout title="Player 1 of 3">Pass the phone after you confirm.</Callout>
      </Section>

      <Section title="Nation choices (medium card)">
        <NationChoices
          legend="Pick your nation"
          value={choice}
          onChange={setChoice}
          nations={[
            { id: 'tang', name: 'Tang', box: 'horizons', complexity: 3, aggression: 'peaceful', tradeRoutes: true },
            {
              id: 'utopians',
              name: 'Utopians',
              box: 'legends',
              complexity: 6,
              aggression: 'peaceful',
              exhaustTokens: 3,
              specialSetup: true,
            },
          ]}
        />
      </Section>

      <Section title="Level selector">
        <LevelSelector
          legend="Complexity"
          levels={[1, 2, 3, 4].map((value) => ({ value, label: value, icon: 'complexity' }))}
          selected={levels}
          onToggle={(value) => setLevels((l) => (l.includes(value) ? l.filter((v) => v !== value) : [...l, value]))}
          inline
        />
      </Section>

      <Section title="Chips">
        <div className="h-row h-wrap">
          {Object.keys(boxes).map((id) => (
            <Chip key={id} box={id} pressed={boxes[id]} onChange={(on) => setBoxes((b) => ({ ...b, [id]: on }))}>
              {BOXES[id].label}
            </Chip>
          ))}
          <Chip pressed={false} disabled>
            Disabled
          </Chip>
        </div>
      </Section>

      <Section title="Filter summary and bottom sheet">
        <FilterSummary
          label="Filters"
          action="Change"
          gameTerms
          summary={['All boxes · Trade Routes on', 'Complexity 2 to 4']}
          onClick={() => setSheetOpen(true)}
        />
        <FilterSummary
          dialog={false}
          label="Solo"
          action="Resume"
          summary={['Romans against the Vikings Bot', 'Warlord']}
        />
      </Section>

      <Section title="List">
        <List
          items={[
            { title: 'State card', text: 'Use the Taino State card. The regular one stays in the box.' },
            { title: 'Mana', text: 'Goes face up below your Power card.' },
            { title: 'With a button', text: 'The action sits beside the text.', action: <Button variant="text">View</Button> },
          ]}
        />
      </Section>

      <Section title="Card back">
        <CardBack />
      </Section>

      <Section title="Nation card (large)">
        <div className="h-stack">
          <CardSlot flipKey={revealKey} leaving={revealKey > 0 && <FlipDemo step={revealKey - 1} />}>
            <FlipDemo key={revealKey} step={revealKey} />
          </CardSlot>
          <Button icon="shuffle" onClick={() => setRevealKey((k) => k + 1)}>
            Flip card
          </Button>
          <NationCard
            name="Utopians"
            box="legends"
            complexity={6}
            aggression="peaceful"
            exhaustTokens={3}
            onSetup={() => setSheetOpen(true)}
            headingLevel={3}
          />
          <NationCard
            name="Utopians"
            box="legends"
            complexity={6}
            aggression="peaceful"
            exhaustTokens={4}
            usualExhaustTokens={6}
            headingLevel={3}
          />
          <NationCard name="Macedonians" box="classics" complexity={1} aggression="mostly-peaceful" headingLevel={3} />
          <NationCard
            name="Example with a long name"
            box="legends"
            complexity={2}
            aggression="ruthless"
            headingLevel={3}
          />
        </div>
      </Section>

      <Section title="Player and nation card (row)">
        <div className="h-stack">
          <PlayerRow name="Ana" first headingLevel={3}>
            <NationRow
              name="Sassanids"
              box="horizons"
              complexity={4}
              aggression="aggressive"
              tradeRoutes
              headingLevel={4}
            />
          </PlayerRow>
          <PlayerRow
            name="Player 2"
            headingLevel={3}
            actions={
              <>
                <Button icon="redraw">Redraw</Button>
                <Button icon="setup">Special setup</Button>
              </>
            }
          >
            <NationRow
              name="Utopians"
              box="legends"
              complexity={6}
              aggression="peaceful"
              exhaustTokens={3}
              headingLevel={4}
            />
          </PlayerRow>
          <PlayerRow name="Player 3" headingLevel={3} actions={<Button icon="redraw">Redraw</Button>}>
            <NationRow name="Macedonians" box="classics" complexity={1} aggression="mostly-peaceful" headingLevel={4} />
          </PlayerRow>
          <PlayerRow name="Bot" icon="bot" headingLevel={3} actions={<Button icon="redraw">Redraw</Button>}>
            <NationRow name="Vikings" box="classics" aggression="ruthless" headingLevel={4} />
          </PlayerRow>
        </div>
      </Section>

      <Section title="Draw list (picking, done)">
        <div className="h-stack">
          <DrawList names={['Ana', 'Bruno', 'Player 3']} current={0} />
          <DrawList names={['Ana', 'Bruno', 'Player 3']} current={1} done doneLabel="Goes first" />
        </div>
      </Section>

      <Section title="Complexity, aggression and badges">
        <div className="h-stack">
          {[1, 3, 5, 6].map((value) => (
            <Complexity key={value} value={value} />
          ))}
          <div className="h-row h-wrap">
            {Object.keys(AGGRESSION).map((value) => (
              <Aggression key={value} value={value} />
            ))}
          </div>
          <div className="h-row h-wrap">
            <Badge>Neutral</Badge>
            <Badge variant="info">
              <GameText>Needs Trade Routes</GameText>
            </Badge>
            <Badge variant="warning">
              <GameText>3 Exhaust tokens, not 5</GameText>
            </Badge>
          </div>
        </div>
      </Section>

      <Section title="Card slot (same size: back, nation, empty)">
        <div className="h-stack">
          <CardSlot>
            <CardBack />
          </CardSlot>
          <CardSlot>
            <NationCard name="Carthaginians" box="classics" complexity={2} aggression="aggressive" headingLevel={3} />
          </CardSlot>
          <CardSlot>
            <EmptyCard title="Deck exhausted" headingLevel={3}>
              Every nation in this deck has been dealt.
            </EmptyCard>
          </CardSlot>
        </div>
      </Section>

      <Section title="Checklist">
        <ChecklistSection icon="player" title="Each player" done={checks.filter(Boolean).length} total={2} defaultOpen>
          {['State card', 'Tokens'].map((title, index) => (
            <ChecklistItem
              key={title}
              title={title}
              checked={checks[index]}
              onChange={(checked) => setChecks(checks.map((check, i) => (i === index ? checked : check)))}
            >
              Barbarian side up.
            </ChecklistItem>
          ))}
        </ChecklistSection>
        <ChecklistSection icon="shuffle" title="Commons" done={2} total={2}>
          <ChecklistItem title="Market" checked onChange={() => {}}>
            5 cards, face up.
          </ChecklistItem>
        </ChecklistSection>
      </Section>

      <Section title="Game symbols (always beside their name)">
        <div className="h-row h-wrap">
          {GAME_ICONS.map((name) => (
            <span key={name}>
              <GameIcon name={name} /> {name}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Empty card">
        <EmptyCard title="Deck exhausted" headingLevel={3} action={<Button icon="shuffle">Reshuffle</Button>}>
          Every nation in this deck has been dealt.
        </EmptyCard>
      </Section>

      <Section title="Banner">
        <Banner icon="install" title="Install Herald" action="Install" onAction={() => {}} onClose={() => {}}>
          It works offline.
        </Banner>
        <Banner icon="redraw" title="New version ready" action="Update" onAction={() => {}}>
          Your game and campaign are kept. The deck starts over.
        </Banner>
      </Section>

      <Section title="Steps">
        <Steps
          items={[
            { title: 'Tap Share', icon: 'ios-share', text: 'It is in the browser bar.' },
            { title: 'Tap “Add”', text: 'Open Herald from its new icon.' },
          ]}
        />
      </Section>

      <Section title="Toast">
        <div className="h-row h-wrap">
          <Button
            onClick={() =>
              setToast(makeToast({
                icon: 'shuffle',
                message: 'Deck reshuffled',
                actionLabel: 'Undo',
                onAction: () => setToast(makeToast({ icon: 'check', message: 'Undone' })),
              }))
            }
          >
            With Undo
          </Button>
          <Button onClick={() => setToast(makeToast({ icon: 'check', message: 'Copied' }))}>Plain</Button>
        </div>
      </Section>

      {sheetOpen && (
        <BottomSheet
          title="Bottom sheet"
          onClose={closeSheet}
          footer={
            <Button variant="primary" block onClick={closeSheet}>
              Done
            </Button>
          }
        >
          <p>Closes with the X, Escape, Back or by tapping outside.</p>
        </BottomSheet>
      )}
    </Screen>
  )
}
