import { FilterSummary } from '../design-system'
import { preventKeyRepeat } from '../game/tapGuard.js'
import { campaignRow, gameRow } from './inProgress.js'

// La partida y la campaña que se pueden retomar, siempre en ese orden. `game` y `campaign` son null si no hay.
export default function InProgress({ game, names, campaign, onResumeGame, onResumeCampaign }) {
  return (
    <section className="h-stack">
      <h2 className="type-body-strong">In progress</h2>
      {game && (
        <FilterSummary dialog={false} {...gameRow(game, names)} onClick={onResumeGame} onKeyDown={preventKeyRepeat} />
      )}
      {campaign && (
        <FilterSummary dialog={false} {...campaignRow(campaign)} onClick={onResumeCampaign} onKeyDown={preventKeyRepeat} />
      )}
    </section>
  )
}
