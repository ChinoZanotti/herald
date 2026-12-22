import { useReducer, useCallback } from 'react'
import Navbar from './Navbar'
import Card from './Card'
import card0 from './assets/card-0.jpg'
import cardEmpty from './assets/card-empty.jpg'
import './App.css'
import { Deck, shuffleDeck } from './game/deck.js'
import { deckReducer, initDeckState } from './game/deckReducer.js'

// Los textos visibles para el usuario van en inglés, como el resto de la app.
const BACK_CARD = { img: card0, alt: 'Card back: the deck is shuffled', className: '' };
const EMPTY_CARD = { img: cardEmpty, alt: 'Empty deck: shuffle to start again', className: 'empty' };

// Traduce la carta del estado a lo que muestra <Card>.
function cardView(card) {
  if (card.status === 'nation') return { img: card.nation.img, alt: card.nation.name, className: '' };
  if (card.status === 'empty') return EMPTY_CARD;
  return BACK_CARD;
}

function App() {
  const [{ card }, dispatch] = useReducer(deckReducer, Deck, (deck) => initDeckState(shuffleDeck(deck)));

  // El azar queda fuera del reducer: el mazo barajado viaja en la acción.
  const shufBtn = useCallback(() => dispatch({ type: 'shuffle', deck: shuffleDeck(Deck) }), []);
  const drawBtn = useCallback(() => dispatch({ type: 'draw' }), []);

  const view = cardView(card);

  return (
    <div className='grid-container'>
      <div></div>
      <Card cardImg={view.img} cardAlt={view.alt} cardClassName={view.className} />
      <div></div>
      <div></div>
      <Navbar shuffle={shufBtn} draw={drawBtn} />
      <div></div>
    </div>
  );
}

export default App;
