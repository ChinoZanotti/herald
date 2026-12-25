import { useCallback, useRef, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import {
  AGGRESSION,
  BOXES,
  BottomBar,
  Button,
  CardBack,
  CardSlot,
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
import { LONG_TOAST_MS, makeToast } from '../toast.js'
import { preventKeyRepeat } from '../game/tapGuard.js'
import AppNotice from '../pwa/AppNotice.jsx'
import SetupSheet from '../setup/SetupSheet.jsx'
import { hasSpecialSetup } from '../setup/setupSteps.js'

// Texto que anuncia la región viva al cambiar la carta (la carta se remonta para animar).
function announcement(card, exhaust, last) {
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
      last && 'last nation in the deck',
    ]
      .filter(Boolean)
      .join(', ')
  }
  return ''
}

// La carta visible: dorso o nación.
function DrawnCard({ card, exhaust, onSetup }) {
  if (card.status === 'back') return <CardBack label="Shuffled deck: no nation drawn yet" />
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
// a otra pantalla. Arriba, la entrada a las partidas, con lo que esté en curso.
export default function DrawScreen({
  state,
  dispatch,
  saved,
  toast,
  setToast,
  allowTap,
  onPlayers,
  focusTitle,
}) {
  // La carta que estaba a la vista al robar: gira y del otro lado aparece la nueva. Solo giran los
  // robos de una nación; barajar y deshacer cambian la carta sin girar.
  const [leaving, setLeaving] = useState(null)
  const [sheet, setSheet] = useState(null) // null | 'filters' | 'about' | 'setup'
  const title = useRef(null)
  const [stepsOpen, setStepsOpen] = useState(false)
  const { card, deck, total, filters } = state
  const exhaust = card.status === 'nation' ? specialExhaust(card.nation, filters) : null
  const exhausted = deck.length === 0

  const dismissToast = useCallback(() => setToast(null), [setToast])
  const closeSheet = useCallback(() => setSheet(null), [])
  const openSetup = useCallback(() => setSheet('setup'), [])

  const draw = () => {
    if (!toast?.keepOnDraw) setToast(null)
    setLeaving({ card, exhaust })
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
        ? makeToast({
            icon: 'shuffle',
            message,
            duration: LONG_TOAST_MS,
            ofDeck: true, // un cambio de la partida en otra pestaña no lo quita
            actionLabel: 'Undo',
            onAction: () => {
              setLeaving(null)
              dispatch({ type: 'undoShuffle' })
            },
          })
        : makeToast({ icon: 'shuffle', message }),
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

  // Al robar la última, el mismo botón pasa a barajar: un doble toque no baraja sin querer.
  const primaryAction = () => {
    if (!allowTap()) return
    if (exhausted) reshuffle()
    else draw()
  }

  return (
    <Screen
      topBar={
        <TopBar>
          <Button variant="text" icon="player" onClick={onPlayers}>
            Players
          </Button>
          <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={() => setSheet('about')} />
        </TopBar>
      }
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
      <AppNotice
        playing={saved.playing}
        onGone={() => title.current?.focus()}
        onStepsChange={setStepsOpen}
      />
      <ScreenTitle ref={title} focusOnMount={focusTitle}>Draw a nation</ScreenTitle>
      <Progress left={deck.length} total={total} />

      {/* Ocupa el alto libre: "Filters" queda siempre abajo, sobre la barra, y no se mueve entre cartas. */}
      <CardSlot flipKey={card.nation?.id} leaving={leaving && <DrawnCard {...leaving} onSetup={openSetup} />}>
        <DrawnCard key={card.nation?.id ?? card.status} card={card} exhaust={exhaust} onSetup={openSetup} />
      </CardSlot>

      <ToastRegion inContent toast={toast} onDismiss={dismissToast} paused={sheet !== null || stepsOpen} />
      <FilterSummary
        label="Filters"
        action="Change"
        summary={filtersSummary(filters)}
        onClick={() => setSheet('filters')}
      />

      <p className="h-sr" role="status">
        {announcement(card, exhaust, exhausted)}
      </p>

      {sheet === 'filters' && <FiltersSheet filters={filters} onApply={applyFilters} onClose={closeSheet} />}
      {sheet === 'setup' && card.status === 'nation' && (
        <SetupSheet nation={card.nation} filters={filters} onClose={closeSheet} />
      )}
      {sheet === 'about' && <AboutSheet saved={{ ...saved, clear: clearSaved }} onClose={closeSheet} />}
    </Screen>
  )
}
