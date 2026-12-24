// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import {
  CAMPAIGN_KEY,
  UNREADABLE_KEY,
  clearCampaign,
  loadCampaign,
  parseCampaign,
  saveCampaign,
  watchCampaign,
} from './campaignStorage.js'

const result = (bot, won, change = null) => ({ bot, won, change })
const base = {
  filters: DEFAULT_FILTERS,
  difficulty: 'chieftain',
  options: ['a-07'],
  nation: 'a-07',
  bot: 'b-02',
  results: [result('b-01', true, { type: 'add', card: 'Oasis' }), result('b-02', false)],
}
const parse = (changes) => parseCampaign(JSON.stringify({ ...base, ...changes }))

afterEach(() => localStorage.clear())

describe('campaña guardada', () => {
  it('vuelve igual', () => {
    const campaign = parse()
    expect(campaign.nation.id).toBe('a-07')
    expect(campaign.bot.id).toBe('b-02')
    saveCampaign(campaign)
    expect(loadCampaign()).toEqual(campaign)
    saveCampaign(null)
    expect(localStorage.getItem(CAMPAIGN_KEY)).toBeNull()
  })

  it('guarda el checklist, y si no vale lo ignora', () => {
    const checklist = { commons: 'legends', done: ['cards'] }
    const campaign = parse({ checklist })
    expect(campaign.checklist).toEqual(checklist)
    saveCampaign(campaign)
    expect(loadCampaign()).toEqual(campaign)
    // Tras ganar no hay rival, pero las Commons elegidas siguen.
    expect(parse({ bot: null, results: base.results.slice(0, 1), checklist }).checklist.commons).toBe('legends')
    expect(parse({ checklist: { done: 'cards' } })).not.toHaveProperty('checklist')
  })

  it('acepta Supreme Ruler', () => {
    expect(parse({ difficulty: 'supreme' }).difficulty).toBe('supreme')
  })

  it('descarta lo que no cuadra', () => {
    expect(parseCampaign(null)).toBeNull()
    expect(parseCampaign('{')).toBeNull()
    const won = ['b-01', 'b-02', 'b-03', 'b-04', 'b-05'].map((bot) => result(bot, true))
    for (const changes of [
      { filters: null },
      { filters: { ...DEFAULT_FILTERS, boxes: ['nope'] } },
      { difficulty: 'king' },
      { options: [] },
      { options: ['a-07', 'a-07'] },
      { options: ['zz'] },
      { nation: 'a-01' },
      { nation: null },
      { options: ['a-07', 'a-01'], nation: null },
      { results: 'x' },
      { results: [null] },
      { results: [result('b-01', 1)] },
      { results: [result('a-07', true)] },
      { results: [result('zz', true)] },
      { results: [result('b-01', true), result('b-01', false)] },
      { results: [...won, result('b-06', true)] },
      { results: Array(5).fill(result('b-01', false)) },
    ]) {
      expect(parse(changes), JSON.stringify(changes)).toBeNull()
    }
  })

  it('no se pierde si los filtros ya no dan 6 naciones', () => {
    expect(parse({ filters: { ...DEFAULT_FILTERS, boxes: ['legends'], complexity: [1, 2] } })?.results).toHaveLength(2)
  })

  it('guarda una copia de lo ilegible antes de pisarlo, y "Clear data" la borra y la devuelve', () => {
    localStorage.setItem(CAMPAIGN_KEY, '{"v":2}')
    saveCampaign(parse())
    saveCampaign(parse({ bot: null }))
    expect(localStorage.getItem(UNREADABLE_KEY)).toBe('{"v":2}')
    const restore = clearCampaign()
    expect(localStorage).toHaveLength(0)
    restore()
    expect(loadCampaign()).toEqual(parse({ bot: null }))
    expect(localStorage.getItem(UNREADABLE_KEY)).toBe('{"v":2}')
  })

  it('al volver con Atrás desde otro sitio relee solo si otra pestaña la cambió', () => {
    const seen = []
    const stop = watchCampaign((campaign) => seen.push(campaign))
    const show = () => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
    saveCampaign(parse())
    show()
    expect(seen).toHaveLength(0)
    localStorage.removeItem(CAMPAIGN_KEY)
    show()
    expect(seen).toEqual([null])
    stop()
  })

  it('una carta o un próximo rival inválidos quedan pendientes', () => {
    for (const change of [{ type: 'steal', card: 'x' }, { type: 'add', card: ' ' }, { type: 'add', card: 'x'.repeat(41) }, 3]) {
      expect(parse({ results: [result('b-01', true, change)] }).results[0].change).toBeNull()
    }
    expect(parse({ results: [result('b-01', false, { type: 'add', card: 'x' })] }).results[0].change).toBeNull()
    for (const bot of ['a-07', 'b-01', 'zz', null]) expect(parse({ bot }).bot).toBeNull()
  })

  it('con dos naciones puede faltar elegir', () => {
    const campaign = parse({ options: ['a-07', 'a-01'], nation: null, bot: null, results: [] })
    expect(campaign.nation).toBeNull()
    expect(campaign.options).toHaveLength(2)
  })

  it('terminada no tiene próximo rival', () => {
    expect(parse({ results: Array(4).fill(result('b-02', false)) }).bot).toBeNull()
  })
})
