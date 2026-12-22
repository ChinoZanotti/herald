// Estado del mazo de naciones. Reducer puro: no tiene efectos ni azar, así que es seguro
// en StrictMode y se puede testear. El mazo barajado llega en la acción `shuffle`.
//
// state = {
//   deck: nación[]            mazo restante; se roba la última
//   card: { status, nation }  carta visible:
//     status 'back'   dorso (mazo recién barajado)
//     status 'nation' nación robada (nation = { id, name, ... })
//     status 'empty'  se intentó robar con el mazo vacío
// }

export const BACK = Object.freeze({ status: 'back', nation: null })
export const EMPTY = Object.freeze({ status: 'empty', nation: null })

export function initDeckState(shuffledDeck) {
  return { deck: shuffledDeck, card: BACK }
}

export function deckReducer(state, action) {
  switch (action.type) {
    case 'draw': {
      if (state.deck.length === 0) {
        return state.card === EMPTY ? state : { ...state, card: EMPTY }
      }
      const nation = state.deck[state.deck.length - 1]
      return {
        deck: state.deck.slice(0, -1),
        card: { status: 'nation', nation },
      }
    }
    case 'shuffle':
      return initDeckState(action.deck)
    default:
      return state
  }
}
