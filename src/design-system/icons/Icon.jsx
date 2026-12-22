// Íconos del sistema de diseño de Herald: grilla 24 × 24, trazo de 2 px, puntas redondas,
// currentColor. Los trazos se copian de los SVG originales del sistema (asset Icons), no de
// las maquetas. Sumar acá solo los íconos que la app use.
//
// Son decorativos (aria-hidden): el texto accesible va en el control que los contiene,
// por ejemplo <button aria-label="Reshuffle"><Icon name="shuffle" /></button>.

const ICONS = {
  'box-classics': <path d="M4 4h16M6 4v3h12V4M8 7v11M12 7v11M16 7v11M6 18h12M4 21h16" />,
  'box-horizons': <path d="M3 17h18M7 17a5 5 0 0 1 10 0M12 5v3M4.5 9.5l2 2M19.5 9.5l-2 2M6 21h12" />,
  'box-legends': <path d="M19 15.5A8.5 8.5 0 1 1 9 4a7 7 0 0 0 10 11.5ZM17 3l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" />,
  check: <path d="M4 12.5 9.5 18 20 6.5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  shuffle: (
    <path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c2 0 3.4-1.6 4.7-3.5M13.3 10.5C14.6 8.6 16 7 18 7h3M18 4l3 3-3 3M18 14l3 3-3 3" />
  ),
  undo: <path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-2" />,
}

export default function Icon({ name, size = 24, className = '' }) {
  const shape = ICONS[name]
  if (!shape) {
    if (import.meta.env.DEV) console.warn(`Icon: no existe el ícono "${name}"`)
    return null
  }
  return (
    <svg
      className={`h-ic ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      {shape}
    </svg>
  )
}
