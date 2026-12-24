import { useCallback, useEffect, useReducer, useState } from 'react'
import { useBackToClose } from './design-system'
import DrawScreen from './draw/DrawScreen.jsx'
import { DEFAULT_FILTERS, matchingNations, sameFilters } from './filters/filters.js'
import { clearFilters, loadFilters, saveFilters } from './filters/filtersStorage.js'
import { shuffleDeck } from './game/deck.js'
import { deckReducer, initDeckState } from './game/deckReducer.js'
import { createTapGuard } from './game/tapGuard.js'
import {
  MIN_PLAYERS,
  NO_NAMES,
  dealGame,
  nextPicker,
  pickNation,
  redrawNation,
  redrawPool,
  restorePlayer,
} from './multiplayer/game.js'
import { loadGame, saveGame } from './multiplayer/gameStorage.js'
import NationsScreen from './multiplayer/NationsScreen.jsx'
import PickScreen from './multiplayer/PickScreen.jsx'
import PlayersScreen from './multiplayer/PlayersScreen.jsx'

// Mazo de la portada, con los filtros guardados.
function newDeck() {
  const filters = loadFilters()
  return initDeckState(shuffleDeck(matchingNations(filters)), filters)
}

// Una entrada del historial por pantalla apilada, para que Atrás vuelva a la anterior.
function BackLayer({ onBack }) {
  useBackToClose(onBack)
  return null
}

// Pantallas y lo que tiene que sobrevivir al pasar de una a otra. La portada es "Draw a nation";
// las otras se apilan encima y Atrás quita la última.
//   stack:  [], ['players'], ['nations'] o ['nations', 'players']
//   deck:   el mazo de la portada
//   config: lo elegido en "Players & nations"; null hasta entrar por primera vez
//   game:   el último reparto entre jugadores, o null
// Los filtros, `config` y `game` se guardan en el navegador; el mazo de la portada, no.
export default function App() {
  const [stack, setStack] = useState([])
  const [deck, dispatch] = useReducer(deckReducer, undefined, newDeck)
  const [initial] = useState(loadGame)
  const [config, setConfig] = useState(initial.config)
  const [game, setGame] = useState(initial.game)
  const [toast, setToast] = useState(null)
  const [visited, setVisited] = useState(false)
  // "Deal nations" y "Players" ocupan el mismo lugar: un doble toque no debe volver atrás.
  const [allowTap] = useState(() => createTapGuard())

  // Guarda también lo que devuelve "Undo".
  useEffect(() => saveFilters(deck.filters), [deck.filters])
  useEffect(() => saveGame(config, game), [config, game])

  const dismissToast = useCallback(() => setToast(null), [])

  const goTo = (next) => {
    setToast(null)
    setVisited(true)
    setStack(next)
  }
  const goBack = () => goTo(stack.slice(0, -1))

  const openPlayers = () => {
    if (!allowTap()) return
    // La primera vez parte de los filtros de la portada; después van separados.
    if (config === null) setConfig({ count: MIN_PLAYERS, each: 1, filters: deck.filters, names: NO_NAMES })
    goTo([...stack, 'players'])
  }

  const deal = () => {
    if (!allowTap()) return
    const previous = game
    setGame(dealGame(config, shuffleDeck(matchingNations(config.filters))))
    goTo(['nations'])
    if (previous) {
      setToast({
        id: Date.now(),
        icon: 'shuffle',
        message: 'New nations dealt',
        actionLabel: 'Undo',
        onAction: () => {
          setGame(previous)
          // Los nombres no son del reparto: quedan los de ahora.
          setConfig({
            ...config,
            count: previous.players.length,
            each: previous.players[0].options.length,
            filters: previous.filters,
          })
          setToast({ id: Date.now(), icon: 'check', message: 'Previous nations restored' })
        },
      })
    }
  }

  // Confirma la nación de quien está eligiendo y pasa al siguiente. El aviso no dice cuál fue: lo ve
  // el próximo jugador.
  const pick = (id) => {
    if (!allowTap()) return
    const index = nextPicker(game)
    setGame(pickNation(game, index, id))
    setToast({
      id: Date.now(),
      icon: 'check',
      message: 'Choice confirmed',
      actionLabel: 'Undo',
      onAction: () => {
        setGame((current) => pickNation(current, index, null))
      },
    })
  }

  // Vuelve a sortear lo de un jugador. Con 2 por jugador, pasa a elegir de nuevo. Devuelve si valió
  // el toque.
  const redraw = (index, name) => {
    if (!allowTap()) return false
    const previous = game
    const next = redrawNation(game, index, shuffleDeck(redrawPool(game)))
    const { nation } = next.players[index]
    setGame(next)
    setToast({
      id: Date.now(),
      icon: 'redraw',
      message: nation ? `${name} gets ${nation.name}` : `New nations for ${name}`,
      actionLabel: 'Undo',
      onAction: () => {
        setGame((current) => restorePlayer(current, index, previous))
        setToast({ id: Date.now(), icon: 'check', message: 'Previous nation restored' })
      },
    })
    return true
  }

  // Sortea quién empieza; el panel que lo muestra lo abre la pantalla. Devuelve si valió el toque:
  // el botón ocupa el lugar de "Deal nations".
  const drawFirst = () => {
    if (!allowTap()) return false
    setGame({ ...game, first: Math.floor(Math.random() * game.players.length) })
    return true
  }

  // Al cerrar el panel empieza la espera: un doble toque en "Done" no toca la barra que queda debajo.
  const drawClosed = (previous) => {
    allowTap()
    if (previous === null || previous === game.first) return
    setToast({
      id: Date.now(),
      icon: 'first-player',
      message: 'First player changed',
      actionLabel: 'Undo',
      onAction: () => {
        setGame((current) => ({ ...current, first: previous }))
        setToast({ id: Date.now(), icon: 'check', message: 'Previous first player restored' })
      },
    })
  }

  // Termina la partida y vuelve a la portada. Quedan `config` (con los nombres) y el mazo de la portada.
  const endGame = () => {
    if (!allowTap()) return
    const ended = {
      id: Date.now(),
      icon: 'check',
      message: 'Game ended',
      // No hubo confirmación: más tiempo para arrepentirse. Robar no toca la partida.
      duration: 10000,
      keepOnDraw: true,
      actionLabel: 'Undo',
      onAction: () => {
        // El aviso puede aparecer donde estaba "End game": un doble toque no lo deshace.
        if (!allowTap()) {
          setToast(ended)
          return
        }
        setGame(game)
        goTo(['nations'])
        setToast({ id: Date.now(), icon: 'check', message: 'Game restored' })
      },
    }
    setGame(null)
    goTo([])
    setToast(ended)
  }

  // Borra lo guardado y vuelve a la portada. El sorteo en curso sigue, salvo que tuviera filtros.
  const filtered = !sameFilters(deck.filters, DEFAULT_FILTERS)
  const clearData = () => {
    clearFilters()
    if (filtered) {
      dispatch({ type: 'restore', state: initDeckState(shuffleDeck(matchingNations(DEFAULT_FILTERS))) })
    }
    setConfig(null)
    setGame(null)
    if (stack.length > 0) goTo([])
    setToast({
      id: Date.now(),
      icon: 'check',
      message: 'Data cleared',
      // No hubo confirmación: más tiempo para arrepentirse. Robar no lo descarta si no toca el mazo.
      duration: 10000,
      keepOnDraw: !filtered,
      actionLabel: 'Undo',
      onAction: () => {
        if (filtered) dispatch({ type: 'restore', state: deck })
        setConfig(config)
        setGame(game)
        setToast({ id: Date.now(), icon: 'check', message: 'Data restored' })
      },
    })
  }
  const saved = { any: filtered || config !== null, clear: clearData }

  const screens = {
    players: () => (
      <PlayersScreen config={config} saved={saved} onChange={setConfig} onDeal={deal} onBack={goBack} />
    ),
    // Mientras falte elegir, el reparto muestra el turno de cada jugador.
    nations: () => {
      const picker = nextPicker(game)
      const common = {
        game,
        names: config.names,
        saved,
        toast,
        onDismissToast: dismissToast,
        onPlayers: openPlayers,
        onEnd: endGame,
        onBack: goBack,
      }
      if (picker === -1) {
        return <NationsScreen {...common} onRedraw={redraw} onDrawFirst={drawFirst} onDrawClosed={drawClosed} />
      }
      // Otro jugador u otro reparto ("Undo") empiezan sin nada elegido.
      const turn = [picker, ...game.players[picker].options.map(({ id }) => id)].join()
      return <PickScreen key={turn} {...common} index={picker} onPick={pick} />
    },
    draw: () => (
      <DrawScreen
        state={deck}
        dispatch={dispatch}
        saved={saved}
        toast={toast}
        setToast={setToast}
        hasGame={game !== null}
        onPlayers={openPlayers}
        onResume={() => goTo(['nations'])}
        focusTitle={visited}
      />
    ),
  }

  return (
    <>
      {stack.map((_, depth) => (
        <BackLayer key={depth} onBack={() => goTo(stack.slice(0, depth))} />
      ))}
      {screens[stack.at(-1) ?? 'draw']()}
    </>
  )
}
