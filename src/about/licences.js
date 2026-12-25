// Lo que el build incluye y no es de Herald. Los textos completos están en public/licenses/.
export const LICENCES = [
  { title: 'Atkinson Hyperlegible Next', text: 'Font. SIL Open Font License 1.1', file: 'OFL-atkinson-hyperlegible-next.txt' },
  { title: 'React', text: 'Code library. MIT License', file: 'MIT-react.txt' },
  { title: 'Vite', text: 'Build tool. MIT License', file: 'MIT-vite.txt' },
  { title: 'Workbox', text: 'Code library. MIT License', file: 'MIT-workbox.txt' },
]

const RULE = /^-{3,}$/
const HEADING = /^[A-Z][A-Z &]+$/

// Los archivos cortan los renglones a un ancho fijo, que en un celular queda desparejo: se vuelven a unir. Las líneas
// de guiones solo separan. Devuelve [{ heading, text }], sin tocar las palabras.
export function licenceBlocks(source) {
  const blocks = []
  let open = false // el último bloque sigue en el renglón que viene
  for (const line of source.split(/\r?\n/).map((raw) => raw.trim())) {
    if (line === '' || RULE.test(line)) open = false
    // Solo al abrir un bloque: el descargo de MIT también tiene renglones en mayúsculas.
    else if (!open && HEADING.test(line)) {
      blocks.push({ heading: true, text: line })
      open = false
    } else if (open) blocks.at(-1).text += ` ${line}`
    else {
      blocks.push({ heading: false, text: line })
      open = true
    }
  }
  return blocks
}
