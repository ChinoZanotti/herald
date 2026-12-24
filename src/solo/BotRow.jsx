import { Button, NationRow, PlayerRow } from '../design-system'
import { preventKeyRepeat } from '../game/tapGuard.js'
import { hasBotSetup } from '../setup/botSetup.js'

// La nación del Bot, con "Redraw" (`redraw`: lo propio de ese botón) y "Bot setup" si cambia su preparación.
// Sin complejidad ni tokens de Exhaust: el Bot no los usa.
export default function BotRow({ bot, reveal, redraw, onSetup }) {
  return (
    <PlayerRow
      name="Bot"
      icon="bot"
      actions={
        <>
          <Button icon="redraw" label="Redraw for the Bot" onKeyDown={preventKeyRepeat} {...redraw}>
            Redraw
          </Button>
          {hasBotSetup(bot) && (
            <Button icon="setup" aria-haspopup="dialog" onClick={onSetup}>
              Bot setup
            </Button>
          )}
        </>
      }
    >
      <NationRow
        key={bot.id}
        reveal={reveal}
        name={bot.name}
        box={bot.box}
        aggression={bot.aggression}
        tradeRoutes={bot.tradeRoutes}
      />
    </PlayerRow>
  )
}
