import { useReducer, useCallback } from 'react'
import Navbar from './Navbar'
import Card from './Card'
import card0 from './assets/card-0.jpg'
import cardEmpty from './assets/card-empty.jpg'
import './App.css'
import { Deck, shuffleDeck } from './Deck.js'

// Los textos visibles para el usuario van en inglés, como el resto de la app.
const BACK_CARD = { img: card0, alt: 'Card back: the deck is shuffled', className: '' };
const EMPTY_CARD = { img: cardEmpty, alt: 'Empty deck: shuffle to start again', className: 'empty' };

function initState() {
  return { deck: shuffleDeck(Deck), card: BACK_CARD };
}

// Reducer puro: no tiene efectos secundarios, así que es seguro en StrictMode.
function deckReducer(state, action) {
  switch (action.type) {
    case 'draw': {
      if (state.deck.length === 0) {
        return { ...state, card: EMPTY_CARD };
      }
      const nation = state.deck[state.deck.length - 1];
      return {
        deck: state.deck.slice(0, -1),
        card: { img: nation.img, alt: nation.name, className: '' },
      };
    }
    case 'shuffle':
      return initState();
    default:
      return state;
  }
}

function App() {
  const [{ card }, dispatch] = useReducer(deckReducer, undefined, initState);

  const shufBtn = useCallback(() => dispatch({ type: 'shuffle' }), []);
  const drawBtn = useCallback(() => dispatch({ type: 'draw' }), []);

  return (
    <div className='grid-container'>
      <div></div>
      <Card cardImg={card.img} cardAlt={card.alt} cardClassName={card.className} />
      <div></div>
      <div></div>
      <Navbar shuffle={shufBtn} draw={drawBtn} />
      <div></div>
    </div>
  );
}

export default App;
