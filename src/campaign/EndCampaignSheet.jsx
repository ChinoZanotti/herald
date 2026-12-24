import { useState } from 'react'
import { BottomSheet, Button } from '../design-system'
import { preventKeyRepeat, startedTapGuard } from '../game/tapGuard.js'
import { countResults } from './campaign.js'

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`

// Confirmación para terminar una campaña con partidas jugadas: puede llevar semanas (decisión del usuario,
// 2026-12-24). Es la única de la app; lo demás se resuelve con "Undo".
export default function EndCampaignSheet({ results, onEnd, onClose }) {
  // Un doble toque en "End campaign" puede caer en el botón del panel: la espera empieza al abrirse.
  const [allowTap] = useState(startedTapGuard)
  const { wins, losses } = countResults(results)
  return (
    <BottomSheet
      title="End campaign?"
      onClose={onClose}
      footer={
        <>
          <Button block onClick={() => allowTap() && onClose()}>
            Keep playing
          </Button>
          <Button variant="danger" block onClick={() => allowTap() && onEnd()} onKeyDown={preventKeyRepeat}>
            End campaign
          </Button>
        </>
      }
    >
      <p>
        {`You have ${count(wins, 'win', 'wins')} and ${count(losses, 'loss', 'losses')}. Ending the campaign deletes its results and card changes.`}
      </p>
    </BottomSheet>
  )
}
