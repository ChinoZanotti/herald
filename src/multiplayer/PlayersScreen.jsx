import { useCallback, useEffect, useRef, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import { NATIONS_NEEDED, campaignPhase, missingForCampaign } from '../campaign/campaign.js'
import {
  BottomBar,
  Button,
  Callout,
  FilterSummary,
  Screen,
  ScreenTitle,
  SegmentedControl,
  Stepper,
  TextField,
  ToastRegion,
  TopBar,
} from '../design-system'
import FiltersSheet from '../filters/FiltersSheet.jsx'
import { filtersSummary } from '../filters/filtersText.js'
import { preventKeyRepeat } from '../game/tapGuard.js'
import DifficultySheet from '../solo/DifficultySheet.jsx'
import { CAMPAIGN_DIFFICULTIES, SUPREME_RULER, difficultySummary } from '../solo/difficulty.js'
import {
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  MIN_PLAYERS,
  defaultName,
  missingNations,
  playerName,
  repeatedNames,
} from './game.js'
import InProgress from './InProgress.jsx'

const EACH_OPTIONS = [
  { value: 1, label: '1' },
  { value: 2, label: '2, pick one' },
]

const MODE_OPTIONS = [
  { value: 'solo', label: 'Solo' },
  { value: 'practice', label: 'Practice' },
  { value: 'campaign', label: 'Campaign' },
]
const MODE_TEXT = {
  solo: 'Play against a Bot with its own nation.',
  practice: 'Learn a nation in up to 12 turns, with no Bot.',
  campaign: 'Win 5 linked solo games before you lose 4.',
}

// Preparar una partida: cuántos juegan, sus nombres (opcionales) o, con 1, el modo y la dificultad; cuántas
// naciones recibe cada uno y cuáles entran. Los cambios quedan en `config` aunque se salga; el reparto anterior, si había, se
// reemplaza recién con "Deal nations". Arriba, lo que está
// en curso para retomarlo: `game` y `campaign`, o null. Mientras haya una campaña no se puede empezar otra.
export default function PlayersScreen({
  config,
  game,
  campaign,
  saved,
  toast,
  onDismissToast,
  onChange,
  onDeal,
  onResumeGame,
  onStartCampaign,
  onResumeCampaign,
  onBack,
}) {
  const [sheet, setSheet] = useState(null) // null | 'filters' | 'difficulty' | 'about'
  const closeSheet = useCallback(() => setSheet(null), [])
  const alone = config.count === 1
  const solo = alone && config.mode === 'solo'
  const inCampaign = alone && config.mode === 'campaign'
  const ongoing = inCampaign && campaign !== null
  const needed = inCampaign ? missingForCampaign(config.filters) : missingNations(config)
  const missing = ongoing ? 0 : needed
  const primary = useRef(null)
  const applied = useRef(false)
  const fields = useRef([])
  // Índice del nombre que se está escribiendo: ni él ni el que coincida se marcan hasta terminar.
  const [typing, setTyping] = useState(null)
  const repeated = repeatedNames(config)
  const shown = (index) => playerName(config.names, index).toLowerCase()
  const hasError = (index) => repeated.includes(index) && (typing === null || shown(index) !== shown(typing))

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

  const rename = (index, name) => {
    setTyping(index)
    // `maxLength` es del navegador; un nombre más largo se descartaría al recargar.
    const next = name.slice(0, MAX_NAME_LENGTH)
    onChange({ ...config, names: config.names.map((current, i) => (i === index ? next : current)) })
  }

  // Enter pasa al nombre siguiente; en el último cierra el teclado.
  const nextField = (e, index) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    e.preventDefault()
    if (index < config.count - 1) fields.current[index + 1].focus()
    else e.currentTarget.blur()
  }

  const drawLabel = config.each === 1 && !solo ? 'Draw nation' : 'Draw nations'
  const dealLabel = alone ? drawLabel : 'Deal nations'
  const difficultyKey = inCampaign ? 'campaignDifficulty' : 'difficulty'
  const level = config[difficultyKey]
  const supreme = level === SUPREME_RULER
  const difficultyTitle = inCampaign && !supreme ? 'First difficulty' : 'Difficulty'
  const levelNote = supreme ? 'Every game at this level.' : 'Goes up one level after each win, up to Overlord.'
  const missingWhy = {
    solo: ' (the Bot needs one too)',
    campaign: ` (a campaign needs ${NATIONS_NEEDED})`,
  }
  const phase = ongoing && campaignPhase(campaign)

  // Con un nombre repetido no reparte: lleva al campo que hay que corregir.
  const deal = () => {
    if (repeated.length === 0) {
      onDeal()
      return
    }
    setTyping(null)
    fields.current[repeated[0]].focus()
  }

  return (
    <Screen
      toastSpace
      toast={<ToastRegion toast={toast} onDismiss={onDismissToast} paused={sheet !== null} />}
      topBar={
        <TopBar onBack={onBack}>
          <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={() => setSheet('about')} />
        </TopBar>
      }
      bottomBar={
        <BottomBar note={missing > 0 ? `Not enough nations: ${missing} more needed${alone ? (missingWhy[config.mode] ?? '') : ''}` : ''}>
          {/* Sin naciones suficientes, la acción principal es la que lo resuelve. */}
          {ongoing && (
            <Button key="resume" variant="primary" block onClick={onResumeCampaign} onKeyDown={preventKeyRepeat}>
              {phase === 'play' || phase === 'pick' ? 'Resume campaign' : 'See campaign'}
            </Button>
          )}
          {!ongoing && missing > 0 && (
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
          )}
          {!ongoing && missing === 0 && (
            <Button
              key="deal"
              ref={primary}
              variant="primary"
              block
              onClick={inCampaign ? onStartCampaign : deal}
              onKeyDown={preventKeyRepeat}
            >
              {inCampaign ? 'Start campaign' : dealLabel}
            </Button>
          )}
        </BottomBar>
      }
    >
      <ScreenTitle focusOnMount documentTitle="Players &amp; nations">
        Players &amp; nations
      </ScreenTitle>
      {(game || campaign) && (
        <>
          <InProgress
            game={game}
            names={config.names}
            campaign={campaign}
            onResumeGame={onResumeGame}
            onResumeCampaign={onResumeCampaign}
          />
          <div>
            <h2 className="type-body-strong">New game</h2>
            {/* La campaña va aparte: empezarla no toca la partida. */}
            {game && !inCampaign && <p className="h-muted type-small">Starting it replaces your current game.</p>}
          </div>
        </>
      )}
      <Stepper
        label="Players"
        unit={alone ? 'player' : 'players'}
        value={config.count}
        min={MIN_PLAYERS}
        max={MAX_PLAYERS}
        onChange={(count) => onChange({ ...config, count })}
        removeLabel="Remove player"
        addLabel="Add player"
      />
      <div className="h-stack">
        {alone && (
          <SegmentedControl
            legend="Mode"
            options={MODE_OPTIONS}
            value={config.mode}
            onChange={(mode) => onChange({ ...config, mode })}
          />
        )}
        {/* Siempre montada: al bajar a 1 jugador se anuncia que cambia el modo. */}
        <p className="h-muted type-small" role="status">
          <span>{alone ? MODE_TEXT[config.mode] : 'Set 1 player for Solo, Practice or Campaign.'}</span>
        </p>
      </div>
      {!alone && (
        <div className="h-stack">
          {config.names.slice(0, config.count).map((name, index) => (
            <TextField
              key={index}
              ref={(node) => {
                fields.current[index] = node
              }}
              label={`${defaultName(index)} name`}
              placeholder={defaultName(index)}
              value={name}
              maxLength={MAX_NAME_LENGTH}
              autoComplete="off"
              autoCapitalize="words"
              autoCorrect="off"
              enterKeyHint={index < config.count - 1 ? 'next' : 'done'}
              spellCheck={false}
              error={hasError(index) ? 'That name is already taken.' : undefined}
              onChange={(next) => rename(index, next)}
              onBlur={() => setTyping(null)}
              onKeyDown={(e) => nextField(e, index)}
            />
          ))}
        </div>
      )}
      {ongoing ? (
        <Callout title="One campaign at a time">To start another campaign, end this one first.</Callout>
      ) : (
        <>
          <SegmentedControl
            legend={alone ? 'Nations to draw for you' : 'Nations per player'}
            options={EACH_OPTIONS}
            value={config.each}
            onChange={(each) => onChange({ ...config, each })}
          />
          {(solo || inCampaign) && (
            <FilterSummary
              label={difficultyTitle}
              action="Change"
              summary={[
                ...difficultySummary(level),
                ...(inCampaign ? [levelNote] : []),
              ]}
              onClick={() => setSheet('difficulty')}
            />
          )}
          <FilterSummary
            label="Filters"
            action="Change"
            summary={[...filtersSummary(config.filters), ...(inCampaign ? ['For the whole campaign.'] : [])]}
            onClick={() => setSheet('filters')}
          />
        </>
      )}
      {alone && config.mode === 'practice' && (
        <Callout title="New to the game?">
          Nations with complexity 1 or 2 are easier to learn. You can set that in Filters.
        </Callout>
      )}

      {sheet === 'filters' && (
        <FiltersSheet filters={config.filters} reshuffles={false} onApply={applyFilters} onClose={closeSheet} />
      )}
      {sheet === 'difficulty' && (
        <DifficultySheet
          title={inCampaign ? 'Campaign difficulty' : 'Difficulty'}
          levels={inCampaign ? CAMPAIGN_DIFFICULTIES : undefined}
          value={level}
          onApply={(next) => {
            closeSheet()
            onChange({ ...config, [difficultyKey]: next })
          }}
          onClose={closeSheet}
        />
      )}
      {sheet === 'about' && <AboutSheet saved={saved} onClose={closeSheet} />}
    </Screen>
  )
}
