import Icon from '../icons/Icon.jsx'
import './DrawList.css'

// Nombres entre los que se sortea, uno por fila. `current` es la fila marcada (borde y bandera);
// quien la usa la mueve para animar. Con `done` la marcada es la elegida y muestra `doneLabel`.
// Es decorativa (aria-hidden): el resultado se anuncia aparte, una sola vez.
export default function DrawList({ names, current, done = false, doneLabel }) {
  return (
    <ul className="h-drawlist" aria-hidden="true">
      {names.map((name, index) => {
        const on = index === current
        return (
          <li
            key={index}
            className={['h-drawlist__row', on && 'h-drawlist__row--on', on && done && 'h-drawlist__row--done']
              .filter(Boolean)
              .join(' ')}
          >
            <Icon name="first-player" />
            <span className="h-drawlist__name type-body-strong">{name}</span>
            {on && done && <span className="type-label">{doneLabel}</span>}
          </li>
        )
      })}
    </ul>
  )
}
