import GameText from './GameText.jsx'
import { splitTerms } from './gameTerms.js'
import './List.css'

// Lista de datos o pasos con título y una frase, separados por una línea. Las filas no son tocables.
// `items`: [{ title, text, action, plain }], con títulos únicos; `action` es un botón o enlace, opcional. El título es un encabezado: un nivel por debajo del panel.
// `gameTerms`: suma los símbolos del juego al lado de sus palabras, salvo en las filas `plain` (texto escrito por la persona).
export default function List({ items, headingLevel = 3, gameTerms = false }) {
  const Heading = `h${headingLevel}`
  return (
    // role: Safari deja de anunciar la lista cuando no tiene viñetas.
    <ul className="h-list h-list--notes" role="list">
      {items.map(({ title, text, action, plain }) => {
        // Cada símbolo sale una vez por fila, contando el título.
        const seen = new Set()
        const show = (value) => (gameTerms && !plain ? <GameText parts={splitTerms(value, seen)} /> : value)
        return (
          <li key={title} className={action && 'h-list__row'}>
            <div>
              <Heading className="type-body-strong">{show(title)}</Heading>
              <p>{show(text)}</p>
            </div>
            {action}
          </li>
        )
      })}
    </ul>
  )
}
