import { useCallback, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import {
  AGGRESSION,
  BOXES,
  BottomBar,
  Button,
  CardBack,
  CardSlot,
  EmptyCard,
  FilterSummary,
  NationCard,
  Progress,
  Screen,
  ScreenTitle,
  ToastRegion,
  TopBar,
  complexityText,
} from '../design-system'
import FiltersSheet from '../filters/FiltersSheet.jsx'
import { matchingNations, sameFilters, sameNations } from '../filters/filters.js'
import { filtersSummary } from '../filters/filtersText.js'
import { shuffleDeck, specialExhaust } from '../game/deck.js'
import { deckReducer } from '../game/deckReducer.js'
import { createTapGuard, preventKeyRepeat } from '../game/tapGuard.js'
import SetupSheet from '../setup/SetupSheet.jsx'
import { hasSpecialSetup } from '../setup/setupSteps.js'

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
      hasSpecialSetup(card.nation) && 'special setup',
    ]
      .filter(Boolean)
      .join(', ')
  }
  if (card.status === 'empty') return 'Deck exhausted'
  return ''
}

// La carta visible: dorso, nación o mazo agotado.
function DrawnCard({ card, exhaust, onSetup }) {
  if (card.status === 'back') return <CardBack label="Shuffled deck: no nation drawn yet" />
  if (card.status === 'empty') {
    return (
      <EmptyCard title="Deck exhausted">Every nation in this deck has been dealt. Reshuffle to start again.</EmptyCard>
    )
  }
  const { name, box, complexity, aggression, tradeRoutes } = card.nation
  return (
    <NationCard
      name={name}
      box={box}
      complexity={complexity}
      aggression={aggression}
      tradeRoutes={tradeRoutes}
      exhaustTokens={exhaust?.tokens}
      usualExhaustTokens={exhaust?.usual}
      onSetup={hasSpecialSetup(card.nation) ? onSetup : undefined}
    />
  )
}

// Portada: sortea una nación por vez. El mazo (`state`, `dispatch`) vive en App para conservarlo al ir
// a otra pantalla. Arriba, la entrada a la partida entre varios.
export default function DrawScreen({
  state,
  dispatch,
  saved,
  toast,
  setToast,
  hasGame,
  onPlayers,
  onResume,
  focusTitle,
}) {
  // La carta que estaba a la vista al robar: gira y del otro lado aparece la nueva. Solo giran los
  // robos de una nación; barajar, deshacer y el mazo agotado cambian la carta sin girar.
  const [leaving, setLeaving] = useState(null)
  const [sheet, setSheet] = useState(null) // null | 'filters' | 'about' | 'setup'
  // Un solo guardián para el botón principal: al agotarse el mazo, el mismo botón pasa a barajar,
  // así un doble toque sobre la última carta no baraja sin querer.
  const [allowPrimaryTap] = useState(() => createTapGuard())
  const { card, deck, total, filters } = state
  const exhaust = card.status === 'nation' ? specialExhaust(card.nation, filters) : null
  const exhausted = card.status === 'empty'

  const dismissToast = useCallback(() => setToast(null), [setToast])
  const closeSheet = useCallback(() => setSheet(null), [])
  const openSetup = useCallback(() => setSheet('setup'), [])

  const draw = () => {
    if (!toast?.keepOnDraw) setToast(null)
    setLeaving(deck.length > 0 ? { card, exhaust } : null)
    dispatch({ type: 'draw' })
  }

  // El azar queda fuera del reducer: el mazo barajado viaja en la acción.
  const shuffleWith = (nextFilters, message) => {
    const action = {
      type: 'shuffle',
      deck: shuffleDeck(matchingNations(nextFilters)),
      filters: nextFilters,
    }
    // El reducer decide si queda algo que deshacer (es puro: se puede consultar antes de despachar).
    const undoable = deckReducer(state, action).previous !== null
    dispatch(action)
    setLeaving(null)
    setToast(
      undoable
        ? {
            id: Date.now(),
            icon: 'shuffle',
            message,
            actionLabel: 'Undo',
            onAction: () => {
              setLeaving(null)
              dispatch({ type: 'undoShuffle' })
            },
          }
        : { id: Date.now(), icon: 'shuffle', message },
    )
  }

  const reshuffle = () => shuffleWith(filters, 'Deck reshuffled')

  // Rebaraja solo si cambian las naciones; el "Undo" del toast devuelve la partida y los filtros.
  const applyFilters = (next) => {
    setSheet(null)
    if (sameFilters(filters, next)) return
    if (sameNations(filters, next)) {
      if (!toast?.keepOnDraw) setToast(null)
      dispatch({ type: 'setFilters', filters: next })
    } else {
      shuffleWith(next, 'Filters applied. Deck reshuffled')
    }
  }

  const clearSaved = () => {
    setLeaving(null)
    saved.clear()
  }

  const primaryAction = () => {
    if (!allowPrimaryTap()) return
    if (exhausted) reshuffle()
    else draw()
  }

  return (
    <Screen
      topBar={
        <TopBar>
          {hasGame ? (
            <Button variant="text" onClick={onResume}>
              Resume game
            </Button>
          ) : (
            <Button variant="text" icon="player" onClick={onPlayers}>
              Players
            </Button>
          )}
          <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={() => setSheet('about')} />
        </TopBar>
      }
      toast={<ToastRegion toast={toast} onDismiss={dismissToast} paused={sheet !== null} raised />}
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
      <ScreenTitle focusOnMount={focusTitle}>Draw a nation</ScreenTitle>
      <Progress left={deck.length} total={total} />

      {/* Ocupa el alto libre: "Filters" queda siempre abajo, sobre la barra, y no se mueve entre cartas. */}
      <CardSlot flipKey={card.nation?.id} leaving={leaving && <DrawnCard {...leaving} onSetup={openSetup} />}>
        <DrawnCard key={card.nation?.id ?? card.status} card={card} exhaust={exhaust} onSetup={openSetup} />
      </CardSlot>

      <FilterSummary
        label="Filters"
        action="Change"
        summary={filtersSummary(filters)}
        onClick={() => setSheet('filters')}
      />

      <p className="h-sr" role="status">
        {announcement(card, exhaust)}
      </p>

      {sheet === 'filters' && <FiltersSheet filters={filters} onApply={applyFilters} onClose={closeSheet} />}
      {sheet === 'setup' && card.status === 'nation' && (
        <SetupSheet nation={card.nation} filters={filters} onClose={closeSheet} />
      )}
      {sheet === 'about' && <AboutSheet saved={{ ...saved, clear: clearSaved }} onClose={closeSheet} />}
    </Screen>
  )
}
