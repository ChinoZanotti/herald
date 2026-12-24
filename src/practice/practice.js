import { sameFilters } from '../filters/filters.js'

// Practice Mode (p. 24): un jugador, sin Bot. Lógica pura, sobre la partida que arma `dealGame`:
//   turn:     null mientras se prepara la mesa; después, de 1 a PRACTICE_TURNS
//   finished: si ya terminó. Conserva `turn`, para poder volver
export const PRACTICE_TURNS = 12

// Avanza: de la preparación al turno 1, de un turno al siguiente y del último al final.
export function stepForward(game) {
  if (game.finished) return game
  if (game.turn === PRACTICE_TURNS) return finishPractice(game)
  return { ...game, turn: (game.turn ?? 0) + 1 }
}

// Deshace el último avance, incluso el final.
export function stepBack(game) {
  if (game.finished) return { ...game, finished: false }
  return game.turn === null ? game : { ...game, turn: game.turn === 1 ? null : game.turn - 1 }
}

// La partida puede terminar en cualquier turno (p. ej. por Collapse).
export const finishPractice = (game) => (game.turn === null ? game : { ...game, finished: true })

// Qué muestra la pantalla: 'setup' | 'play' | 'done'.
export function practicePhase({ turn, finished }) {
  if (finished) return 'done'
  return turn === null ? 'setup' : 'play'
}

// ¿Es la misma partida, en juego, con otro turno? La pantalla abierta no hace falta montarla de nuevo.
export const onlyTurnChanged = (a, b) =>
  a?.mode === 'practice' &&
  b?.mode === 'practice' &&
  practicePhase(a) === 'play' &&
  practicePhase(b) === 'play' &&
  a.players[0].nation === b.players[0].nation &&
  sameFilters(a.filters, b.filters)
