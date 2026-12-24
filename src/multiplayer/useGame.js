import { useEffect, useRef, useState } from 'react'
import { gameSetup } from '../checklist/checklist.js'
import { clearSteps, unmarkSteps } from '../checklist/checklistState.js'
import { matchingNations } from '../filters/filters.js'
import { shuffleDeck } from '../game/deck.js'
import { onlyTurnChanged } from '../practice/practice.js'
import { LONG_TOAST_MS, makeToast } from '../toast.js'
import { difficultyLabel } from '../solo/difficulty.js'
import {
  dealGame,
  nextPicker,
  pickNation,
  redrawBot,
  redrawBoth,
  redrawNation,
  redrawPool,
  restorePlayer,
} from './game.js'
import { loadGame, saveGame, watchGame } from './gameStorage.js'

// La partida, de 1 a 4 jugadores: su estado, lo que se guarda en el navegador y lo que se puede hacer con ella.
//   config: lo elegido en "Players & nations"; null hasta entrar por primera vez
//   game:   el último reparto entre jugadores, o null
//   epoch:  cambia cuando llega una partida de otra pestaña; sirve de `key` para montar de nuevo la pantalla
// La navegación (`stack`, `setStack`, `goTo`), los avisos (`setToast`) y la espera entre toques
// (`allowTap`) son de App, que los comparte con la portada.
export function useGame({ stack, setStack, goTo, setToast, allowTap }) {
  const [initial] = useState(loadGame)
  const [config, setConfig] = useState(initial.config)
  const [game, setGame] = useState(initial.game)
  // Lo que ya está guardado. Al abrir no se escribe: si algo no valida, no se pierde por entrar.
  const stored = useRef(initial)
  const [epoch, setEpoch] = useState(0)

  useEffect(() => {
    // Tampoco lo que acaba de llegar de otra pestaña: reescribirlo podría pisar algo más nuevo.
    if (stored.current.config === config && stored.current.game === game) return
    stored.current = { config, game }
    saveGame(config, game)
  }, [config, game])

  // Otra pestaña cambió o borró la partida: se toma la suya, para que la última en escribir no pise a la
  // otra. La pantalla abierta se monta de nuevo (`epoch`), o se cierra si se quedó sin datos. La portada
  // sigue igual: su mazo no se comparte.
  useEffect(
    () =>
      watchGame((saved) => {
        stored.current = saved
        setConfig(saved.config)
        setGame(saved.game)
        const keep = (screen) => {
          if (screen === 'nations') return saved.game !== null
          // Los nombres no cambian si hay checklist.
          if (screen === 'checklist') return gameSetup(saved.game, saved.config?.names) !== null
          return saved.config !== null
        }
        if (!stack.every(keep)) {
          // Con una función: la campaña pudo haber quitado su pantalla recién.
          setStack((current) => current.filter(keep))
          setToast(makeToast({ message: 'Game updated in another tab' }))
        } else {
          // Un "Undo" de la partida pisaría lo de la otra pestaña; los del mazo y la campaña siguen
          // valiendo, salvo que se hayan borrado los datos: la campaña se abre sobre "Players", que los necesita.
          setToast((current) => (current?.ofDeck || (current?.ofCampaign && saved.config) ? current : null))
        }
        // Pasar un turno no monta de nuevo la pantalla: se perderían el foco y el panel abierto.
        if (!onlyTurnChanged(game, saved.game)) setEpoch((current) => current + 1)
      }),
    [game, stack, setStack, setToast],
  )

  // Cambia la partida actual. Si otra pestaña acaba de terminarla, no hay nada que cambiar.
  const updateGame = (change) => setGame((current) => current && change(current))

  const deal = () => {
    if (!allowTap()) return
    const previous = game
    const alone = config.count === 1 || previous?.players.length === 1
    setGame(dealGame(config, shuffleDeck(matchingNations(config.filters))))
    goTo(['nations'])
    if (previous) {
      setToast(makeToast({
        icon: 'shuffle',
        message: alone ? 'New game started' : 'New nations dealt',
        duration: LONG_TOAST_MS,
        actionLabel: 'Undo',
        onAction: () => {
          setGame(previous)
          // Los nombres no son del reparto: quedan los de ahora.
          setConfig({
            ...config,
            count: previous.players.length,
            mode: previous.mode === 'group' ? config.mode : previous.mode,
            difficulty: previous.difficulty ?? config.difficulty,
            each: previous.players[0].options.length,
            filters: previous.filters,
          })
          setToast(makeToast({ icon: 'check', message: alone ? 'Previous game restored' : 'Previous nations restored' }))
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
        updateGame((current) => pickNation(current, index, null))
      },
    }))
  }

  // Lo marcado en el checklist: `change` recibe lo actual y devuelve lo nuevo.
  const updateChecklist = (change) =>
    updateGame((current) => ({ ...current, checklist: change(current.checklist) }))

  // Cambia naciones por otras sin repartir. `change(game, shuffledPool)` da la partida nueva, `message` el
  // aviso y `restore(current, previous)` deshace solo eso. El checklist empieza de cero, y vuelve al deshacer.
  // Devuelve si valió el toque.
  const redrawWith = (change, message, restore, restored = 'Previous nation restored') => {
    if (!allowTap()) return false
    const previous = game
    const next = { ...change(game, shuffleDeck(redrawPool(game))), checklist: clearSteps(game.checklist) }
    setGame(next)
    setToast(makeToast({
      icon: 'redraw',
      message: message(next),
      duration: LONG_TOAST_MS,
      actionLabel: 'Undo',
      onAction: () => {
        updateGame((current) => ({
          ...restore(current, previous),
          // Si en el medio se sorteó el jugador inicial, ese paso vuelve a estar pendiente.
          checklist:
            current.first === previous.first
              ? previous.checklist
              : unmarkSteps(previous.checklist, ['first-player']),
        }))
        setToast(makeToast({ icon: 'check', message: restored }))
      },
    }))
    return true
  }

  // Lo de un jugador. Con 2 por jugador, pasa a elegir de nuevo. Sin `name`, es quien juega solo.
  const redraw = (index, name) =>
    redrawWith(
      (current, pool) => redrawNation(current, index, pool),
      ({ players }) => {
        const { nation } = players[index]
        if (!nation) return `New nations for ${name ?? 'you'}`
        return name ? `${name} gets ${nation.name}` : `You get ${nation.name}`
      },
      (current, previous) => restorePlayer(current, index, previous),
    )

  const redrawForBot = () =>
    redrawWith(
      redrawBot,
      ({ bot }) => `The Bot gets ${bot.name}`,
      (current, { bot }) => ({ ...current, bot }),
    )

  const redrawAll = () =>
    redrawWith(
      redrawBoth,
      ({ players: [{ nation }], bot }) =>
        nation ? `You get ${nation.name}, the Bot gets ${bot.name}` : 'New nations drawn',
      (current, { players, bot }) => ({ ...current, players, bot }),
      'Previous nations restored',
    )

  // Dificultad de la partida en curso, sin volver a sortear. Queda también para la próxima.
  const changeDifficulty = (difficulty) => {
    const previous = game.difficulty
    // La configuración puede tener otra, elegida para la próxima partida.
    const planned = config.difficulty
    if (difficulty === previous) return
    const { checklist } = game
    const apply = (inGame, inConfig, inChecklist) => {
      updateGame((current) => ({ ...current, difficulty: inGame, checklist: inChecklist }))
      setConfig((current) => current && { ...current, difficulty: inConfig })
    }
    // Cambia cuántos slots tiene el Bot y si recibe recursos.
    apply(difficulty, difficulty, unmarkSteps(checklist, ['slots', 'bot-deck', 'bot-resources']))
    setToast(makeToast({
      icon: 'check',
      message: `Difficulty: ${difficultyLabel(difficulty)}`,
      actionLabel: 'Undo',
      onAction: () => {
        apply(previous, planned, checklist)
        setToast(makeToast({ icon: 'check', message: `Difficulty: ${difficultyLabel(previous)}` }))
      },
    }))
  }

  // Avanza, retrocede o termina en Practice: `change` es una función de practice.js. Sin aviso: el botón
  // de al lado deshace. Quita el que haya, que volvería a una partida sin empezar. Devuelve si valió el toque.
  const step = (change) => {
    if (!allowTap()) return false
    updateGame(change)
    setToast(null)
    return true
  }

  // Sortea quién empieza; el panel que lo muestra lo abre la pantalla. Devuelve si valió el toque:
  // el botón ocupa el lugar de "Deal nations".
  const drawFirst = () => {
    if (!allowTap()) return false
    setGame({
      ...game,
      first: Math.floor(Math.random() * game.players.length),
      checklist: unmarkSteps(game.checklist, ['first-player']),
    })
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
        updateGame((current) => ({ ...current, first: previous }))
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

  return {
    config,
    setConfig,
    game,
    setGame,
    epoch,
    deal,
    pick,
    redraw,
    redrawForBot,
    redrawAll,
    changeDifficulty,
    step,
    drawFirst,
    drawClosed,
    updateChecklist,
    endGame,
  }
}
