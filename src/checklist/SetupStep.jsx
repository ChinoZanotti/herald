import { ChecklistItem, GameText, splitTerms } from '../design-system'
import './SetupStep.css'

// Un paso del checklist: lo normal, lo que cambia para alguna nación de la mesa y un aviso, si hace falta.
// `plain`: el texto lo escribió la persona y va sin símbolos. `name`: el jugador con el que empieza el texto, también sin símbolos.
export default function SetupStep({ step, checked, onChange }) {
  const { title, text, changes = [], note, plain, name } = step
  // Compartido por el título y el texto, en orden: cada símbolo sale una vez. Lo de cada nación se lee aparte.
  const seen = new Set()
  const titleParts = splitTerms(title, seen)
  const textParts = plain ? [text] : splitTerms(text, seen)
  return (
    <ChecklistItem title={<GameText parts={titleParts} />} checked={checked} onChange={onChange}>
      <span className="h-step__line">
        {name && <span>{`${name} `}</span>}
        <GameText parts={textParts} />
      </span>
      {changes.map((change) => (
        <span key={change.nation} className="h-step__line h-step__line--change">
          <span className="type-body-strong">{` ${change.nation}: `}</span>
          <GameText>{change.text}</GameText>
        </span>
      ))}
      {note && <span className="h-step__line h-step__line--note type-small"><GameText>{` ${note}`}</GameText></span>}
    </ChecklistItem>
  )
}
