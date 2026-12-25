import { useEffect, useRef, useState } from 'react'
import { campaignSetup } from '../checklist/checklist.js'
import { matchingNations } from '../filters/filters.js'
import { shuffleDeck } from '../game/deck.js'
import { LONG_TOAST_MS, makeToast } from '../toast.js'
import { addResult, pickCampaignNation, rivalPool, setChange, setRival, startCampaign, undoResult } from './campaign.js'
import { changeText } from './campaignText.js'
import { loadCampaign, saveCampaign, watchCampaign } from './campaignStorage.js'

// La campaña: su estado, lo que se guarda en el navegador y lo que se puede hacer con ella. Va aparte de la
// partida de useGame. `epoch` cambia cuando llega una campaña de otra pestaña; sirve de `key` para montar de
// nuevo la pantalla. La navegación, los avisos y la espera entre toques son de App.
export function useCampaign({ stack, setStack, goTo, setToast, allowTap }) {
  const [campaign, setCampaign] = useState(loadCampaign)
  const [epoch, setEpoch] = useState(0)
  // Lo que ya está guardado. Al abrir no se escribe: si lo guardado no valida, no se pierde por entrar.
  const stored = useRef(campaign)

  useEffect(() => {
    if (stored.current === campaign) return
    stored.current = campaign
    saveCampaign(campaign)
  }, [campaign])

  // Otra pestaña cambió o terminó la campaña: se toma la suya.
  useEffect(
    () =>
      watchCampaign((saved) => {
        stored.current = saved
        setCampaign(saved)
        const closed = (screen) =>
          (screen === 'campaign' && saved === null) || (screen === 'campaign-checklist' && !campaignSetup(saved))
        if (stack.some(closed)) setStack((current) => current.filter((screen) => !closed(screen)))
        setEpoch((current) => current + 1)
        if (saved === null && stack.includes('campaign')) {
          setToast(makeToast({ message: 'Campaign ended in another tab' }))
        } else {
          // Un "Undo" de la campaña, o de todos los datos, pisaría lo de la otra pestaña; los demás siguen valiendo.
          setToast((current) => (current?.ofCampaign || current?.ofData ? null : current))
        }
      }),
    [stack, setStack, setToast],
  )

  // Cambia la campaña actual. Si otra pestaña acaba de terminarla, no hay nada que cambiar.
  const update = (change) => setCampaign((current) => current && change(current))

  // Lo marcado en el checklist: `change` recibe lo actual y devuelve lo nuevo.
  const updateChecklist = (change) =>
    update((current) => ({ ...current, checklist: change(current.checklist) }))

  const notify = (toast) => setToast(makeToast({ icon: 'check', ofCampaign: true, ...toast }))

  // Aviso con "Undo" que vuelve a la campaña tal como estaba antes de esta acción.
  const notifyUndo = (message, restored, toast) => {
    const previous = campaign
    notify({
      message,
      duration: LONG_TOAST_MS,
      actionLabel: 'Undo',
      onAction: () => {
        update(() => previous)
        notify({ message: restored })
      },
      ...toast,
    })
  }

  const open = () => {
    if (allowTap()) goTo([...stack, 'campaign'])
  }

  const start = (config) => {
    if (!allowTap()) return
    setCampaign(startCampaign(config, shuffleDeck(matchingNations(config.filters))))
    goTo([...stack, 'campaign'])
  }

  const pick = (id) => {
    if (!allowTap()) return
    update((current) => pickCampaignNation(current, id))
    notifyUndo('Choice confirmed', 'Pick your nation again')
  }

  // Sortea el rival, o lo cambia por otro. Devuelve si valió el toque.
  const drawRival = () => {
    if (!allowTap()) return false
    const [bot] = shuffleDeck(rivalPool(campaign))
    if (!bot) return false
    update((current) => setRival(current, bot))
    if (campaign.bot) notifyUndo(`The Bot gets ${bot.name}`, 'Previous nation restored', { icon: 'redraw' })
    else setToast(null)
    return true
  }

  // Anota la partida. Devuelve si valió el toque.
  const finishGame = (won) => {
    if (!allowTap()) return false
    const number = campaign.results.length + 1
    update((current) => addResult(current, won))
    notifyUndo(`Game ${number} ${won ? 'won' : 'lost'}`, `Back to game ${number}`)
    return true
  }

  const undoGame = () => {
    if (!allowTap()) return
    update(undoResult)
    notifyUndo(`Back to game ${campaign.results.length}`, 'Result restored')
  }

  const changeDeck = (index, change) => {
    update((current) => setChange(current, index, change))
    notifyUndo(changeText(change), 'Card change undone')
  }

  // Termina la campaña y vuelve a la portada. Queda la configuración.
  const end = () => {
    if (!allowTap()) return
    const ended = makeToast({
      icon: 'check',
      message: 'Campaign ended',
      duration: LONG_TOAST_MS,
      ofCampaign: true,
      // Robar no toca la campaña.
      keepOnDraw: true,
      actionLabel: 'Undo',
      onAction: () => {
        // El aviso puede aparecer donde estaba "End campaign": un doble toque no lo deshace.
        if (!allowTap()) {
          setToast(ended)
          return
        }
        setCampaign(campaign)
        goTo(['players', 'campaign'])
        notify({ message: 'Campaign restored' })
      },
    })
    setCampaign(null)
    goTo([])
    setToast(ended)
  }

  return { campaign, setCampaign, epoch, open, start, pick, drawRival, finishGame, undoGame, changeDeck, updateChecklist, notify, end }
}
