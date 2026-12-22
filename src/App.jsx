import { useCallback, useReducer, useState } from 'react'
import {
  BOXES,
  BottomBar,
  Button,
  CardBack,
  EmptyCard,
  Footer,
  NationCard,
  Progress,
  Screen,
  ToastRegion,
  TopBar,
} from './design-system'
import { Deck, shuffleDeck } from './game/deck.js'
import { deckReducer, hasProgress, initDeckState } from './game/deckReducer.js'

const TOTAL = Deck.length

// Texto que anuncia la región viva al cambiar la carta (la carta se remonta para animar).
function announcement(card) {
  if (card.status === 'nation') {
    const box = BOXES[card.nation.box]?.label
    return `Nation drawn: ${card.nation.name}${box ? `, ${box} box` : ''}`
  }
  if (card.status === 'empty') return 'Deck exhausted'
  return ''
}

function App() {
  const [state, dispatch] = useReducer(deckReducer, Deck, (deck) => initDeckState(shuffleDeck(deck)))
  const [toast, setToast] = useState(null)
  const { card, deck } = state
  const exhausted = card.status === 'empty'

  const dismissToast = useCallback(() => setToast(null), [])

  const draw = () => {
    setToast(null)
    dispatch({ type: 'draw' })
  }

  // El azar queda fuera del reducer: el mazo barajado viaja en la acción.
  const reshuffle = () => {
    // Hay algo que deshacer si se pierde progreso o si un barajado anterior todavía se puede deshacer.
    const undoable = hasProgress(state, TOTAL) || state.previous !== null
    dispatch({ type: 'shuffle', deck: shuffleDeck(Deck) })
    setToast(
      undoable
        ? {
            id: Date.now(),
            icon: 'shuffle',
            message: 'Deck reshuffled',
            actionLabel: 'Undo',
            onAction: () => dispatch({ type: 'undoShuffle' }),
          }
        : { id: Date.now(), icon: 'shuffle', message: 'Deck reshuffled' },
    )
  }

  return (
    <Screen
      topBar={<TopBar />}
      toast={<ToastRegion toast={toast} onDismiss={dismissToast} />}
      bottomBar={
        <BottomBar>
          {/* Con el mazo agotado, la acción principal pasa a ser barajar (mismo botón: el foco no se pierde). */}
          {!exhausted && <Button variant="secondary" icon="shuffle" label="Reshuffle" onClick={reshuffle} />}
          <Button variant="primary" block onClick={exhausted ? reshuffle : draw}>
            {exhausted ? 'Reshuffle deck' : 'Draw nation'}
          </Button>
        </BottomBar>
      }
    >
      <h1 className="type-title-l">Draw a nation</h1>
      <Progress left={deck.length} total={TOTAL} />

      {card.status === 'back' && <CardBack label="Shuffled deck: no nation drawn yet" />}
      {card.status === 'nation' && (
        <NationCard key={card.nation.id} name={card.nation.name} box={card.nation.box} revealing />
      )}
      {card.status === 'empty' && (
        <EmptyCard title="Deck exhausted">Every nation in this deck has been dealt. Reshuffle to start again.</EmptyCard>
      )}

      <p className="h-sr" role="status">
        {announcement(card)}
      </p>

      <Footer />
    </Screen>
  )
}

export default App
