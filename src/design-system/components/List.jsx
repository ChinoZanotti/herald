import './List.css'

// Lista de datos o pasos con título y una frase, separados por una línea. Las filas no son tocables.
// `items`: [{ title, text, action }], con títulos únicos; `action` es un botón o enlace, opcional. El título es un encabezado: un nivel por debajo del panel.
export default function List({ items, headingLevel = 3 }) {
  const Heading = `h${headingLevel}`
  return (
    // role: Safari deja de anunciar la lista cuando no tiene viñetas.
    <ul className="h-list h-list--notes" role="list">
      {items.map(({ title, text, action }) => (
        <li key={title} className={action && 'h-list__row'}>
          <div>
            <Heading className="type-body-strong">{title}</Heading>
            <p>{text}</p>
          </div>
          {action}
        </li>
      ))}
    </ul>
  )
}
