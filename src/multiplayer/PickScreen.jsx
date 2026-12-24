import { useCallback, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import {
  BottomBar,
  Button,
  Callout,
  NationChoices,
  Screen,
  ScreenTitle,
  ToastRegion,
  TopBar,
} from '../design-system'
import { specialExhaust } from '../game/deck.js'
import { preventKeyRepeat } from '../game/tapGuard.js'
import { hasSpecialSetup } from '../setup/setupSteps.js'
import EndGame from './EndGame.jsx'
import { tableNames } from './game.js'

// Turno de un jugador para elegir entre las naciones que le tocaron. Van de a uno, pasándose el
// teléfono. En la campaña no hay `onPlayers`: Atrás ya vuelve ahí. App la monta de nuevo para cada jugador: empieza sin nada elegido y con el foco en el título.
export default function PickScreen({
  game,
  names,
  index,
  saved,
  toast,
  onDismissToast,
  onPick,
  onPlayers,
  onEnd,
  onBack,
}) {
  const [picked, setPicked] = useState(null)
  const [aboutOpen, setAboutOpen] = useState(false)
  const closeAbout = useCallback(() => setAboutOpen(false), [])
  const total = game.players.length
  const othersLeft = game.players.some(({ nation }, i) => i !== index && nation === null)
  const alone = total === 1
  const title = alone ? 'Pick your nation' : `${tableNames({ count: total, names })[index]}, pick one`
  const nations = game.players[index].options.map((nation) => {
    const exhaust = specialExhaust(nation, game.filters)
    return {
      ...nation,
      exhaustTokens: exhaust?.tokens,
      usualExhaustTokens: exhaust?.usual,
      specialSetup: hasSpecialSetup(nation),
    }
  })

  return (
    <Screen
      toastSpace
      topBar={
        <TopBar onBack={onBack}>
          <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={() => setAboutOpen(true)} />
        </TopBar>
      }
      toast={<ToastRegion toast={toast} onDismiss={onDismissToast} paused={aboutOpen} />}
      bottomBar={
        <BottomBar wrap>
          {onPlayers && (
            <Button icon="player" onClick={onPlayers}>
              Players
            </Button>
          )}
          <Button
            variant="primary"
            block
            disabled={picked === null}
            onClick={() => onPick(picked)}
            onKeyDown={preventKeyRepeat}
          >
            Confirm choice
          </Button>
        </BottomBar>
      }
    >
      <ScreenTitle focusOnMount documentTitle={title}>
        {title}
      </ScreenTitle>
      {!alone && (
        <Callout title={`Player ${index + 1} of ${total}`}>
          {othersLeft ? 'Pass the phone after you confirm.' : 'Everyone else has picked.'}
        </Callout>
      )}
      {game.mode === 'solo' && (
        <p className="h-muted type-small">The Bot’s nation is on the next screen.</p>
      )}
      {game.mode === 'campaign' && (
        <p className="h-muted type-small">You play it for the whole campaign.</p>
      )}
      <NationChoices legend="Pick your nation" nations={nations} value={picked} onChange={setPicked} />
      <EndGame
        label={game.mode === 'campaign' ? 'End campaign' : undefined}
        onEnd={onEnd}
        hint={alone ? 'Settings are kept.' : undefined}
      />

      {aboutOpen && <AboutSheet saved={saved} onClose={closeAbout} />}
    </Screen>
  )
}
