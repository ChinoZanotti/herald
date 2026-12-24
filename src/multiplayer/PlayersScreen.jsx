import { useCallback, useEffect, useRef, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import {
  BottomBar,
  Button,
  FilterSummary,
  Screen,
  ScreenTitle,
  Stepper,
  TopBar,
} from '../design-system'
import FiltersSheet from '../filters/FiltersSheet.jsx'
import { filtersSummary } from '../filters/filtersText.js'
import { preventKeyRepeat } from '../game/tapGuard.js'
import { MAX_PLAYERS, MIN_PLAYERS, missingNations } from './game.js'

// Preparar una partida: cuántos juegan y con qué naciones. Los cambios quedan en `config` aunque se
// salga; el reparto anterior, si había, se reemplaza recién con "Deal nations".
export default function PlayersScreen({ config, saved, onChange, onDeal, onBack }) {
  const [sheet, setSheet] = useState(null) // null | 'filters' | 'about'
  const closeSheet = useCallback(() => setSheet(null), [])
  const missing = missingNations(config)
  const primary = useRef(null)
  const applied = useRef(false)

  // Si aplicar los filtros reemplazó al botón que abrió el panel, el foco se perdería: pasa al nuevo.
  useEffect(() => {
    if (!applied.current || sheet) return
    applied.current = false
    if (document.activeElement === document.body) primary.current.focus()
  }, [sheet])

  const applyFilters = (filters) => {
    applied.current = true
    setSheet(null)
    onChange({ ...config, filters })
  }

  return (
    <Screen
      topBar={
        <TopBar onBack={onBack}>
          <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={() => setSheet('about')} />
        </TopBar>
      }
      bottomBar={
        <BottomBar note={missing > 0 ? `Not enough nations: ${missing} more needed` : ''}>
          {/* Sin naciones suficientes, la acción principal es la que lo resuelve. */}
          {missing > 0 ? (
            <Button
              key="filters"
              ref={primary}
              variant="primary"
              block
              aria-haspopup="dialog"
              onClick={() => setSheet('filters')}
            >
              Change filters
            </Button>
          ) : (
            <Button key="deal" ref={primary} variant="primary" block onClick={onDeal} onKeyDown={preventKeyRepeat}>
              Deal nations
            </Button>
          )}
        </BottomBar>
      }
    >
      <ScreenTitle focusOnMount documentTitle="Players &amp; nations">
        Players &amp; nations
      </ScreenTitle>
      <Stepper
        label="Players"
        unit="players"
        value={config.count}
        min={MIN_PLAYERS}
        max={MAX_PLAYERS}
        onChange={(count) => onChange({ ...config, count })}
        removeLabel="Remove player"
        addLabel="Add player"
      />
      <FilterSummary
        label="Filters"
        action="Change"
        summary={filtersSummary(config.filters)}
        onClick={() => setSheet('filters')}
      />

      {sheet === 'filters' && (
        <FiltersSheet filters={config.filters} reshuffles={false} onApply={applyFilters} onClose={closeSheet} />
      )}
      {sheet === 'about' && <AboutSheet saved={saved} onClose={closeSheet} />}
    </Screen>
  )
}
