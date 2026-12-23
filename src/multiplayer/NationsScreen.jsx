import { useCallback, useEffect, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import {
  BottomBar,
  Button,
  NationRow,
  PlayerRow,
  Screen,
  ScreenTitle,
  ToastRegion,
  TopBar,
} from '../design-system'
import { specialExhaust } from '../game/deck.js'
import SetupSheet from '../setup/SetupSheet.jsx'
import { hasSpecialSetup } from '../setup/setupSteps.js'
import { playerName } from './game.js'

// Resultado del reparto: la nación de cada jugador, en orden de mesa.
export default function NationsScreen({ game, toast, onDismissToast, onPlayers, onBack }) {
  const [sheet, setSheet] = useState(null) // null | 'about' | { nation }: preparación especial
  const closeSheet = useCallback(() => setSheet(null), [])

  // La región de avisos tiene que existir vacía un instante antes que el texto para que se anuncie.
  const [announce, setAnnounce] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setAnnounce(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Screen
      toastSpace
      topBar={
        <TopBar onBack={onBack}>
          <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={() => setSheet('about')} />
        </TopBar>
      }
      toast={<ToastRegion toast={announce ? toast : null} onDismiss={onDismissToast} paused={sheet !== null} />}
      bottomBar={
        <BottomBar>
          <Button icon="player" block onClick={onPlayers}>
            Players
          </Button>
        </BottomBar>
      }
    >
      <div>
        <ScreenTitle focusOnMount documentTitle="Your nations">
          Your nations
        </ScreenTitle>
        {/* Cambia la preparación de toda la mesa, aunque ninguna nación lo mencione. */}
        <p className="h-muted type-small">Trade Routes {game.filters.tradeRoutes ? 'on' : 'off'}</p>
      </div>
      {game.players.map(({ nation }, index) => {
        const exhaust = specialExhaust(nation, game.filters)
        return (
          <PlayerRow key={index} name={playerName(index)}>
            <NationRow
              name={nation.name}
              box={nation.box}
              complexity={nation.complexity}
              aggression={nation.aggression}
              tradeRoutes={nation.tradeRoutes}
              exhaustTokens={exhaust?.tokens}
              usualExhaustTokens={exhaust?.usual}
            />
            {hasSpecialSetup(nation) && (
              <Button
                icon="setup"
                block
                label={`Special setup for ${nation.name}`}
                aria-haspopup="dialog"
                onClick={() => setSheet({ nation })}
              >
                Special setup
              </Button>
            )}
          </PlayerRow>
        )
      })}

      {sheet === 'about' && <AboutSheet onClose={closeSheet} />}
      {sheet?.nation && <SetupSheet nation={sheet.nation} filters={game.filters} onClose={closeSheet} />}
    </Screen>
  )
}
