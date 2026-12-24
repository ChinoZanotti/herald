import { useCallback, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import {
  Badge,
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
import { preventKeyRepeat } from '../game/tapGuard.js'
import SetupSheet from '../setup/SetupSheet.jsx'
import { hasSpecialSetup } from '../setup/setupSteps.js'
import EndGame from './EndGame.jsx'
import FirstPlayerSheet from './FirstPlayerSheet.jsx'
import { canRedraw, tableNames } from './game.js'

// Resultado del reparto: la nación de cada jugador, en orden de mesa, y quién empieza. La de cada uno
// se puede volver a sortear.
export default function NationsScreen({
  game,
  names,
  saved,
  toast,
  onDismissToast,
  onRedraw,
  onDrawFirst,
  onDrawClosed,
  onPlayers,
  onEnd,
  onBack,
}) {
  // null | 'about' | { nation }: preparación especial | { previousFirst }: sorteo del jugador inicial
  const [sheet, setSheet] = useState(null)
  // Si el panel se cerró antes de anunciar quién empieza, se anuncia desde acá.
  const [missed, setMissed] = useState(false)
  // Jugador al que se le volvió a sortear: su carta entra girando.
  const [redrawn, setRedrawn] = useState(null)
  const redrawable = canRedraw(game)
  const closeSheet = useCallback(() => setSheet(null), [])
  const shownNames = tableNames({ count: game.players.length, names })
  // Mientras el panel sortea, atrás sigue lo de antes: no adelanta el resultado.
  const drawing = sheet?.previousFirst !== undefined
  const first = drawing ? sheet.previousFirst : game.first

  const drawFirst = () => {
    if (!onDrawFirst()) return
    // Al cerrar el panel se quita su entrada del historial, y el navegador volvería al scroll de antes.
    // No hace falta restablecerlo: cada pantalla ya elige su scroll al abrirse.
    window.history.scrollRestoration = 'manual'
    setMissed(false)
    setSheet({ previousFirst: game.first })
  }

  const closeDraw = (announced) => {
    closeSheet()
    setMissed(!announced)
    // El resultado queda arriba, bajo el título.
    window.scrollTo(0, 0)
    onDrawClosed(sheet.previousFirst)
  }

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
          {/* El mismo botón antes y después de sortear: el foco vuelve a él al cerrar el panel. */}
          <Button
            variant={first === null ? 'primary' : 'secondary'}
            block
            aria-haspopup="dialog"
            onClick={drawFirst}
            onKeyDown={preventKeyRepeat}
          >
            {first === null ? 'Draw first player' : 'Redraw first player'}
          </Button>
        </BottomBar>
      }
    >
      <div className="h-stack">
        <ScreenTitle focusOnMount documentTitle="Your nations">
          Your nations
        </ScreenTitle>
        {/* Cambia la preparación de toda la mesa, aunque ninguna nación lo mencione. */}
        <p className="h-muted type-small">
          Trade Routes {game.filters.tradeRoutes ? 'on' : 'off'}
          {/* En un <span>: si el navegador tradujo la página, React no puede quitar un texto suelto. */}
          {first === null && <span> · No first player yet</span>}
        </p>
        {!redrawable && <p className="h-muted type-small">Not enough nations left to redraw with these filters.</p>}
        {first !== null && (
          <p>
            <Badge icon="first-player" large>
              {shownNames[first]} goes first
            </Badge>
          </p>
        )}
      </div>
      {game.players.map(({ nation }, index) => {
        const exhaust = specialExhaust(nation, game.filters)
        return (
          <PlayerRow
            key={index}
            name={shownNames[index]}
            first={index === first}
            actions={
              <>
                {/* Siempre primero: que aparezca o no "Special setup" no le saca el foco. */}
                <Button
                  icon="redraw"
                  label={`Redraw for ${shownNames[index]}`}
                  disabled={!redrawable}
                  onClick={() => {
                    if (onRedraw(index, shownNames[index])) setRedrawn(index)
                  }}
                  onKeyDown={preventKeyRepeat}
                >
                  Redraw
                </Button>
                {hasSpecialSetup(nation) && (
                  <Button
                    icon="setup"
                    label={`Special setup for ${nation.name}`}
                    aria-haspopup="dialog"
                    onClick={() => setSheet({ nation })}
                  >
                    Special setup
                  </Button>
                )}
              </>
            }
          >
            <NationRow
              key={nation.id}
              reveal={index === redrawn}
              name={nation.name}
              box={nation.box}
              complexity={nation.complexity}
              aggression={nation.aggression}
              tradeRoutes={nation.tradeRoutes}
              exhaustTokens={exhaust?.tokens}
              usualExhaustTokens={exhaust?.usual}
            />
          </PlayerRow>
        )
      })}

      <EndGame onEnd={onEnd} />

      <p className="h-sr" role="status">
        {missed && first !== null && `${shownNames[first]} goes first`}
      </p>

      {sheet === 'about' && <AboutSheet saved={saved} onClose={closeSheet} />}
      {drawing && <FirstPlayerSheet names={shownNames} winner={game.first} onClose={closeDraw} />}
      {sheet?.nation && <SetupSheet nation={sheet.nation} filters={game.filters} onClose={closeSheet} />}
    </Screen>
  )
}
