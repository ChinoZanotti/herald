import './List.css'

// Lista de datos o pasos con título y una frase, separados por una línea. No es tocable.
// `items`: [{ title, text }], con títulos únicos. El título es un encabezado: un nivel por debajo del panel.
export default function List({ items, headingLevel = 3 }) {
  const Heading = `h${headingLevel}`
  return (
    // role: Safari deja de anunciar la lista cuando no tiene viñetas.
    <ul className="h-list h-list--notes" role="list">
      {items.map(({ title, text }) => (
        <li key={title}>
          <Heading className="type-body-strong">{title}</Heading>
          <p>{text}</p>
        </li>
      ))}
    </ul>
  )
}
