import Icon from '../icons/Icon.jsx'
import Badge from './Badge.jsx'
import './PlayerRow.css'

// Un jugador y lo que le tocó (`children`: NationRow y sus acciones). `first`: es quien empieza.
export default function PlayerRow({ name, first = false, headingLevel = 2, children }) {
  const Heading = `h${headingLevel}`
  return (
    <section className="h-player">
      <div className="h-player__head">
        <Icon name="player" size={20} />
        <Heading className="h-player__name type-body-strong">{name}</Heading>
        {first && <Badge icon="first-player">First player</Badge>}
      </div>
      {children}
    </section>
  )
}
