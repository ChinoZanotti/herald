import { NationRow } from '../design-system'
import { specialExhaust } from './deck.js'

// La nación que le tocó a un jugador, en fila. Sin `filters` no avisa los tokens de Exhaust: la partida ya terminó.
// Para que gire al volver a sortear (`reveal`), quien la usa cambia su `key`.
export default function DealtNation({ nation, filters, reveal }) {
  const exhaust = filters && specialExhaust(nation, filters)
  return (
    <NationRow
      reveal={reveal}
      name={nation.name}
      box={nation.box}
      complexity={nation.complexity}
      aggression={nation.aggression}
      tradeRoutes={nation.tradeRoutes}
      exhaustTokens={exhaust?.tokens}
      usualExhaustTokens={exhaust?.usual}
    />
  )
}
