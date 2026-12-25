import { validChecklist } from '../checklist/checklistState.js'
import { validFilters } from '../filters/filtersStorage.js'
import { nationById } from '../game/deck.js'
import { MAX_EACH } from '../multiplayer/game.js'
import { isCampaignDifficulty } from '../solo/difficulty.js'
import {
  CHANGE_TYPES,
  MAX_CARD_LENGTH,
  addResult,
  campaignPhase,
  rivalPool,
  setChange,
} from './campaign.js'

// Aparte de la partida (`herald:game`): se puede jugar otra en el medio. Hay una sola campaña.
// Se guarda { filters, difficulty, options: [id], nation: id | null, bot: id | null, results: [{ won, bot: id, change }] },
// y `checklist` si se usó.
// Si cambia la forma de los datos, subir la versión de la clave.
export const CAMPAIGN_KEY = 'herald:campaign:v1'
// Copia de algo que no se pudo leer, si una campaña nueva ocupa su lugar: una versión posterior de la app
// podría recuperarlo. Solo la borra "Clear data".
export const UNREADABLE_KEY = 'herald:campaign:unreadable'

// Lo último que esta pestaña leyó o guardó, para saber si otra lo cambió.
let lastText = null

function validChange(change) {
  if (!CHANGE_TYPES.includes(change?.type) || typeof change.card !== 'string') return null
  const card = change.card.trim()
  return card !== '' && card.length <= MAX_CARD_LENGTH ? { type: change.type, card } : null
}

// Lo guardado no es confiable: se valida por lista blanca y la campaña se vuelve a jugar resultado por
// resultado, con las mismas reglas de la app. Una carta o un próximo rival inválidos quedan pendientes; con
// otra cosa que no cuadre, no hay campaña. Las naciones se buscan entre todas, no entre las de los filtros:
// corregir un dato de una nación en la app no puede perder una campaña de semanas. Por lo mismo, las 6 que hacen
// falta se piden al empezar, no acá.
export function parseCampaign(text) {
  try {
    const saved = JSON.parse(text)
    const filters = validFilters(saved?.filters)
    if (!filters || !isCampaignDifficulty(saved.difficulty)) return null

    if (!Array.isArray(saved.options) || !Array.isArray(saved.results)) return null
    const options = saved.options.map(nationById)
    if (options.length < 1 || options.length > MAX_EACH || !options.every(Boolean)) return null
    if (new Set(options).size < options.length) return null
    const nation = options.find(({ id }) => id === saved.nation) ?? null
    if (!nation && (saved.nation !== null || options.length === 1 || saved.results.length > 0)) return null

    let campaign = { filters, difficulty: saved.difficulty, options, nation, bot: null, results: [] }
    for (const [index, result] of saved.results.entries()) {
      const bot = nationById(result?.bot)
      const beaten = campaign.results.some((previous) => previous.won && previous.bot === bot)
      if (campaignPhase(campaign) !== 'play' || typeof result.won !== 'boolean') return null
      if (!bot || bot === nation || beaten) return null
      campaign = addResult({ ...campaign, bot }, result.won)
      // La última victoria no cambia el mazo: no hay más partidas.
      if (result.won && campaignPhase(campaign) === 'play') {
        campaign = setChange(campaign, index, validChange(result.change))
      }
    }
    if (campaignPhase(campaign) !== 'play') return { ...campaign, bot: null }
    const bot = rivalPool({ ...campaign, bot: null }).find(({ id }) => id === saved.bot) ?? null
    const checklist = validChecklist(saved.checklist)
    return { ...campaign, bot, ...(checklist && { checklist }) }
  } catch {
    // No es JSON o le falta algo: como si no hubiera nada.
  }
  return null
}

// localStorage puede no estar disponible: la app funciona igual, sin recordar.
export function loadCampaign() {
  try {
    lastText = localStorage.getItem(CAMPAIGN_KEY)
    return parseCampaign(lastText)
  } catch {
    return null
  }
}

// Avisa cuando otra pestaña cambia lo guardado (`key` null: borró todo). Una página que vuelve con
// Atrás desde otro sitio no recibió esos avisos: relee al volver. Devuelve cómo dejar de escuchar.
export function watchCampaign(onChange) {
  const onStorage = (e) => {
    if (e.key === CAMPAIGN_KEY || e.key === null) onChange(loadCampaign())
  }
  const onPageShow = (e) => {
    if (!e.persisted) return
    const known = lastText
    const saved = loadCampaign()
    if (lastText !== known) onChange(saved)
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener('pageshow', onPageShow)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('pageshow', onPageShow)
  }
}

// Lo que se guarda, y lo que lleva el archivo de "Export data": las naciones, solo por id.
export function packCampaign({ filters, difficulty, options, nation, bot, results, checklist }) {
  return {
    filters,
    difficulty,
    options: options.map(({ id }) => id),
    nation: nation?.id ?? null,
    bot: bot?.id ?? null,
    results: results.map((result) => ({ ...result, bot: result.bot.id })),
    checklist,
  }
}

export function saveCampaign(campaign) {
  try {
    if (campaign === null) {
      localStorage.removeItem(CAMPAIGN_KEY)
      lastText = null
      return
    }
    const text = JSON.stringify(packCampaign(campaign))
    const current = localStorage.getItem(CAMPAIGN_KEY)
    if (current !== null && !parseCampaign(current)) localStorage.setItem(UNREADABLE_KEY, current)
    localStorage.setItem(CAMPAIGN_KEY, text)
    lastText = text
  } catch {
    // Sin espacio o sin permiso: no se recuerda.
  }
}

// Borra todo lo de la campaña, también lo que no se pudo leer. Devuelve cómo volver a dejarlo como estaba.
export function clearCampaign() {
  try {
    const texts = [CAMPAIGN_KEY, UNREADABLE_KEY].map((key) => [key, localStorage.getItem(key)])
    texts.forEach(([key]) => localStorage.removeItem(key))
    lastText = null
    return () => {
      try {
        for (const [key, text] of texts) if (text !== null) localStorage.setItem(key, text)
      } catch {
        // Sin espacio o sin permiso: no se recuerda.
      }
    }
  } catch {
    // Sin permiso: tampoco había nada guardado.
    return () => {}
  }
}
