import './Progress.css'

// Contador "X of Y left" sobre el mazo. `text` cambia lo que dice al lado de la
// barra. `decorative`: el texto ya lo dice todo y el lector de pantalla se saltea la barra.
export default function Progress({ left, total, label = 'Nations left', text = `${left} of ${total} left`, decorative = false }) {
  return (
    <div className="h-progress">
      <progress value={left} max={total} aria-label={label} aria-hidden={decorative || undefined} />
      <span className="h-muted type-caption">{text}</span>
    </div>
  )
}
