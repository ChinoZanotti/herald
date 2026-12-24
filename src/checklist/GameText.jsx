import { GameIcon } from '../design-system'
import './GameText.css'

// Texto con los símbolos del juego al lado de sus palabras. `parts` sale de splitTerms (gameTerms.js).
export default function GameText({ parts }) {
  return parts.map((part, index) =>
    typeof part === 'string' ? (
      <span key={index}>{part}</span>
    ) : (
      <span key={index} className="h-term">
        {part.amount && `${part.amount} `}
        <GameIcon name={part.icon} />
        {` ${part.word}`}
      </span>
    ),
  )
}
