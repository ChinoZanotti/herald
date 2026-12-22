import Icon from '../icons/Icon.jsx'
import './NationCard.css'

// Estado de carta vacía (p. ej. mazo agotado): ícono, título, explicación y una acción opcional.
export default function EmptyCard({ icon = 'shuffle', title, children, action, headingLevel = 2 }) {
  const Heading = `h${headingLevel}`
  return (
    <article className="h-card h-card--empty">
      <Icon name={icon} size={40} />
      <Heading className="type-title">{title}</Heading>
      {children && <p className="h-muted type-small">{children}</p>}
      {action}
    </article>
  )
}
