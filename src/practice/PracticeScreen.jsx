import { useCallback, useId, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import {
  BottomBar,
  BottomSheet,
  Button,
  Callout,
  List,
  NationRow,
  PlayerRow,
  Screen,
  ScreenTitle,
  ToastRegion,
  TopBar,
  TurnCounter,
} from '../design-system'
import { specialExhaust } from '../game/deck.js'
import { preventKeyRepeat } from '../game/tapGuard.js'
import EndGame from '../multiplayer/EndGame.jsx'
import { canRedraw } from '../multiplayer/game.js'
import SetupSheet from '../setup/SetupSheet.jsx'
import { hasSpecialSetup } from '../setup/setupSteps.js'
import { PRACTICE_TURNS, finishPractice, practicePhase, stepBack, stepForward } from './practice.js'
import { PRACTICE_SCORES, PRACTICE_STEPS, cleanUpText } from './practiceSteps.js'

// Practice Mode: preparar la mesa, contar los turnos y terminar. Cada etapa se monta de nuevo, así el
// foco va a su título; entre turnos queda en el botón. La app no calcula puntos.
export default function PracticeScreen(props) {
  const phase = practicePhase(props.game)
  return <PracticePhase key={phase} phase={phase} {...props} />
}

function PracticePhase({ phase, game, saved, toast, onDismissToast, onStep, onRedraw, onPlayers, onEnd, onBack }) {
  const [sheet, setSheet] = useState(null) // null | 'about' | 'special' | 'steps'
  // Se anuncia el turno al cambiarlo, no al entrar: ahí lo dice el título.
  const [moved, setMoved] = useState(false)
  // Si se volvió a sortear, la carta entra girando.
  const [redrawn, setRedrawn] = useState(false)
  const noRedraw = useId()
  const closeSheet = useCallback(() => setSheet(null), [])
  const { turn, filters } = game
  const { nation } = game.players[0]
  const exhaust = specialExhaust(nation, filters)
  const redrawable = canRedraw(game)
  const last = turn === PRACTICE_TURNS

  const step = (change) => {
    if (onStep(change)) setMoved(true)
  }

  const forward = (text) => (
    <Button variant="primary" block onClick={() => step(stepForward)} onKeyDown={preventKeyRepeat}>
      {text}
    </Button>
  )

  const bottomBar = {
    setup: () => (
      <BottomBar wrap>
        <Button icon="player" onClick={onPlayers}>
          Players
        </Button>
        {forward('Start turn 1')}
      </BottomBar>
    ),
    play: () => (
      <BottomBar>
        <Button
          icon="undo"
          label={turn === 1 ? 'Back to setup' : 'Previous turn'}
          onClick={() => step(stepBack)}
          onKeyDown={preventKeyRepeat}
        />
        {forward(last ? 'Finish practice' : 'Next turn')}
      </BottomBar>
    ),
    done: () => (
      <BottomBar wrap>
        <Button icon="undo" onClick={() => step(stepBack)} onKeyDown={preventKeyRepeat}>
          Back to turn {turn}
        </Button>
        <Button variant="primary" block onClick={onEnd} onKeyDown={preventKeyRepeat}>
          End game
        </Button>
      </BottomBar>
    ),
  }

  const title = phase === 'done' ? 'Practice finished' : 'Practice'
  const special = hasSpecialSetup(nation) && (
    <Button icon="setup" aria-haspopup="dialog" onClick={() => setSheet('special')}>
      Special setup
    </Button>
  )
  const actions = {
    setup: (
      <>
        <Button
          icon="redraw"
          disabled={!redrawable}
          aria-describedby={redrawable ? undefined : noRedraw}
          onClick={() => {
            if (onRedraw(0)) setRedrawn(true)
          }}
          onKeyDown={preventKeyRepeat}
        >
          Redraw
        </Button>
        {special}
      </>
    ),
    play: (
      <>
        <Button icon="info" aria-haspopup="dialog" onClick={() => setSheet('steps')}>
          Practice setup
        </Button>
        {special}
      </>
    ),
  }

  return (
    <Screen
      toastSpace
      topBar={
        <TopBar onBack={onBack}>
          {/* En la preparación está abajo; después, la barra de abajo es de los turnos. Sin ícono, para que entre
              en un renglón a 320 px. */}
          {phase !== 'setup' && (
            <Button variant="text" onClick={onPlayers}>
              Players
            </Button>
          )}
          <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={() => setSheet('about')} />
        </TopBar>
      }
      toast={<ToastRegion toast={toast} onDismiss={onDismissToast} paused={sheet !== null} />}
      bottomBar={bottomBar[phase]()}
    >
      <div className="h-stack">
        <ScreenTitle focusOnMount documentTitle={title}>
          {title}
          {/* El foco va al título al cambiar de etapa: que diga en cuál está. */}
          {phase !== 'done' && <span className="h-sr">{phase === 'setup' ? ', setup' : `, turn ${turn}`}</span>}
        </ScreenTitle>
        {phase === 'setup' && <p className="h-muted type-small">Trade Routes {filters.tradeRoutes ? 'on' : 'off'}</p>}
        {phase === 'setup' && !redrawable && (
          <p id={noRedraw} className="h-muted type-small">
            Not enough nations left to redraw with these filters.
          </p>
        )}
      </div>

      {phase === 'play' && (
        <>
          <TurnCounter turn={turn} total={PRACTICE_TURNS} />
          <Callout title="During Clean-up">{cleanUpText(nation)}</Callout>
        </>
      )}
      {phase === 'done' && (
        <>
          <p>Add up your victory points and compare:</p>
          <List items={PRACTICE_SCORES} headingLevel={2} />
        </>
      )}

      <PlayerRow name="Your nation" actions={actions[phase]}>
        <NationRow
          key={nation.id}
          reveal={redrawn}
          name={nation.name}
          box={nation.box}
          complexity={nation.complexity}
          aggression={nation.aggression}
          tradeRoutes={nation.tradeRoutes}
          exhaustTokens={exhaust?.tokens}
          usualExhaustTokens={exhaust?.usual}
        />
      </PlayerRow>

      {phase === 'setup' && (
        <>
          <List items={PRACTICE_STEPS} headingLevel={2} />
          <EndGame onEnd={onEnd} hint="Settings are kept." />
        </>
      )}
      {phase === 'play' && !last && (
        <Button block onClick={() => step(finishPractice)} onKeyDown={preventKeyRepeat}>
          Finish early
        </Button>
      )}

      <p className="h-sr" role="status">
        {phase === 'play' && moved && `Turn ${turn} of ${PRACTICE_TURNS}`}
      </p>

      {sheet === 'about' && <AboutSheet saved={saved} onClose={closeSheet} />}
      {sheet === 'special' && <SetupSheet nation={nation} filters={filters} onClose={closeSheet} />}
      {sheet === 'steps' && (
        <BottomSheet title="Practice setup" onClose={closeSheet}>
          <List items={PRACTICE_STEPS} />
        </BottomSheet>
      )}
    </Screen>
  )
}
