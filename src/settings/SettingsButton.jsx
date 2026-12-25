import { Button } from '../design-system'

// Entrada a Settings, en la barra de arriba de todas las pantallas. Es una sola, y About está adentro: con dos
// botones la barra no entra en un renglón en las pantallas más angostas.
export default function SettingsButton({ onClick }) {
  return <Button variant="icon" icon="settings" label="Settings" onClick={onClick} />
}
