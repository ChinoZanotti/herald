import { useCallback, useEffect, useReducer, useState } from 'react'
import { useBackToClose } from './design-system'
import DrawScreen from './draw/DrawScreen.jsx'
import { matchingNations } from './filters/filters.js'
import { loadFilters, saveFilters } from './filters/filtersStorage.js'
import { shuffleDeck } from './game/deck.js'
import { deckReducer, initDeckState } from './game/deckReducer.js'
import { createTapGuard } from './game/tapGuard.js'
import { MIN_PLAYERS, dealGame } from './multiplayer/game.js'
import NationsScreen from './multiplayer/NationsScreen.jsx'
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
// las otras
// se apilan encima y Atrás quita la última.
//   stack:  [], ['players'], ['nations'] o ['nations', 'players']
//   deck:   el mazo de la portada
//   config: lo elegido en "Players & nations"; null hasta entrar por primera vez
//   game:   el último reparto entre jugadores, o null
export default function App() {
  const [stack, setStack] = useState([])
  const [deck, dispatch] = useReducer(deckReducer, undefined, newDeck)
  const [config, setConfig] = useState(null)
  const [game, setGame] = useState(null)
  const [toast, setToast] = useState(null) // el de "Your nations"
  const [visited, setVisited] = useState(false)
  // "Deal nations" y "Players" ocupan el mismo lugar: un doble toque no debe volver atrás.
  const [allowTap] = useState(() => createTapGuard())

  // Guarda también lo que devuelve "Undo".
  useEffect(() => saveFilters(deck.filters), [deck.filters])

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
    if (config === null) setConfig({ count: MIN_PLAYERS, filters: deck.filters })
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
          setConfig({ count: previous.players.length, filters: previous.filters })
          setToast({ id: Date.now(), icon: 'check', message: 'Previous nations restored' })
        },
      })
    }
  }

  const screens = {
    players: () => <PlayersScreen config={config} onChange={setConfig} onDeal={deal} onBack={goBack} />,
    nations: () => (
      <NationsScreen game={game} toast={toast} onDismissToast={dismissToast} onPlayers={openPlayers} onBack={goBack} />
    ),
    draw: () => (
      <DrawScreen
        state={deck}
        dispatch={dispatch}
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
