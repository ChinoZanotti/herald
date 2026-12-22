import './Progress.css'

// Contador "X of Y left" sobre el mazo.
export default function Progress({ left, total, label = 'Nations left' }) {
  return (
    <div className="h-progress">
      <progress value={left} max={total} aria-label={label} />
      <span className="h-muted type-caption">
        {left} of {total} left
      </span>
    </div>
  )
}
