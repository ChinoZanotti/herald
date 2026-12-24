import { useId } from 'react'
import './FilterSummary.css'

// Botón que abre un panel de opciones y muestra lo que está elegido, sin truncarlo.
// `summary` es una lista de renglones. Con `dialog={false}` lleva a otra pantalla: la acción pasa a ser parte
// del nombre ("Solo Resume"), porque no hay un panel que la explique.
export default function FilterSummary({ label, action, summary, dialog = true, ...rest }) {
  const id = useId()
  return (
    <button
      type="button"
      className="h-summary"
      aria-haspopup={dialog ? 'dialog' : undefined}
      aria-labelledby={dialog ? `${id}-label` : `${id}-label ${id}-action`}
      aria-describedby={`${id}-summary`}
      {...rest}
    >
      <span className="h-summary__head type-body-strong">
        <span id={`${id}-label`}>{label}</span>
        <span id={`${id}-action`} className="h-summary__action" aria-hidden="true">
          {action}
        </span>
      </span>
      <span id={`${id}-summary`} className="h-summary__text h-muted type-small">
        {summary.map((line) => (
          // El espacio separa los renglones al leerlos en voz alta.
          <span key={line} className="h-summary__line">{`${line} `}</span>
        ))}
      </span>
    </button>
  )
}
