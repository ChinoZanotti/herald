import { useCallback, useId, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import {
  BottomBar,
  BottomSheet,
  Button,
  Callout,
  FilterSummary,
  List,
  NationRow,
  PlayerRow,
  Screen,
  ScreenTitle,
  ToastRegion,
  TopBar,
} from '../design-system'
import { specialExhaust } from '../game/deck.js'
import { preventKeyRepeat } from '../game/tapGuard.js'
import EndGame from '../multiplayer/EndGame.jsx'
import { redrawPool } from '../multiplayer/game.js'
import { botSetupSteps, hasBotSetup } from '../setup/botSetup.js'
import SetupSheet from '../setup/SetupSheet.jsx'
import { hasSpecialSetup } from '../setup/setupSteps.js'
import DifficultySheet from './DifficultySheet.jsx'
import { WITHOUT_HORIZONS, difficultySummary, mayLackHorizons } from './difficulty.js'

// Qué se puede volver a sortear con `left` naciones libres, cuando no alcanzan para las dos partes.
function leftText(left, needYou) {
  const more = 'For more, change the filters in Players and draw again.'
  if (left === 0) return `No spare nations with these filters, so you cannot redraw. ${more}`
  if (left < needYou) return `Only 1 spare nation: you can redraw the Bot, but not yourself. ${more}`
  return `Not enough spare nations to redraw both. Redraw one at a time. ${more}`
}

// Partida contra el Bot: la nación de cada uno, que se puede volver a sortear, y la dificultad. La app
// prepara la partida: no juega el turno del Bot ni calcula puntos.
export default function SoloScreen({
  game,
  saved,
  toast,
  onDismissToast,
  onRedraw,
  onRedrawBot,
  onRedrawBoth,
  onDifficulty,
  onPlayers,
  onEnd,
  onBack,
}) {
  const [sheet, setSheet] = useState(null) // null | 'about' | 'special' | 'bot' | 'difficulty'
  // Las cartas que se volvieron a sortear entran girando.
  const [redrawn, setRedrawn] = useState([])
  const leftId = useId()
  const closeSheet = useCallback(() => setSheet(null), [])
  const { filters, bot, difficulty } = game
  const { nation, options } = game.players[0]
  const exhaust = specialExhaust(nation, filters)
  const left = redrawPool(game).length
  const needBoth = options.length + 1

  // Lo común de los tres botones que sortean: `need` son las naciones libres que hacen falta.
  const redrawButton = (need, onPress, seats) => ({
    icon: 'redraw',
    disabled: left < need,
    'aria-describedby': left < need ? leftId : undefined,
    onClick: () => {
      if (onPress()) setRedrawn(seats)
    },
    onKeyDown: preventKeyRepeat,
  })

  return (
    <Screen
      toastSpace
      topBar={
        <TopBar onBack={onBack}>
          <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={() => setSheet('about')} />
        </TopBar>
      }
      toast={<ToastRegion toast={toast} onDismiss={onDismissToast} paused={sheet !== null} />}
      bottomBar={
        <BottomBar wrap>
          <Button icon="player" onClick={onPlayers}>
            Players
          </Button>
          <Button block {...redrawButton(needBoth, onRedrawBoth, ['you', 'bot'])}>
            Redraw both
          </Button>
        </BottomBar>
      }
    >
      <div className="h-stack">
        <ScreenTitle focusOnMount documentTitle="Solo game">
          Solo game
        </ScreenTitle>
        <p className="h-muted type-small">
          Trade Routes {filters.tradeRoutes ? 'on' : 'off'} · Set up the Commons for 2 players
        </p>
        {left < needBoth && (
          <p id={leftId} className="h-muted type-small">
            {leftText(left, options.length)}
          </p>
        )}
      </div>

      <PlayerRow
        name="You"
        actions={
          <>
            <Button label="Redraw for you" {...redrawButton(options.length, () => onRedraw(0), ['you'])}>
              Redraw
            </Button>
            {hasSpecialSetup(nation) && (
              <Button icon="setup" aria-haspopup="dialog" onClick={() => setSheet('special')}>
                Special setup
              </Button>
            )}
          </>
        }
      >
        <NationRow
          key={nation.id}
          reveal={redrawn.includes('you')}
          name={nation.name}
          box={nation.box}
          complexity={nation.complexity}
          aggression={nation.aggression}
          tradeRoutes={nation.tradeRoutes}
          exhaustTokens={exhaust?.tokens}
          usualExhaustTokens={exhaust?.usual}
        />
      </PlayerRow>

      <PlayerRow
        name="Bot"
        icon="bot"
        actions={
          <>
            <Button label="Redraw for the Bot" {...redrawButton(1, onRedrawBot, ['bot'])}>
              Redraw
            </Button>
            {hasBotSetup(bot) && (
              <Button icon="setup" aria-haspopup="dialog" onClick={() => setSheet('bot')}>
                Bot setup
              </Button>
            )}
          </>
        }
      >
        {/* Sin complejidad ni tokens de Exhaust: el Bot no los usa. */}
        <NationRow
          key={bot.id}
          reveal={redrawn.includes('bot')}
          name={bot.name}
          box={bot.box}
          aggression={bot.aggression}
          tradeRoutes={bot.tradeRoutes}
        />
      </PlayerRow>

      <FilterSummary
        label="Difficulty"
        action="Change"
        summary={difficultySummary(difficulty, filters)}
        onClick={() => setSheet('difficulty')}
      />
      {mayLackHorizons(filters) && <Callout title="Playing without Horizons?">{WITHOUT_HORIZONS}</Callout>}
      <EndGame onEnd={onEnd} hint="Settings are kept." />

      {sheet === 'about' && <AboutSheet saved={saved} onClose={closeSheet} />}
      {sheet === 'special' && <SetupSheet nation={nation} filters={filters} onClose={closeSheet} />}
      {sheet === 'bot' && (
        <BottomSheet title={`Bot setup: ${bot.name}`} onClose={closeSheet}>
          <p className="h-muted type-small">For the Bot only. Set up the rest of the Bot as usual.</p>
          <List items={botSetupSteps(bot)} />
        </BottomSheet>
      )}
      {sheet === 'difficulty' && (
        <DifficultySheet
          value={difficulty}
          onApply={(next) => {
            closeSheet()
            onDifficulty(next)
          }}
          onClose={closeSheet}
        />
      )}
    </Screen>
  )
}
