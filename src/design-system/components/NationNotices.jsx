import Badge from './Badge.jsx'
import GameText from './GameText.jsx'

// Etiquetas de una nación: si exige Trade Routes y si usa otra cantidad de tokens de Exhaust.
// Informan y no se tocan. Ninguna nación combina las dos. `large` es para la carta grande.
export default function NationNotices({ tradeRoutes, exhaustTokens, usualExhaustTokens = 5, large = false }) {
  return (
    <>
      {tradeRoutes && (
        <Badge variant="info" large={large} srText="Can only be played with Trade Routes">
          <GameText>Needs Trade Routes</GameText>
        </Badge>
      )}
      {exhaustTokens && (
        <Badge
          variant="warning"
          large={large}
          srText={`Uses ${exhaustTokens} Exhaust tokens instead of ${usualExhaustTokens}`}
        >
          <GameText>{`${exhaustTokens} Exhaust tokens, not ${usualExhaustTokens}`}</GameText>
        </Badge>
      )}
    </>
  )
}
