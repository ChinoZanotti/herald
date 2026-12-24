import { BottomSheet, List } from '../design-system'
import { botSetupSteps } from '../setup/botSetup.js'

// Qué cambia al preparar al Bot con esta nación. Se abre desde "Bot setup", en su carta.
export default function BotSetupSheet({ bot, onClose }) {
  return (
    <BottomSheet title={`Bot setup: ${bot.name}`} onClose={onClose}>
      <p className="h-muted type-small">For the Bot only. Set up the rest of the Bot as usual.</p>
      <List items={botSetupSteps(bot)} />
    </BottomSheet>
  )
}
