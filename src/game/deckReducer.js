// Estado del mazo de naciones. Reducer puro: no tiene efectos ni azar, así que es seguro
// en StrictMode y se puede testear. El mazo barajado llega en la acción `shuffle`.
//
// state = {
//   deck: nación[]            mazo restante; se roba la última
//   card: { status, nation }  carta visible:
//     status 'back'   dorso (mazo recién barajado)
//     status 'nation' nación robada (nation = { id, name, box })
//     status 'empty'  se intentó robar con el mazo vacío
//   total: número            tamaño del mazo completo al barajarlo (depende de los filtros)
//   filters: { boxes, tradeRoutes, complexity, aggression }  filtros de la partida (ver filters/filters.js)
//   previous: { deck, card, total, filters } | null
//                             estado anterior al último `shuffle` que tenía progreso, para
//                             deshacerlo con `undoShuffle` (también vuelven
//                             los filtros). Cualquier robo lo descarta.
// }

import { DEFAULT_FILTERS, sameFilters } from '../filters/filters.js'

export const BACK = Object.freeze({ status: 'back', nation: null })
export const EMPTY = Object.freeze({ status: 'empty', nation: null })

export function initDeckState(shuffledDeck, filters = DEFAULT_FILTERS) {
  return { deck: shuffledDeck, card: BACK, total: shuffledDeck.length, filters, previous: null }
}

// ¿Barajar ahora haría perder algo? (ya se robó al menos una carta)
export function hasProgress(state) {
  return state.card !== BACK || state.deck.length < state.total
}

export function deckReducer(state, action) {
  switch (action.type) {
    case 'draw': {
      if (state.deck.length === 0) {
        return state.card === EMPTY && state.previous === null ? state : { ...state, card: EMPTY, previous: null }
      }
      const nation = state.deck[state.deck.length - 1]
      return {
        ...state,
        deck: state.deck.slice(0, -1),
        card: { status: 'nation', nation },
        previous: null,
      }
    }
    case 'shuffle': {
      // Si no hay nada nuevo que perder (p. ej. doble toque en Reshuffle), se conserva el
      // estado a deshacer anterior en vez de pisarlo con un mazo recién barajado.
      // `filters` es opcional en la acción: sin él, los filtros no cambian.
      const { previous: older, ...current } = state
      const filters = action.filters ?? state.filters
      // Rebarajar sin tocar los filtros no debe ofrecer un "Undo" que los cambie por sorpresa.
      const stale = older !== null && sameFilters(filters, state.filters) && !sameFilters(older.filters, filters)
      const previous = hasProgress(state) ? current : stale ? null : older
      return { ...initDeckState(action.deck, filters), previous }
    }
    // Cambio que no altera el mazo (p. ej. Trade Routes sin Horizons): la partida sigue como está.
    // Descarta el "Undo" pendiente, que devolvería los filtros viejos.
    case 'setFilters':
      return { ...state, filters: action.filters, previous: null }
    case 'undoShuffle':
      return state.previous ? { ...state.previous, previous: null } : state
    // Vuelve a un estado anterior completo ("Undo" de borrar los datos).
    case 'restore':
      return action.state
    default:
      return state
  }
}
