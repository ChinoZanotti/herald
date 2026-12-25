import { BottomSheet, List } from '../design-system'
import { setupSteps } from './setupSteps.js'

// Qué cambia al preparar la partida con esta nación. Se abre desde "Special setup", en la carta.
export default function SetupSheet({ nation, filters, onClose }) {
  return (
    <BottomSheet title={`${nation.name} setup`} onClose={onClose}>
      <List gameTerms items={setupSteps(nation, filters)} />
    </BottomSheet>
  )
}
