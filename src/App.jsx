import { useCallback, useReducer, useState } from 'react'
import {
  AGGRESSION,
  BOXES,
  BottomBar,
  Button,
  CardBack,
  CardSlot,
  EmptyCard,
  Footer,
  NationCard,
  Progress,
  Screen,
  ToastRegion,
  TopBar,
  complexityText,
} from './design-system'
import { Deck, shuffleDeck } from './game/deck.js'
import { deckReducer, hasProgress, initDeckState } from './game/deckReducer.js'
import { createTapGuard, preventKeyRepeat } from './game/tapGuard.js'

const TOTAL = Deck.length

// Texto que anuncia la región viva al cambiar la carta (la carta se remonta para animar).
function announcement(card) {
  if (card.status === 'nation') {
    const { name, box, complexity, aggression, tradeRoutes, exhaustTokens } = card.nation
    return [
      `Nation drawn: ${name}`,
      `${BOXES[box].label} box`,
      `complexity ${complexityText(complexity)}`,
      `aggression ${AGGRESSION[aggression].label}`,
      tradeRoutes && 'requires Trade Routes',
      exhaustTokens && `${exhaustTokens} Exhaust tokens, not 5`,
    ]
      .filter(Boolean)
      .join(', ')
  }
  if (card.status === 'empty') return 'Deck exhausted'
  return ''
}

function App() {
  const [state, dispatch] = useReducer(deckReducer, Deck, (deck) => initDeckState(shuffleDeck(deck)))
  const [toast, setToast] = useState(null)
  // Un solo guardián para el botón principal: al agotarse el mazo, el mismo botón pasa a barajar,
  // así un doble toque sobre la última carta no baraja sin querer.
  const [allowPrimaryTap] = useState(() => createTapGuard())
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

  const primaryAction = () => {
    if (!allowPrimaryTap()) return
    if (exhausted) reshuffle()
    else draw()
  }

  return (
    <Screen
      topBar={<TopBar />}
      toast={<ToastRegion toast={toast} onDismiss={dismissToast} />}
      bottomBar={
        <BottomBar>
          {/* Con el mazo agotado, la acción principal pasa a ser barajar (mismo botón: el foco no se pierde). */}
          {!exhausted && <Button variant="secondary" icon="shuffle" label="Reshuffle" onClick={reshuffle} />}
          <Button variant="primary" block onClick={primaryAction} onKeyDown={preventKeyRepeat}>
            {exhausted ? 'Reshuffle deck' : 'Draw nation'}
          </Button>
        </BottomBar>
      }
    >
      <h1 className="type-title-l">Draw a nation</h1>
      <Progress left={deck.length} total={TOTAL} />

      {/* Altura reservada: el pie no salta al pasar del dorso a la carta o a la carta vacía. */}
      <CardSlot>
        {card.status === 'back' && <CardBack label="Shuffled deck: no nation drawn yet" />}
        {card.status === 'nation' && (
          <NationCard
            key={card.nation.id}
            name={card.nation.name}
            box={card.nation.box}
            complexity={card.nation.complexity}
            aggression={card.nation.aggression}
            tradeRoutes={card.nation.tradeRoutes}
            exhaustTokens={card.nation.exhaustTokens}
            revealing
          />
        )}
        {card.status === 'empty' && (
          <EmptyCard title="Deck exhausted">Every nation in this deck has been dealt. Reshuffle to start again.</EmptyCard>
        )}
      </CardSlot>

      <p className="h-sr" role="status">
        {announcement(card)}
      </p>

      <Footer />
    </Screen>
  )
}

export default App
