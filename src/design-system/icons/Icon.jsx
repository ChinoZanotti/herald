// Íconos del sistema de diseño de Herald: grilla 24 × 24, trazo de 2 px, puntas redondas,
// currentColor. Los trazos se copian de los SVG originales del sistema (asset Icons), no de
// las maquetas. Sumar acá solo los íconos que la app use.
//
// Son decorativos (aria-hidden): el texto accesible va en el control que los contiene,
// por ejemplo <button aria-label="Reshuffle"><Icon name="shuffle" /></button>.

const ICONS = {
  'aggression-1': <path d="M3 18 12 6 21 18Z" />,
  'aggression-2': <path d="M3 18 7.5 6 12 18 16.5 6 21 18Z" />,
  'aggression-3': <path d="M3 18 6 7 9 18 12 7 15 18 18 7 21 18Z" />,
  'aggression-4': <path d="M3 18 5.25 7 7.5 18 9.75 7 12 18 14.25 7 16.5 18 18.75 7 21 18Z" />,
  back: <path d="M20 12H5M11 5l-7 7 7 7" />,
  bot: (
    <>
      <rect x="4" y="8" width="16" height="12" rx="3" />
      <path d="M12 8V4M9 17h6M2 13v3M22 13v3" />
      <circle cx="12" cy="3.5" r="1" />
      <path d="M9 12.5v.5M15 12.5v.5" />
    </>
  ),
  'box-classics': <path d="M4 4h16M6 4v3h12V4M8 7v11M12 7v11M16 7v11M6 18h12M4 21h16" />,
  'box-horizons': <path d="M3 17h18M7 17a5 5 0 0 1 10 0M12 5v3M4.5 9.5l2 2M19.5 9.5l-2 2M6 21h12" />,
  'box-legends': <path d="M19 15.5A8.5 8.5 0 1 1 9 4a7 7 0 0 0 10 11.5ZM17 3l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" />,
  check: <path d="M4 12.5 9.5 18 20 6.5" />,
  'chevron-down': <path d="M6 9l6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  complexity: <path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9Z" />,
  'exhaust-3': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 8.5c1-1.5 5-1.5 5 1 0 1.7-1.5 2.5-3 2.5 1.5 0 3.2.8 3.2 2.6 0 2.6-4.2 2.8-5.4 1.2" />
    </>
  ),
  'first-player': <path d="M5 22V3M5 4h13l-3 4.5 3 4.5H5" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.5" />
    </>
  ),
  install: <path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14" />,
  'ios-share': <path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2" />,
  minus: <path d="M5 12h14" />,
  player: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  redraw: <path d="M20 11a8 8 0 1 0-2.3 6.6M20 4v7h-7" />,
  settings: (
    <>
      <path d="M3 6h11M18 6h3M3 12h3M10 12h11M3 18h11M18 18h3" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="8" cy="12" r="2" />
      <circle cx="16" cy="18" r="2" />
    </>
  ),
  setup: (
    <path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3 17.6 6.4 21l5.5-5.5a4.5 4.5 0 0 0 5.6-6L14.5 12 12 9.5Z" />
  ),
  shuffle: (
    <path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c2 0 3.4-1.6 4.7-3.5M13.3 10.5C14.6 8.6 16 7 18 7h3M18 4l3 3-3 3M18 14l3 3-3 3" />
  ),
  'trade-routes': (
    <>
      <circle cx="5" cy="18" r="2.5" />
      <circle cx="19" cy="6" r="2.5" />
      <path d="M8 18h4a3 3 0 0 0 0-6 3 3 0 0 1 0-6h4" strokeDasharray="3 3" />
    </>
  ),
  undo: <path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-2" />,
  warning: <path d="M12 3 22 20H2ZM12 10v4M12 17v.5" />,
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
