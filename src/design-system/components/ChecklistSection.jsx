import { useId, useState } from 'react'
import Icon from '../icons/Icon.jsx'
import './Checklist.css'

// Grupo de pasos que se abre y se cierra. Muestra cuántos van y, completo, un check. No es un <details>: varios
// lectores de pantalla pierden el encabezado que va dentro de <summary>.
// `top`: algo antes de los pasos, como una pregunta que los cambia. `children`: los ChecklistItem.
export default function ChecklistSection({ title, icon, done, total, defaultOpen = false, top, children }) {
  const [open, setOpen] = useState(defaultOpen)
  const bodyId = useId()
  return (
    <section className="h-acc">
      <h2>
        <button
          type="button"
          className="h-acc__head type-body-strong"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen(!open)}
        >
          <Icon name={icon} size={20} />
          <span className="h-acc__title">{title}</span>
          <span className="h-acc__count h-muted type-caption">
            {done === total && <Icon name="check" size={16} />}
            <span aria-hidden="true">{`${done}/${total}`}</span>
            <span className="h-sr">{`, ${done} of ${total} done`}</span>
          </span>
          <span className="h-acc__chevron">
            <Icon name="chevron-down" size={20} />
          </span>
        </button>
      </h2>
      <div id={bodyId} hidden={!open}>
        {top && <div className="h-acc__top">{top}</div>}
        {children}
      </div>
    </section>
  )
}
