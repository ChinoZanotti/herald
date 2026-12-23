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
  Switch,
  ToastRegion,
  TopBar,
  complexityText,
} from './design-system'
import { Deck, playableNations, shuffleDeck, specialExhaust } from './game/deck.js'
import { deckReducer, initDeckState } from './game/deckReducer.js'
import { createTapGuard, preventKeyRepeat } from './game/tapGuard.js'

const TRADE_ROUTES_COUNT = Deck.filter((nation) => nation.tradeRoutes).length

// Texto que anuncia la región viva al cambiar la carta (la carta se remonta para animar).
function announcement(card, exhaust) {
  if (card.status === 'nation') {
    const { name, box, complexity, aggression, tradeRoutes } = card.nation
    return [
      `Nation drawn: ${name}`,
      `${BOXES[box].label} box`,
      `complexity ${complexityText(complexity)}`,
      `aggression ${AGGRESSION[aggression].label}`,
      tradeRoutes && 'requires Trade Routes',
      exhaust && `${exhaust.tokens} Exhaust tokens, not ${exhaust.usual}`,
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
  const { card, deck, total, tradeRoutes } = state
  // Cambiar Trade Routes rebaraja, así que la carta visible siempre corresponde al filtro actual.
  const exhaust = card.status === 'nation' ? specialExhaust(card.nation, { tradeRoutes }) : null
  const exhausted = card.status === 'empty'

  const dismissToast = useCallback(() => setToast(null), [])

  const draw = () => {
    setToast(null)
    dispatch({ type: 'draw' })
  }

  // El azar queda fuera del reducer: el mazo barajado viaja en la acción.
  const shuffleWith = (nextTradeRoutes, message) => {
    const action = {
      type: 'shuffle',
      deck: shuffleDeck(playableNations({ tradeRoutes: nextTradeRoutes })),
      tradeRoutes: nextTradeRoutes,
    }
    // El reducer decide si queda algo que deshacer (es puro: se puede consultar antes de despachar).
    const undoable = deckReducer(state, action).previous !== null
    dispatch(action)
    setToast(
      undoable
        ? {
            id: Date.now(),
            icon: 'shuffle',
            message,
            actionLabel: 'Undo',
            onAction: () => dispatch({ type: 'undoShuffle' }),
          }
        : { id: Date.now(), icon: 'shuffle', message },
    )
  }

  const reshuffle = () => shuffleWith(tradeRoutes, 'Deck reshuffled')

  // Cambiar el filtro rearma el mazo; el "Undo" del toast devuelve la partida y el filtro.
  const changeTradeRoutes = (next) =>
    shuffleWith(next, next ? 'Trade Routes on. Deck reshuffled' : 'Trade Routes off. Deck reshuffled')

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
      <Progress left={deck.length} total={total} />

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
            exhaustTokens={exhaust?.tokens}
            usualExhaustTokens={exhaust?.usual}
            revealing
          />
        )}
        {card.status === 'empty' && (
          <EmptyCard title="Deck exhausted">Every nation in this deck has been dealt. Reshuffle to start again.</EmptyCard>
        )}
      </CardSlot>

      <p className="h-sr" role="status">
        {announcement(card, exhaust)}
      </p>

      <Switch
        label="Trade Routes"
        description={`Adds ${TRADE_ROUTES_COUNT} nations`}
        checked={tradeRoutes}
        onChange={changeTradeRoutes}
        onKeyDown={preventKeyRepeat}
      />

      <Footer />
    </Screen>
  )
}

export default App
