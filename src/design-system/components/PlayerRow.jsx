import Icon from '../icons/Icon.jsx'
import Badge from './Badge.jsx'
import './PlayerRow.css'

// Un jugador, o el Bot (`icon`), y lo que le tocó (`children`: NationRow). `first`: es quien empieza. `actions`:
// botones debajo, que comparten el renglón si entran.
export default function PlayerRow({ name, icon = 'player', first = false, headingLevel = 2, actions, children }) {
  const Heading = `h${headingLevel}`
  return (
    <section className="h-player">
      <div className="h-player__head">
        <Icon name={icon} size={20} />
        <Heading className="h-player__name type-body-strong">{name}</Heading>
        {first && <Badge icon="first-player">First player</Badge>}
      </div>
      {children}
      {actions && <div className="h-player__actions">{actions}</div>}
    </section>
  )
}
