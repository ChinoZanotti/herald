import { useCallback, useEffect, useId, useRef, useState } from 'react'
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
} from '../design-system'
import { specialExhaust } from '../game/deck.js'
import { preventKeyRepeat } from '../game/tapGuard.js'
import EndGame from '../multiplayer/EndGame.jsx'
import SetupSheet from '../setup/SetupSheet.jsx'
import { hasSpecialSetup } from '../setup/setupSteps.js'
import BotRow from '../solo/BotRow.jsx'
import BotSetupSheet from '../solo/BotSetupSheet.jsx'
import { WITHOUT_HORIZONS, mayLackHorizons } from '../solo/difficulty.js'
import { WINS_TO_WIN, addResult, campaignPhase, countResults, isGrand, pendingChange, rivalPool } from './campaign.js'
import { campaignSteps, pastGames } from './campaignText.js'
import CampaignTally from './CampaignTally.jsx'
import CardChangeSheet from './CardChangeSheet.jsx'
import EndCampaignSheet from './EndCampaignSheet.jsx'
import GameLostSheet from './GameLostSheet.jsx'

// Campaña en curso o terminada. Al terminar se monta de nuevo, así el foco va al título.
export default function CampaignScreen(props) {
  const phase = campaignPhase(props.campaign)
  return phase === 'play' ? <CampaignGame {...props} /> : <CampaignOver key={phase} won={phase === 'won'} {...props} />
}

const about = (onClick) => (
  <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={onClick} />
)

// La próxima partida: cómo prepararla, el rival (que no se conoce hasta sortearlo) y su resultado.
function CampaignGame({
  campaign,
  saved,
  toast,
  onDismissToast,
  onDrawRival,
  onFinishGame,
  onUndoGame,
  onChangeDeck,
  onEnd,
  onBack,
}) {
  // null | 'about' | 'special' | 'bot' | 'past' | 'lost' | 'end' | { change: índice de la partida ganada, fresh: recién ganada }
  const [sheet, setSheet] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const noRivals = useId()
  const barButton = useRef(null)
  const rival = useRef(null)
  const drawn = useRef(false)
  const closeSheet = useCallback(() => setSheet(null), [])
  const { nation, bot, filters, results } = campaign
  const exhaust = specialExhaust(nation, filters)
  const number = results.length + 1
  const title = isGrand(campaign) ? 'Grand campaign' : 'Campaign'
  const canDraw = rivalPool(campaign).length > 0

  // La carta que falta anotar o, si no falta ninguna, la última, para corregirla.
  const pending = pendingChange(campaign)
  const editable = pending === -1 ? results.findLastIndex(({ won }) => won) : pending

  // Al sortear el rival, el foco va a su carta: el botón que lo sorteó ya no está.
  useEffect(() => {
    if (!drawn.current || !bot) return
    drawn.current = false
    rival.current.focus()
  }, [bot])

  // Al cerrar un panel, el botón que lo abrió puede no estar más ("I won", "Past games").
  const hadSheet = useRef(false)
  useEffect(() => {
    if (hadSheet.current && !sheet && document.activeElement === document.body) barButton.current.focus()
    hadSheet.current = sheet !== null
  }, [sheet])

  // Con cada resultado, o al deshacerlo, lo que cambia está arriba: se muestra al cerrar el panel.
  const shownGames = useRef(results.length)
  useEffect(() => {
    if (sheet || shownGames.current === results.length) return
    shownGames.current = results.length
    window.scrollTo(0, 0)
  }, [results.length, sheet])

  // Los paneles que cambian los resultados. 'manual' va antes de abrirlos, cuando la entrada del historial
  // todavía es la de la pantalla: si no, al cerrar, el navegador volvería al scroll de antes. No hace falta
  // restablecerlo: cada pantalla ya elige su scroll al abrirse.
  const openResultSheet = (next) => {
    window.history.scrollRestoration = 'manual'
    setSheet(next)
  }

  const drawRival = () => {
    if (!onDrawRival()) return
    drawn.current = true
    setRevealed(true)
  }

  const finishGame = (won) => {
    if (!onFinishGame(won)) return
    setRevealed(false)
    // El panel confirma el resultado. Si fue el último, lo hace la pantalla final.
    if (campaignPhase(addResult(campaign, won)) === 'play') openResultSheet(won ? { change: results.length, fresh: true } : 'lost')
  }

  const noRivalsId = canDraw ? undefined : noRivals

  return (
    <Screen
      toastSpace
      topBar={<TopBar onBack={onBack}>{about(() => setSheet('about'))}</TopBar>}
      toast={<ToastRegion toast={toast} onDismiss={onDismissToast} paused={sheet !== null} />}
      bottomBar={
        <BottomBar>
          {bot ? (
            <>
              <Button key="lost" ref={barButton} block onClick={() => finishGame(false)} onKeyDown={preventKeyRepeat}>
                I lost
              </Button>
              <Button key="won" block onClick={() => finishGame(true)} onKeyDown={preventKeyRepeat}>
                I won
              </Button>
            </>
          ) : (
            <Button
              key="draw"
              ref={barButton}
              variant="primary"
              block
              disabled={!canDraw}
              aria-describedby={noRivalsId}
              onClick={drawRival}
              onKeyDown={preventKeyRepeat}
            >
              Draw the Bot
            </Button>
          )}
        </BottomBar>
      }
    >
      <div className="h-stack">
        <ScreenTitle focusOnMount documentTitle={title}>
          {title}
        </ScreenTitle>
        <p className="h-muted type-small">
          Game {number} · Trade Routes {filters.tradeRoutes ? 'on' : 'off'} · Set up the Commons for 2 players
        </p>
        {!canDraw && (
          <p id={noRivals} className="h-muted type-small">
            No other nations left for the Bot with these filters.
          </p>
        )}
      </div>
      <CampaignTally results={results} />
      <List items={campaignSteps(campaign)} headingLevel={2} />
      {editable !== -1 && (
        <Button block aria-haspopup="dialog" onClick={() => setSheet({ change: editable })}>
          {pending === -1 ? 'Edit last card change' : `Choose card for game ${pending + 1}`}
        </Button>
      )}

      <PlayerRow
        name="You"
        actions={
          hasSpecialSetup(nation) && (
            <Button icon="setup" aria-haspopup="dialog" onClick={() => setSheet('special')}>
              Special setup
            </Button>
          )
        }
      >
        <NationRow
          name={nation.name}
          box={nation.box}
          complexity={nation.complexity}
          aggression={nation.aggression}
          tradeRoutes={nation.tradeRoutes}
          exhaustTokens={exhaust?.tokens}
          usualExhaustTokens={exhaust?.usual}
        />
      </PlayerRow>

      {bot && (
        <div ref={rival} role="group" aria-label={`The Bot gets ${bot.name}`} tabIndex={-1}>
          <BotRow
            bot={bot}
            reveal={revealed}
            onSetup={() => setSheet('bot')}
            redraw={{
              disabled: !canDraw,
              'aria-describedby': noRivalsId,
              onClick: () => {
                if (onDrawRival()) setRevealed(true)
              },
            }}
          />
        </div>
      )}
      {bot && (
        <p className="h-muted type-small">After the game, say if you won or lost. A tie counts as a loss.</p>
      )}
      {bot && mayLackHorizons(filters) && <Callout title="Playing without Horizons?">{WITHOUT_HORIZONS}</Callout>}

      {results.length > 0 && (
        <Button block icon="info" aria-haspopup="dialog" onClick={() => openResultSheet('past')}>
          Past games
        </Button>
      )}
      {/* Sin partidas jugadas no hay nada que perder: termina sin preguntar. */}
      <EndGame
        label="End campaign"
        hint="Settings are kept."
        aria-haspopup={results.length > 0 ? 'dialog' : undefined}
        onEnd={results.length > 0 ? () => setSheet('end') : onEnd}
      />

      {sheet === 'about' && <AboutSheet saved={saved} onClose={closeSheet} />}
      {sheet === 'special' && <SetupSheet nation={nation} filters={filters} onClose={closeSheet} />}
      {sheet === 'bot' && <BotSetupSheet bot={bot} onClose={closeSheet} />}
      {sheet === 'lost' && bot && <GameLostSheet campaign={campaign} onClose={closeSheet} />}
      {sheet === 'end' && (
        <EndCampaignSheet
          results={results}
          onEnd={() => {
            closeSheet()
            onEnd()
          }}
          onClose={closeSheet}
        />
      )}
      {sheet === 'past' && (
        <BottomSheet
          title="Past games"
          onClose={closeSheet}
          footer={
            <Button
              icon="undo"
              block
              onClick={() => {
                closeSheet()
                setRevealed(false)
                onUndoGame()
              }}
              onKeyDown={preventKeyRepeat}
            >
              Undo last game
            </Button>
          }
        >
          <List items={pastGames(campaign)} />
        </BottomSheet>
      )}
      {sheet?.change !== undefined && results[sheet.change] && (
        <CardChangeSheet
          game={sheet.change + 1}
          note={sheet.fresh && isGrand(campaign) ? 'Set aside 1 Commons Unrest card too.' : undefined}
          change={results[sheet.change].change}
          onSave={(change) => {
            closeSheet()
            onChangeDeck(sheet.change, change)
          }}
          onClose={closeSheet}
        />
      )}
    </Screen>
  )
}

function CampaignOver({ won, campaign, saved, toast, onDismissToast, onUndoGame, onEnd, onBack }) {
  const [aboutOpen, setAboutOpen] = useState(false)
  const closeAbout = useCallback(() => setAboutOpen(false), [])
  const { nation, results } = campaign
  const { wins, losses } = countResults(results)
  const title = `${isGrand(campaign) ? 'Grand campaign' : 'Campaign'} ${won ? 'won' : 'lost'}`

  return (
    <Screen
      toastSpace
      topBar={<TopBar onBack={onBack}>{about(() => setAboutOpen(true))}</TopBar>}
      toast={<ToastRegion toast={toast} onDismiss={onDismissToast} paused={aboutOpen} />}
      bottomBar={
        <BottomBar wrap>
          <Button icon="undo" onClick={onUndoGame} onKeyDown={preventKeyRepeat}>
            Undo last game
          </Button>
          <Button variant="primary" block onClick={onEnd} onKeyDown={preventKeyRepeat}>
            End campaign
          </Button>
        </BottomBar>
      }
    >
      <ScreenTitle focusOnMount documentTitle={title}>
        {title}
      </ScreenTitle>
      <p>
        {won
          ? `You beat ${WINS_TO_WIN} different Bots with one nation.`
          : `You lost ${losses} games and won ${wins}.`}
      </p>
      <CampaignTally results={results} />
      <PlayerRow name="Your nation">
        <NationRow
          name={nation.name}
          box={nation.box}
          complexity={nation.complexity}
          aggression={nation.aggression}
          tradeRoutes={nation.tradeRoutes}
        />
      </PlayerRow>
      <List items={pastGames(campaign)} headingLevel={2} />

      {aboutOpen && <AboutSheet saved={saved} onClose={closeAbout} />}
    </Screen>
  )
}
