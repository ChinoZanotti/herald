import GameIcon from './GameIcon.jsx'
import { splitTerms } from './gameTerms.js'
import './GameText.css'

// Texto con los símbolos del juego al lado de sus palabras (gameTerms.js): `children` es una cadena. Con `parts`, ya
// viene separado por splitTerms, para que un título y su texto compartan los símbolos que ya salieron.
// No usarlo con texto que escribe la persona: un jugador puede llamarse como un recurso.
export default function GameText({ children, parts = splitTerms(children) }) {
  return parts.map((part, index) =>
    typeof part === 'string' ? (
      <span key={index}>{part}</span>
    ) : (
      <span key={index} className="h-term">
        {part.amount && `${part.amount} `}
        <GameIcon name={part.icon} />
        {part.word}
      </span>
    ),
  )
}
