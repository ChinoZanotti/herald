import { useId } from 'react'
import './Checklist.css'

// Un paso para marcar. Es un checkbox nativo y se toca en cualquier parte del renglón. Se nombra solo con el
// título; `children`, el detalle, es su descripción. Va dentro de un ChecklistSection.
export default function ChecklistItem({ title, checked, onChange, children }) {
  const id = useId()
  return (
    <label className="h-check">
      <input
        type="checkbox"
        className="h-check__box"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
      />
      <span className="h-check__body">
        <span id={`${id}-title`} className="h-check__title type-body-strong">
          {title}
        </span>
        <span id={`${id}-text`} className="h-check__text type-body">
          {children}
        </span>
      </span>
    </label>
  )
}
