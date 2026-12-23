import Icon from '../icons/Icon.jsx'
import { useRoomy } from './useRoomy.js'
import './NationCard.css'

// Estado de carta vacía (p. ej. mazo agotado): ícono, título, explicación y una acción opcional.
export default function EmptyCard({ icon = 'shuffle', title, children, action, headingLevel = 2 }) {
  const [ref, roomy] = useRoomy()
  const Heading = `h${headingLevel}`
  return (
    <article ref={ref} className={`h-card h-card--empty${roomy ? ' h-card--roomy' : ''}`}>
      <Icon name={icon} size={roomy ? 48 : 40} />
      <Heading className={roomy ? 'type-title-l' : 'type-title'}>{title}</Heading>
      {children && <p className={`h-muted ${roomy ? 'type-body' : 'type-small'}`}>{children}</p>}
      {action}
    </article>
  )
}
