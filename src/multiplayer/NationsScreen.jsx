import { useCallback, useState } from 'react'
import ChecklistRow from '../checklist/ChecklistRow.jsx'
import {
  Badge,
  BottomBar,
  Button,
  PlayerRow,
  Screen,
  ScreenTitle,
  GameText,
  ToastRegion,
  TopBar,
} from '../design-system'
import DealtNation from '../game/DealtNation.jsx'
import { preventKeyRepeat } from '../game/tapGuard.js'
import SettingsButton from '../settings/SettingsButton.jsx'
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
  setup,
  onSettings,
  toast,
  onDismissToast,
  onRedraw,
  onDrawFirst,
  onDrawClosed,
  onChecklist,
  onPlayers,
  onEnd,
  onBack,
}) {
  // null | { nation }: preparación especial | { previousFirst }: sorteo del jugador inicial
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
          <SettingsButton onClick={onSettings} />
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
          <GameText>{`Trade Routes ${game.filters.tradeRoutes ? 'on' : 'off'}`}</GameText>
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
      <ChecklistRow setup={setup} checklist={game.checklist} onOpen={onChecklist} />
      {game.players.map(({ nation }, index) => (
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
          <DealtNation key={nation.id} nation={nation} filters={game.filters} reveal={index === redrawn} />
        </PlayerRow>
      ))}

      <EndGame onEnd={onEnd} />

      <p className="h-sr" role="status">
        {missed && first !== null && `${shownNames[first]} goes first`}
      </p>
      {drawing && <FirstPlayerSheet names={shownNames} winner={game.first} onClose={closeDraw} />}
      {sheet?.nation && <SetupSheet nation={sheet.nation} filters={game.filters} onClose={closeSheet} />}
    </Screen>
  )
}
