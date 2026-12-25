import { BottomSheet, Callout, Steps } from '../design-system'
import { iosDevice } from './pwa.js'

// "•••" se leería como viñetas.
const IN_THE_BAR = (
  <>
    It is in the browser bar, or inside its <span aria-hidden="true">•••</span>
    <span className="h-sr">More</span> menu.
  </>
)
const STEPS = [
  { title: 'Tap Share', icon: 'ios-share', text: IN_THE_BAR },
  { title: 'Choose “Add to Home Screen”', text: 'Scroll down if you do not see it.' },
  { title: 'Tap “Add”', text: 'Open Herald from its new icon.' },
]

// En iPhone y iPad no hay botón para instalar: solo se pueden explicar los pasos. Ahí la app instalada no ve lo que
// guardó el navegador; `playing` dice si hay una partida o una campaña que perdería de vista.
export default function InstallSheet({ playing, onClose }) {
  const device = iosDevice() ?? 'iPhone'
  return (
    <BottomSheet title={`Install on ${device}`} onClose={onClose}>
      <Steps items={STEPS} />
      {playing && (
        <Callout title="The new app starts empty">
          {`On ${device} it cannot read what this browser saved. Finish your game and campaign here.`}
        </Callout>
      )}
    </BottomSheet>
  )
}
