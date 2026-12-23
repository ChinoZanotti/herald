import Badge from './Badge.jsx'

// Etiquetas de una nación: si exige Trade Routes y si usa otra cantidad de tokens de Exhaust.
// Informan y no se tocan. Ninguna nación combina las dos. `large` es para la carta grande.
export default function NationNotices({ tradeRoutes, exhaustTokens, usualExhaustTokens = 5, large = false }) {
  return (
    <>
      {tradeRoutes && (
        <Badge variant="info" large={large} icon="trade-routes" srText="Can only be played with Trade Routes">
          Needs Trade Routes
        </Badge>
      )}
      {exhaustTokens && (
        <Badge
          variant="warning"
          large={large}
          // El ícono es un "3": con otra cantidad contradiría al texto.
          icon={exhaustTokens === 3 ? 'exhaust-3' : undefined}
          srText={`Uses ${exhaustTokens} Exhaust tokens instead of ${usualExhaustTokens}`}
        >
          {exhaustTokens} Exhaust tokens, not {usualExhaustTokens}
        </Badge>
      )}
    </>
  )
}
