import './GameIcon.css'

// Símbolos con los que el juego marca sus cartas, mazos y tokens, redibujados para Herald: nunca las
// imágenes del reglamento. Solo como ayuda para preparar la partida (decisión del usuario, 2026-12-24).
// Son decorativos (aria-hidden): el nombre va siempre al lado, en el texto.
// `c` es el color: una clase h-gi--* de GameIcon.css. Sin `c`, el del texto.
const color = (c) => (c ? `h-gi--${c}` : undefined)

const Fill = ({ d, c, ...rest }) => <path d={d} className={color(c)} {...rest} />

const Line = ({ d, c, weight }) => (
  <path d={d} className={['h-gi__line', weight && `h-gi__line--${weight}`, color(c)].filter(Boolean).join(' ')} />
)

const Edge = ({ d, c, soft }) => <path d={d} className={`h-gi__edge${soft ? ' h-gi__edge--soft' : ''} ${color(c)}`} />

const CIRCLE = 'M12 1a11 11 0 1 1 0 22a11 11 0 0 1 0-22Z'
const SQUARE = 'M2.5 1.5h19a1 1 0 0 1 1 1v19a1 1 0 0 1-1 1h-19a1 1 0 0 1-1-1v-19a1 1 0 0 1 1-1Z'
const OCTAGON = 'M7.5 1.5h9l6 6v9l-6 6h-9l-6-6v-9Z'
const PENTAGON = 'M12 1.2 23 9.3 18.8 22.3H5.2L1 9.3Z'
const ROAD =
  'M1.9 8.2C9 6.8 17.8 8 17.3 12c-.4 2.7-5.3 3-6.3 6.2-.3 1.3 0 2.7.8 4.2 5.3.2 9.6-3.5 10.7-8.2C20.5 8.5 10 5.5 2.6 6.5Z'

const Suit = ({ c, children }) => (
  <>
    <Fill d={CIRCLE} c={c} />
    <Edge d={CIRCLE} c="ring" />
    {children}
  </>
)

const Token = ({ shape, c = 'resource', edge = 'paper', children }) => (
  <>
    <Fill d={shape} c={c} />
    <Edge d={shape} c={edge} soft />
    {children}
  </>
)

// Estado: un estandarte con el borde derecho dentado.
const Banner = ({ c, edge = 'ink', children }) => (
  <>
    <Fill
      d="M.5 1.5H21.8l1.7 2.1-1.7 2.1 1.7 2.1-1.7 2.1L23.5 12l-1.7 2.1 1.7 2.1-1.7 2.1 1.7 2.1-1.7 2.1H.5Z"
      c={c}
    />
    <Edge d="M.5 2.5H22.3M.5 21.5H22.3" c={edge} soft />
    <g transform="translate(11.3 12) scale(1.2) translate(-12 -12)">{children}</g>
  </>
)

// Media corona de laureles; la otra es su reflejo.
const LAUREL = [
  [8.8, 18, -65],
  [6.3, 15.3, -35],
  [5.2, 11.8, -8],
  [6, 8.2, 18],
  [9.6, 14.7, -75],
  [8.3, 11.7, -110],
]
const Laurel = () =>
  LAUREL.map(([x, y, angle]) => (
    <Fill
      key={`${x}-${y}`}
      d={`M${x} ${y - 2.5}a1.3 2.5 0 0 1 0 5a1.3 2.5 0 0 1 0-5Z`}
      c="paper"
      transform={`rotate(${angle} ${x} ${y})`}
    />
  ))

const ICONS = {
  // Tipos de carta
  region: (
    <Suit c="region">
      <Fill
        d="M4 12.5 6 10l1 1 2-4 1.5 2.5L12.5 5l2 4 1.2-1.5 1.8 3 1-.8 1.7 2.8Z"
        c="ink"
      />
      <Line d="M4 15.2c2.5-1.3 4 1 7.5 0s5-.8 8.5 0M6 18c2.5-1.2 4 .8 6 0s4-.8 6 0" c="ink" />
    </Suit>
  ),
  uncivilised: (
    <Suit c="uncivilised">
      <Fill
        d="M12 3.5c1 2.8 6.5 4.5 6.5 9 0 3-2.8 4-5.5 3.3V20h-2v-4.2c-2.7.7-5.5-.3-5.5-3.3 0-4.5 5.5-6.2 6.5-9Z"
        c="paper"
      />
      <Line d="M12 7.5v8M12 13.5l3.3-2.6M12 13.5l-3.3-2.6" c="uncivilised" weight="thin" />
    </Suit>
  ),
  civilised: (
    <Suit c="civilised">
      <Fill
        d="M6.5 5h11v2.7h-1.7l-.8 1.3v6.5l.8 1.3h1.7v2.7h-11v-2.7h1.7l.8-1.3V9l-.8-1.3H6.5Z"
        c="ink"
      />
      <Line d="M11 9.5v5.7M13 9.5v5.7" c="civilised" weight="thin" />
    </Suit>
  ),
  tributary: (
    <Suit c="tributary">
      <Line d="M6.5 6 9.5 19.5" c="paper" />
      <Fill d="M7 7.2c3.5-1.7 5 1.7 12-.7l-2 3 2.7 2.8c-5 2.2-7.2-1-11.4.9Z" c="paper" />
    </Suit>
  ),
  fame: (
    <Suit c="fame">
      <Laurel />
      <g transform="matrix(-1 0 0 1 24 0)">
        <Laurel />
      </g>
    </Suit>
  ),
  unrest: (
    <Suit c="unrest">
      <Fill
        d="M12.5 3.5c.8 3 5.5 5 5.5 9.8 0 3.7-2.7 6.2-6 6.2s-6-2.3-6-5.8c0-2.4 1.2-3.9 2-5.7.7 1.3 1 2 1.8 2.5.2-2.5 1.2-5 2.7-7Z"
        c="paper"
      />
      <Fill
        d="M12.3 11c.3 1.7 2.3 2.3 2.3 4.5 0 1.5-1.1 2.4-2.5 2.4s-2.6-1-2.6-2.5c0-1 .5-1.5 1-2.2.3.5.5.7.8.9.1-1.1.4-2.2 1-3.1Z"
        c="unrest"
      />
    </Suit>
  ),
  power: (
    <Suit c="ink">
      <Line
        d="M8.6 5.5 7 8.1l1.6 2.6L7 13.3l1.6 2.6L7 18.5M12.8 5.5l-1.6 2.6 1.6 2.6-1.6 2.6 1.6 2.6-1.6 2.6M17 5.5l-1.6 2.6 1.6 2.6-1.6 2.6 1.6 2.6-1.6 2.6"
        c="paper"
      />
    </Suit>
  ),
  'trade-route': (
    <Suit c="trade">
      <Fill d={ROAD} c="paper" />
    </Suit>
  ),

  // Marcas para sacar cartas
  'trade-routes-mark': (
    <Suit c="ink">
      <Fill d={ROAD} c="paper" />
    </Suit>
  ),
  'attack-mark': (
    <Suit c="ink">
      <Fill d="M18.5 18.5 15.2 17.7 8.2 10.7 10.7 8.2 17.7 15.2Z" c="paper" />
      <Line d="M6.7 12.2 12.2 6.7M9 9 5.5 5.5" c="paper" />
    </Suit>
  ),
  'player-count': (
    <Fill d="M12 2.5a4.7 4.7 0 0 1 2.7 8.5l-.5 1.3c4 .7 6.3 2.2 6.3 5v3.7h-17v-3.7c0-2.8 2.3-4.3 6.3-5L9.3 11A4.7 4.7 0 0 1 12 2.5Z" />
  ),

  // Dónde empieza cada carta de una nación
  'in-play': <Fill d="M8 6h8v5H8ZM2.5 13.5h19v5h-19Z" />,
  nation: <Fill d="M16.5 2.5A10 10 0 1 0 16.5 21.5 12.5 12.5 0 0 1 16.5 2.5Z" />,
  accession: <Fill d="M12 3a9 9 0 1 1 0 18a9 9 0 0 1 0-18Z" />,
  development: <Fill d="M12 0c.8 7.5 3.5 11 12 12-8.5 1-11.2 4.5-12 12-.8-7.5-3.5-11-12-12C8.5 11 11.2 7.5 12 0Z" />,
  supply: <Line d="M3 12h17M13 4.5 20.5 12 13 19.5" weight="bold" />,
  chaos: (
    <>
      <Fill
        d="M4 3 21 12 4 21l2.5-6L3 12l3.5-3ZM7.5 12c1.8 2.4 4.7 2.4 6.5 0-1.8-2.4-4.7-2.4-6.5 0Z"
        fillRule="evenodd"
      />
      <circle cx="10.7" cy="12" r="1.2" />
    </>
  ),

  // Estados
  barbarian: (
    <Banner c="unrest">
      <g transform="rotate(18 12 12)">
        <Fill
          d="M11.2 5.8h1.6v13h-1.6ZM12.5 8.2c1.9 0 3.4-1 4.3-3 2.2 2.8 2.2 6.7 0 9.5-.9-2-2.4-3-4.3-3ZM11.5 8.2c-1.9 0-3.4-1-4.3-3-2.2 2.8-2.2 6.7 0 9.5.9-2 2.4-3 4.3-3Z"
          c="ink"
        />
      </g>
    </Banner>
  ),
  empire: (
    <Banner c="empire" edge="paper">
      <Fill
        d="M7 17.2V12.5L8.3 6l1.25 6.3L10.8 6l1.2 6.3L13.2 6l1.25 6.3L15.7 6 17 12.5v4.7Z"
        c="paper"
      />
    </Banner>
  ),
  corrupted: (
    <Banner c="corrupted">
      <Line d="M9.5 8 15.5 12 9.5 16" c="ink" weight="bold" />
    </Banner>
  ),
  'isle-bound': (
    <Banner c="isle">
      <Line d="M12.5 16.5c-.8-2.5-.5-4.5.7-6.5" c="ink" />
      <Fill
        d="M13 10c-2.5-2-4.5-1.3-5.5.8 2-.6 3.5-.6 5.5-.8 1.8.3 3 .8 3.8 2.3.7-2-.8-3.8-3.8-2.3Zm0 0c.3-1.8-.5-2.8-2.2-3 .6 1.2 1.3 1.8 2.2 3Zm0 0c.8-1.8 2-2.3 3.5-1.8-1 .8-2 1.3-3.5 1.8ZM8 17c2.5-1.3 6-1.3 8.5 0Z"
        c="ink"
      />
    </Banner>
  ),

  // Recursos y tokens
  materials: (
    <Token shape={CIRCLE}>
      <Fill d="M9 6.5h6v4.3H9ZM5.5 12.7h6V17h-6ZM12.6 12.7h6V17h-6Z" c="materials" />
    </Token>
  ),
  population: (
    <Token shape={OCTAGON}>
      <Fill
        d="M8.7 5.6a1.9 1.9 0 1 1 0 3.8a1.9 1.9 0 0 1 0-3.8ZM15.3 5.6a1.9 1.9 0 1 1 0 3.8a1.9 1.9 0 0 1 0-3.8ZM6.3 10.5h4.8v7.3H6.3ZM12.9 10.5h4.8v7.3h-4.8Z"
        c="population"
      />
    </Token>
  ),
  progress: (
    <Token shape={SQUARE}>
      <Line d="M8 6.5 16.5 12 8 17.5" c="progress" weight="bold" />
    </Token>
  ),
  goods: (
    <Token shape={PENTAGON}>
      <Fill
        d="M10.3 6.5h3.4v2c1.6 1 2.3 2.3 2.3 4 0 2.5-1.7 4.5-4 6.5-2.3-2-4-4-4-6.5 0-1.7.7-3 2.3-4Z"
        c="goods"
      />
    </Token>
  ),
  action: (
    <Token shape={SQUARE} c="action">
      <Fill d="M12 8a4 4 0 1 1 0 8a4 4 0 0 1 0-8Z" c="paper" />
    </Token>
  ),
  exhaust: (
    <Token shape={SQUARE} c="exhaust">
      <Line d="M7.5 7.5l9 9M16.5 7.5l-9 9" c="ink" weight="bold" />
    </Token>
  ),
  solstice: (
    <Token shape={CIRCLE} c="solstice">
      <Fill d="M14 5.3 10 18.7A7 7 0 0 1 14 5.3Z" c="paper" />
      <Line
        d="M14 5.3A7 7 0 0 1 10 18.7M5.5 7.5 7 8.7M4 12h1.7M5.5 16.5 7 15.3M9.5 4.3l.6 1.7"
        c="paper"
      />
    </Token>
  ),
}

// Para la galería.
// eslint-disable-next-line react-refresh/only-export-components
export const GAME_ICONS = Object.keys(ICONS)

export default function GameIcon({ name }) {
  const shape = ICONS[name]
  if (!shape) {
    if (import.meta.env.DEV) console.warn(`GameIcon: no existe el símbolo "${name}"`)
    return null
  }
  return (
    <svg className="h-gi" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {shape}
    </svg>
  )
}
