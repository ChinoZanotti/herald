import { useEffect, useRef, useState } from 'react'
import { matchingNations } from '../filters/filters.js'
import { shuffleDeck } from '../game/deck.js'
import { LONG_TOAST_MS, makeToast } from '../toast.js'
import { dealGame, nextPicker, pickNation, redrawNation, redrawPool, restorePlayer } from './game.js'
import { loadGame, saveGame, watchGame } from './gameStorage.js'

// La partida entre varios: su estado, lo que se guarda en el navegador y lo que se puede hacer con ella.
//   config: lo elegido en "Players & nations"; null hasta entrar por primera vez
//   game:   el último reparto entre jugadores, o null
//   epoch:  cambia cuando llega una partida de otra pestaña; sirve de `key` para montar de nuevo la pantalla
// La navegación (`stack`, `setStack`, `goTo`), los avisos (`setToast`) y la espera entre toques
// (`allowTap`) son de App, que los comparte con la portada.
export function useGame({ stack, setStack, goTo, setToast, allowTap }) {
  const [initial] = useState(loadGame)
  const [config, setConfig] = useState(initial.config)
  const [game, setGame] = useState(initial.game)
  const synced = useRef(null)
  const [epoch, setEpoch] = useState(0)

  useEffect(() => {
    const { current } = synced
    synced.current = null
    // Lo que acaba de llegar de otra pestaña ya está guardado: reescribirlo podría pisar algo más nuevo.
    if (current && current.config === config && current.game === game) return
    saveGame(config, game)
  }, [config, game])

  // Otra pestaña cambió o borró la partida: se toma la suya, para que la última en escribir no pise a la
  // otra. La pantalla abierta se monta de nuevo (`epoch`), o se cierra si se quedó sin datos. La portada
  // sigue igual: su mazo no se comparte.
  useEffect(
    () =>
      watchGame((saved) => {
        synced.current = saved
        setConfig(saved.config)
        setGame(saved.game)
        const next = stack.filter((screen) => (screen === 'nations' ? saved.game !== null : saved.config !== null))
        if (next.length < stack.length) {
          setStack(next)
          setToast(makeToast({ message: 'Game updated in another tab' }))
        } else {
          // Un "Undo" de la partida pisaría lo de la otra pestaña; el del mazo sigue valiendo.
          setToast((current) => (current?.ofDeck ? current : null))
        }
        setEpoch((current) => current + 1)
      }),
    [stack, setStack, setToast],
  )

  const deal = () => {
    if (!allowTap()) return
    const previous = game
    setGame(dealGame(config, shuffleDeck(matchingNations(config.filters))))
    goTo(['nations'])
    if (previous) {
      setToast(makeToast({
        icon: 'shuffle',
        message: 'New nations dealt',
        duration: LONG_TOAST_MS,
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
          setToast(makeToast({ icon: 'check', message: 'Previous nations restored' }))
        },
      }))
    }
  }

  // Confirma la nación de quien está eligiendo y pasa al siguiente. El aviso no dice cuál fue: lo ve
  // el próximo jugador.
  const pick = (id) => {
    if (!allowTap()) return
    const index = nextPicker(game)
    setGame(pickNation(game, index, id))
    setToast(makeToast({
      icon: 'check',
      message: 'Choice confirmed',
      actionLabel: 'Undo',
      onAction: () => {
        setGame((current) => pickNation(current, index, null))
      },
    }))
  }

  // Vuelve a sortear lo de un jugador. Con 2 por jugador, pasa a elegir de nuevo. Devuelve si valió
  // el toque.
  const redraw = (index, name) => {
    if (!allowTap()) return false
    const previous = game
    const next = redrawNation(game, index, shuffleDeck(redrawPool(game)))
    const { nation } = next.players[index]
    setGame(next)
    setToast(makeToast({
      icon: 'redraw',
      message: nation ? `${name} gets ${nation.name}` : `New nations for ${name}`,
      duration: LONG_TOAST_MS,
      actionLabel: 'Undo',
      onAction: () => {
        setGame((current) => restorePlayer(current, index, previous))
        setToast(makeToast({ icon: 'check', message: 'Previous nation restored' }))
      },
    }))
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
    setToast(makeToast({
      icon: 'first-player',
      message: 'First player changed',
      actionLabel: 'Undo',
      onAction: () => {
        setGame((current) => ({ ...current, first: previous }))
        setToast(makeToast({ icon: 'check', message: 'Previous first player restored' }))
      },
    }))
  }

  // Termina la partida y vuelve a la portada. Quedan `config` (con los nombres) y el mazo de la portada.
  const endGame = () => {
    if (!allowTap()) return
    const ended = makeToast({
      icon: 'check',
      message: 'Game ended',
      // Robar no toca la partida.
      duration: LONG_TOAST_MS,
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
        setToast(makeToast({ icon: 'check', message: 'Game restored' }))
      },
    })
    setGame(null)
    goTo([])
    setToast(ended)
  }

  return { config, setConfig, game, setGame, epoch, deal, pick, redraw, drawFirst, drawClosed, endGame }
}
