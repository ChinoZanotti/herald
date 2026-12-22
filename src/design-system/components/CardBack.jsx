import './NationCard.css'

// Dorso de carta (diseño propio de Herald): mazo barajado, nación todavía sin revelar.
export default function CardBack({ label = 'Unrevealed nation' }) {
  return <div className="h-card h-card--back" role="img" aria-label={label} />
}
