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
//   tradeRoutes: boolean     filtro con el que se armó el mazo
//   previous: { deck, card, total, tradeRoutes } | null
//                             estado anterior al último `shuffle` que tenía progreso, para
//                             deshacerlo con `undoShuffle` (también vuelve
//                             el filtro). Cualquier robo lo descarta.
// }

export const BACK = Object.freeze({ status: 'back', nation: null })
export const EMPTY = Object.freeze({ status: 'empty', nation: null })

export function initDeckState(shuffledDeck, tradeRoutes = true) {
  return { deck: shuffledDeck, card: BACK, total: shuffledDeck.length, tradeRoutes, previous: null }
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
      // `tradeRoutes` es opcional en la acción: sin él, el filtro no cambia.
      const { previous: older, ...current } = state
      const tradeRoutes = action.tradeRoutes ?? state.tradeRoutes
      // Rebarajar sin tocar el filtro no debe ofrecer un "Undo" que lo cambie por sorpresa.
      const stale = tradeRoutes === state.tradeRoutes && older?.tradeRoutes !== tradeRoutes
      const previous = hasProgress(state) ? current : stale ? null : older
      return { ...initDeckState(action.deck, tradeRoutes), previous }
    }
    case 'undoShuffle':
      return state.previous ? { ...state.previous, previous: null } : state
    default:
      return state
  }
}
