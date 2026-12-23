import Icon from '../icons/Icon.jsx'
import './PlayerRow.css'

// Un jugador y lo que le tocó (`children`: NationRow y sus acciones).
export default function PlayerRow({ name, headingLevel = 2, children }) {
  const Heading = `h${headingLevel}`
  return (
    <section className="h-player">
      <div className="h-player__head">
        <Icon name="player" size={20} />
        <Heading className="h-player__name type-body-strong">{name}</Heading>
      </div>
      {children}
    </section>
  )
}
