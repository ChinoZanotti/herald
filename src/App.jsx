import { Fragment, useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import AboutScreen from './about/AboutScreen.jsx'
import LicenceScreen from './about/LicenceScreen.jsx'
import { campaignPhase } from './campaign/campaign.js'
import CampaignScreen from './campaign/CampaignScreen.jsx'
import { CAMPAIGN_KEY, UNREADABLE_KEY, clearCampaign } from './campaign/campaignStorage.js'
import { useCampaign } from './campaign/useCampaign.js'
import { campaignSetup, gameSetup } from './checklist/checklist.js'
import ChecklistScreen from './checklist/ChecklistScreen.jsx'
import { CoveredContext, useBackToClose } from './design-system'
import DrawScreen from './draw/DrawScreen.jsx'
import { DEFAULT_FILTERS, matchingNations, sameFilters, sameNations } from './filters/filters.js'
import { clearFilters, loadFilters, saveFilters } from './filters/filtersStorage.js'
import { shuffleDeck } from './game/deck.js'
import { deckReducer, hasProgress, initDeckState } from './game/deckReducer.js'
import { createTapGuard } from './game/tapGuard.js'
import { LONG_TOAST_MS, makeToast } from './toast.js'
import { newConfig, nextPicker } from './multiplayer/game.js'
import { onOfflineReady } from './pwa/pwa.js'
import { GAME_KEY, saveGame } from './multiplayer/gameStorage.js'
import NationsScreen from './multiplayer/NationsScreen.jsx'
import PickScreen from './multiplayer/PickScreen.jsx'
import PlayersScreen from './multiplayer/PlayersScreen.jsx'
import { useGame } from './multiplayer/useGame.js'
import PracticeScreen from './practice/PracticeScreen.jsx'
import SettingsScreen from './settings/SettingsScreen.jsx'
import SoloScreen from './solo/SoloScreen.jsx'
import { planImport } from './transfer/transfer.js'
import './App.css'

// Mazo de la portada, con los filtros guardados.
function newDeck() {
  const filters = loadFilters()
  return initDeckState(shuffleDeck(matchingNations(filters)), filters)
}

// Al volver a la entrada de esta pantalla (retomar, repartir), el navegador repondría su scroll después de que el
// título subió la página. Va antes de abrir la siguiente; cada pantalla ya elige su scroll.
function ignoreOldScroll() {
  window.history.scrollRestoration = 'manual'
}

// Una entrada del historial por pantalla apilada, para que Atrás vuelva a la anterior.
function BackLayer({ onBack }) {
  useBackToClose(onBack)
  return null
}

// También lo que no se pudo leer: "Clear data" tiene que poder borrarlo.
function hasSavedGames() {
  try {
    return [GAME_KEY, CAMPAIGN_KEY, UNREADABLE_KEY].some((key) => localStorage.getItem(key) !== null)
  } catch {
    return false
  }
}

// Una pantalla que otra puede tapar: sigue montada, y al volver está como quedó.
function Coverable({ covered, children }) {
  return (
    <CoveredContext value={covered}>
      <div className={covered ? 'h-covered' : undefined}>{children}</div>
    </CoveredContext>
  )
}

// Pantallas y lo que tiene que sobrevivir al pasar de una a otra. La portada es "Draw a nation";
// las otras se apilan encima y Atrás quita la última.
//   stack:  [], ['players'], ['nations'], ['nations', 'players'] o cualquiera con 'campaign' encima de 'players'.
//           El checklist va encima de lo que prepara: 'checklist' de 'nations', 'campaign-checklist' de 'campaign'
//   overlay: [], ['settings'], ['settings', 'about'] o ['settings', 'about', archivo de la licencia]. Tapan la pantalla de abajo, que sigue montada: al volver no
//           se pierde lo que se estaba eligiendo
//   deck:   el mazo de la portada
//   config y game: la partida, de 1 a 4 jugadores (ver useGame). 'nations' muestra la que haya
//   campaign: la campaña, que va aparte (ver useCampaign)
// Los filtros y la partida se guardan en el navegador; el mazo de la portada, no.
export default function App() {
  const [stack, setStack] = useState([])
  const [overlay, setOverlay] = useState([])
  const covered = overlay.length > 0
  // De dónde se abrió cada una de `overlay`, para volver al mismo lugar.
  const openers = useRef([])
  const [deck, dispatch] = useReducer(deckReducer, undefined, newDeck)
  const [toast, setToast] = useState(null)
  const [visited, setVisited] = useState(false)
  const [drawEpoch, setDrawEpoch] = useState(0)
  // "Deal nations" y "Players" ocupan el mismo lugar: un doble toque no debe volver atrás.
  const [allowTap] = useState(() => createTapGuard())

  // Guarda también lo que devuelve "Undo".
  useEffect(() => saveFilters(deck.filters), [deck.filters])

  // No pisa un "Undo": Settings también lo dice.
  useEffect(
    () => onOfflineReady(() => setToast((current) => current ?? makeToast({ icon: 'check', message: 'Herald now works offline' }))),
    [],
  )

  const dismissToast = useCallback(() => setToast(null), [])

  const goTo = (next) => {
    setToast(null)
    setVisited(true)
    setStack(next)
  }
  const shared = { stack, setStack, goTo, setToast, allowTap }
  const { config, setConfig, game, setGame, epoch, ...actions } = useGame(shared)
  const { campaign, setCampaign, epoch: campaignEpoch, ...campaigns } = useCampaign(shared)
  const goBack = () => goTo(stack.slice(0, -1))

  // Un doble toque en la flecha no sigue de largo en la pantalla de abajo, que la tiene en el mismo lugar.
  const tapBack = () => {
    if (allowTap()) goBack()
  }

  const openOverlay = (screens, { currentTarget }) => {
    openers.current[overlay.length] = { button: currentTarget, scroll: window.scrollY }
    ignoreOldScroll()
    setOverlay(screens)
  }
  const openSettings = (e) => openOverlay(['settings'], e)

  const closeOverlay = () => {
    if (allowTap()) setOverlay(overlay.slice(0, -1))
  }

  useLayoutEffect(() => {
    // Solo al cerrar: al abrir, quedan tantos como pantallas.
    if (openers.current.length <= overlay.length) return
    const { button, scroll } = openers.current[overlay.length]
    openers.current.length = overlay.length
    if (button.isConnected) {
      window.scrollTo(0, scroll)
      button.focus({ preventScroll: true })
    } else {
      // Se montó otra pantalla mientras tanto ("Clear data", otra pestaña).
      window.scrollTo(0, 0)
      document.querySelector('.h-title')?.focus({ preventScroll: true })
    }
  }, [overlay])

  const openPlayers = () => {
    if (!allowTap()) return
    // La primera vez parte de los filtros de la portada; después van separados.
    if (config === null) setConfig(newConfig(deck.filters))
    ignoreOldScroll()
    goTo([...stack, 'players'])
  }

  // Como al repartir: Atrás desde la partida vuelve a la portada.
  const resumeGame = () => {
    if (allowTap()) goTo(['nations'])
  }

  const openChecklist = (screen) => {
    if (!allowTap()) return
    ignoreOldScroll()
    goTo([...stack, screen])
  }

  // "Done" ocupa el lugar de otro botón en la pantalla de abajo: un doble toque no lo aprieta.
  const closeChecklist = () => {
    if (allowTap()) goBack()
  }

  // Borra lo guardado y vuelve a la portada. El sorteo en curso sigue, salvo que tuviera filtros.
  const filtered = !sameFilters(deck.filters, DEFAULT_FILTERS)
  const clearData = () => {
    // Un doble toque no aprieta lo que aparece debajo.
    if (!allowTap()) return
    setOverlay([])
    setDrawEpoch((current) => current + 1)
    clearFilters()
    if (filtered) {
      dispatch({ type: 'restore', state: initDeckState(shuffleDeck(matchingNations(DEFAULT_FILTERS))) })
    }
    setConfig(null)
    setGame(null)
    // También lo que no se pudo leer: para `useGame` ya era null, y no lo borraría.
    saveGame(null, null)
    setCampaign(null)
    const restoreCampaign = clearCampaign()
    if (stack.length > 0) goTo([])
    setToast(makeToast({
      icon: 'check',
      message: 'Data cleared',
      ofData: true,
      // Robar no lo descarta si no toca el mazo.
      duration: LONG_TOAST_MS,
      keepOnDraw: !filtered,
      actionLabel: 'Undo',
      onAction: () => {
        if (filtered) dispatch({ type: 'restore', state: deck })
        setConfig(config)
        setGame(game)
        restoreCampaign()
        setCampaign(campaign)
        setToast(makeToast({ icon: 'check', message: 'Data restored' }))
      },
    }))
  }

  // Suma lo que trae un archivo ya validado (ver transfer.js) y vuelve a la portada. Lo que no trae queda como está.
  const importData = (data) => {
    if (!allowTap()) return
    const next = planImport(data, { config, game, campaign })
    const deckChanges = !sameNations(deck.filters, data.filters)
    setOverlay([])
    setDrawEpoch((current) => current + 1)
    if (deckChanges) {
      dispatch({ type: 'restore', state: initDeckState(shuffleDeck(matchingNations(data.filters)), data.filters) })
    } else if (!sameFilters(deck.filters, data.filters)) {
      dispatch({ type: 'setFilters', filters: data.filters })
    }
    setConfig(next.config)
    setGame(next.game)
    setCampaign(next.campaign)
    if (stack.length > 0) goTo([])
    setToast(makeToast({
      icon: 'check',
      message: 'Data imported',
      ofData: true,
      duration: LONG_TOAST_MS,
      keepOnDraw: sameFilters(deck.filters, data.filters),
      actionLabel: 'Undo',
      onAction: () => {
        if (!sameFilters(deck.filters, data.filters)) dispatch({ type: 'restore', state: deck })
        setConfig(config)
        setGame(game)
        setCampaign(campaign)
        setToast(makeToast({ icon: 'check', message: 'Data restored' }))
      },
    }))
  }

  const saved = {
    any: filtered || config !== null || campaign !== null || hasSavedGames(),
    playing: game !== null || campaign !== null,
    current: { filters: deck.filters, config, game, campaign, drawing: hasProgress(deck) },
    clear: clearData,
    onImport: importData,
  }

  // El aviso espera a que se vea: al volver arranca de nuevo, con su "Undo".
  const shownToast = covered ? null : toast

  const screens = {
    players: () => (
      <PlayersScreen
        config={config}
        game={game}
        campaign={campaign}
        onSettings={openSettings}
        toast={shownToast}
        onDismissToast={dismissToast}
        onChange={setConfig}
        onDeal={actions.deal}
        onResumeGame={resumeGame}
        onStartCampaign={() => campaigns.start({ ...config, difficulty: config.campaignDifficulty })}
        onResumeCampaign={campaigns.open}
        onBack={tapBack}
      />
    ),
    // Mientras falte elegir, el reparto muestra el turno de cada jugador.
    nations: () => {
      const picker = nextPicker(game)
      const common = {
        game,
        names: config.names,
        setup: gameSetup(game, config.names),
        onSettings: openSettings,
        toast: shownToast,
        onDismissToast: dismissToast,
        onChecklist: () => openChecklist('checklist'),
        onPlayers: openPlayers,
        onEnd: actions.endGame,
        onBack: tapBack,
      }
      if (picker === -1 && game.mode === 'practice') {
        return <PracticeScreen {...common} onStep={actions.step} onRedraw={actions.redraw} />
      }
      if (picker === -1 && game.mode === 'solo') {
        return (
          <SoloScreen
            {...common}
            onRedraw={actions.redraw}
            onRedrawBot={actions.redrawForBot}
            onRedrawBoth={actions.redrawAll}
            onDifficulty={actions.changeDifficulty}
          />
        )
      }
      if (picker === -1) {
        return (
          <NationsScreen
            {...common}
            onRedraw={actions.redraw}
            onDrawFirst={actions.drawFirst}
            onDrawClosed={actions.drawClosed}
          />
        )
      }
      // Otro jugador u otro reparto ("Undo") empiezan sin nada elegido.
      const turn = [picker, ...game.players[picker].options.map(({ id }) => id)].join()
      return <PickScreen key={turn} {...common} index={picker} onPick={actions.pick} />
    },
    checklist: () => (
      <ChecklistScreen
        setup={gameSetup(game, config.names)}
        checklist={game.checklist}
        onSettings={openSettings}
        toast={shownToast}
        onDismissToast={dismissToast}
        notify={(next) => setToast(makeToast(next))}
        onChange={actions.updateChecklist}
        onDone={closeChecklist}
        onBack={tapBack}
      />
    ),
    'campaign-checklist': () => (
      <ChecklistScreen
        setup={campaignSetup(campaign)}
        checklist={campaign.checklist}
        onSettings={openSettings}
        toast={shownToast}
        onDismissToast={dismissToast}
        notify={campaigns.notify}
        onChange={campaigns.updateChecklist}
        onDone={closeChecklist}
        onBack={tapBack}
      />
    ),
    campaign: () => {
      const common = {
        onSettings: openSettings,
        toast: shownToast,
        onDismissToast: dismissToast,
        onEnd: campaigns.end,
        onBack: tapBack,
      }
      if (campaignPhase(campaign) === 'pick') {
        const game = { mode: 'campaign', filters: campaign.filters, players: [campaign] }
        return <PickScreen {...common} game={game} names={config.names} index={0} onPick={campaigns.pick} />
      }
      return (
        <CampaignScreen
          {...common}
          campaign={campaign}
          setup={campaignSetup(campaign)}
          onChecklist={() => openChecklist('campaign-checklist')}
          onDrawRival={campaigns.drawRival}
          onFinishGame={campaigns.finishGame}
          onUndoGame={campaigns.undoGame}
          onChangeDeck={campaigns.changeDeck}
        />
      )
    },
    draw: () => (
      <DrawScreen
        state={deck}
        dispatch={dispatch}
        playing={saved.playing}
        onSettings={openSettings}
        toast={shownToast}
        setToast={setToast}
        allowTap={allowTap}
        onPlayers={openPlayers}
        focusTitle={visited}
      />
    ),
  }

  const top = stack.at(-1) ?? 'draw'
  const keys = {
    draw: `draw-${drawEpoch}`,
    campaign: `campaign-${campaignEpoch}`,
    'campaign-checklist': `campaign-checklist-${campaignEpoch}`,
  }

  return (
    <>
      {/* Una sola lista: si otra pestaña quita la pantalla de abajo, se va la última entrada y Settings no se cierra. */}
      {[...stack, ...overlay].map((_, depth) => (
        <BackLayer
          key={depth}
          onBack={() =>
            depth < stack.length ? goTo(stack.slice(0, depth)) : setOverlay(overlay.slice(0, depth - stack.length))
          }
        />
      ))}
      <Coverable covered={covered}>
        <Fragment key={keys[top] ?? epoch}>{screens[top]()}</Fragment>
      </Coverable>
      {covered && (
        <Coverable covered={overlay.length > 1}>
          <SettingsScreen
            saved={saved}
            onAbout={(e) => openOverlay(['settings', 'about'], e)}
            onBack={closeOverlay}
          />
        </Coverable>
      )}
      {overlay.length > 1 && (
        <Coverable covered={overlay.length > 2}>
          <AboutScreen onLicence={(file, e) => openOverlay([...overlay, file], e)} onBack={closeOverlay} />
        </Coverable>
      )}
      {overlay.length > 2 && <LicenceScreen file={overlay[2]} onBack={closeOverlay} />}
    </>
  )
}
