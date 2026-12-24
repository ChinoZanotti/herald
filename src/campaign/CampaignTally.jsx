import { Tally } from '../design-system'
import { LOSSES_TO_LOSE, WINS_TO_WIN, countResults } from './campaign.js'

// Victorias y derrotas de una campaña.
export default function CampaignTally({ results }) {
  const { wins, losses } = countResults(results)
  return (
    <Tally
      items={[
        { label: 'Wins', value: wins, total: WINS_TO_WIN },
        { label: 'Losses', value: losses, total: LOSSES_TO_LOSE },
      ]}
    />
  )
}
