import { ChecklistItem } from '../design-system'
import GameText from './GameText.jsx'
import { splitTerms } from './gameTerms.js'
import './SetupStep.css'

// Un paso del checklist: lo normal, lo que cambia para alguna nación de la mesa y un aviso, si hace falta.
export default function SetupStep({ step, checked, onChange }) {
  const { title, text, changes = [], note } = step
  // Compartido por el título y el texto, en orden: cada símbolo sale una vez. Lo de cada nación se lee aparte.
  const seen = new Set()
  const titleParts = splitTerms(title, seen)
  const textParts = splitTerms(text, seen)
  return (
    <ChecklistItem title={<GameText parts={titleParts} />} checked={checked} onChange={onChange}>
      <span className="h-step__line">
        <GameText parts={textParts} />
      </span>
      {changes.map((change) => (
        <span key={change.nation} className="h-step__line h-step__line--change">
          <span className="type-body-strong">{` ${change.nation}: `}</span>
          <GameText parts={splitTerms(change.text)} />
        </span>
      ))}
      {note && <span className="h-step__line h-step__line--note type-small">{` ${note}`}</span>}
    </ChecklistItem>
  )
}
