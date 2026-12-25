import { useState } from 'react'
import { BottomSheet, Button, List } from '../design-system'
import { startedTapGuard } from '../game/tapGuard.js'
import { afterLossSteps } from './campaignText.js'

// Confirma que la derrota quedó anotada y dice qué cambia: en la pantalla casi todo sigue igual.
export default function GameLostSheet({ campaign, onClose }) {
  // Un doble toque en "I lost" puede caer en "Continue": la espera empieza al abrirse.
  const [allowTap] = useState(startedTapGuard)
  return (
    <BottomSheet
      title={`Game ${campaign.results.length} lost`}
      onClose={onClose}
      footer={
        <Button variant="primary" block onClick={() => allowTap() && onClose()}>
          Continue
        </Button>
      }
    >
      <List gameTerms items={afterLossSteps(campaign)} />
    </BottomSheet>
  )
}
