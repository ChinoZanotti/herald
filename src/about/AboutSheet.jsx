import { BottomSheet } from '../design-system'

// Aviso de app no oficial. Cuando exista la pantalla About, la reemplaza.
export default function AboutSheet({ onClose }) {
  return (
    <BottomSheet title="About" onClose={onClose}>
      <p>
        Herald is an unofficial fan-made tool. Not affiliated with or endorsed by the publisher or designers of
        Imperium.
      </p>
    </BottomSheet>
  )
}
