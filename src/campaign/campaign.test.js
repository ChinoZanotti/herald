import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, matchingNations } from '../filters/filters.js'
import {
  addResult,
  campaignPhase,
  deckChanges,
  difficultyAt,
  hasDoubleResources,
  missingForCampaign,
  pendingChange,
  pickCampaignNation,
  rivalPool,
  setChange,
  setRival,
  startCampaign,
  undoResult,
  unrestSetAside,
} from './campaign.js'
import { afterLossSteps, campaignSteps, pastGames } from './campaignText.js'

const nations = matchingNations(DEFAULT_FILTERS)
const start = (changes) => startCampaign({ filters: DEFAULT_FILTERS, difficulty: 'chieftain', each: 1, ...changes }, nations)
// Juega con el primer rival posible: 'W' gana, 'L' pierde.
const play = (campaign, games) =>
  [...games].reduce((c, game) => addResult(c.bot ? c : setRival(c, rivalPool(c)[0]), game === 'W'), campaign)
const step = (campaign, index) => campaignSteps(campaign)[index].text

describe('campaña', () => {
  it('se gana con 5 victorias y se pierde con 4 derrotas', () => {
    expect(campaignPhase(play(start(), 'WWWWLLL'))).toBe('play')
    expect(campaignPhase(play(start(), 'WWWWLLLW'))).toBe('won')
    expect(campaignPhase(play(start(), 'WWWWLLLL'))).toBe('lost')
  })

  it('sube un nivel por victoria, no por derrota, y se queda en Overlord', () => {
    const campaign = play(start(), 'WLW')
    expect([0, 1, 2, 3].map((i) => difficultyAt(campaign, i))).toEqual(['chieftain', 'warlord', 'warlord', 'imperator'])
    const hard = play(start({ difficulty: 'sovereign' }), 'WWW')
    expect(difficultyAt(hard, 3)).toBe('overlord')
    expect(campaignPhase(hard)).toBe('play')
  })

  it('tras perder se empieza con el doble, sin acumular, hasta ganar', () => {
    expect(hasDoubleResources(start())).toBe(false)
    expect(step(play(start(), 'LL'), 1)).toContain('6 Materials, 4 Population and 2 Progress')
    expect(step(play(start(), 'LW'), 1)).toContain('3 Materials, 2 Population and 1 Progress')
  })

  it('con Trade Routes, Goods en vez de Progress para los dos', () => {
    const campaign = play(start({ difficulty: 'sovereign', filters: { ...DEFAULT_FILTERS, tradeRoutes: true } }), 'L')
    expect(step(campaign, 1)).toContain('2 Goods')
    expect(step(campaign, 0)).toContain('1 Goods')
  })

  it('Martians: el Progress extra no se duplica', () => {
    const martians = nations.find(({ id }) => id === 'a-08')
    const campaign = { ...start(), options: [martians], nation: martians }
    expect(step(campaign, 1)).toContain('Power card')
    expect(step(play(campaign, 'L'), 1)).toContain('not doubled')
  })

  it('el rival nunca es la nación propia ni uno vencido, y al perder queda el mismo', () => {
    const lost = play(start(), 'WWL')
    expect(lost.bot).toBe(lost.results[2].bot)
    const pool = rivalPool(lost)
    for (const out of [lost.nation, lost.bot, lost.results[0].bot, lost.results[1].bot]) expect(pool).not.toContain(out)
    // Uno que ganó y ya no es el actual puede volver a salir.
    expect(rivalPool(setRival(lost, pool[0]))).toContain(lost.bot)
    expect(play(start(), 'W').bot).toBeNull()
  })

  it('la nación descartada al elegir entre dos puede ser rival', () => {
    const campaign = pickCampaignNation(start({ each: 2 }), nations[1].id)
    expect(rivalPool(campaign)).toContain(nations[0])
    expect(rivalPool(campaign)).not.toContain(nations[1])
    expect(missingForCampaign(DEFAULT_FILTERS)).toBe(0)
  })

  it('undoResult vuelve a la partida con su rival', () => {
    for (const games of ['W', 'L', 'WWWWW', 'LLLL']) {
      const before = play(start(), games.slice(0, -1))
      const ready = setRival(before, before.bot ?? rivalPool(before)[0])
      expect(undoResult(addResult(ready, games.at(-1) === 'W'))).toEqual(ready)
    }
    expect(undoResult(start())).toEqual(start())
  })

  it('Supreme Ruler no cambia de nivel y cuenta las cartas de Unrest en orden', () => {
    const grand = start({ difficulty: 'supreme' })
    const campaign = play(grand, 'LWWL')
    expect(difficultyAt(campaign, 4)).toBe('supreme')
    // La primera derrota no tenía nada que devolver.
    expect(unrestSetAside(campaign)).toBe(1)
    expect(campaignSteps(campaign)[1]).toEqual({
      title: 'Commons Unrest cards: 9',
      text: 'Add 2 to the usual 8, then keep 1 set aside.',
    })
    expect(campaignSteps(grand)[1].title).toBe('Commons Unrest cards: 10')
    expect(campaignSteps(campaign)[0].text).toContain('give the Bot 3 Materials')
    expect(afterLossSteps(campaign).map(({ title }) => title)).toContain('Commons Unrest cards: 9')
    expect(JSON.stringify([campaignSteps(start()), afterLossSteps(play(start(), 'L'))])).not.toContain('Unrest')
  })

  it('lleva la cuenta de las cartas del mazo inicial', () => {
    let campaign = play(start(), 'WWLW')
    expect(pendingChange(campaign)).toBe(0)
    campaign = setChange(campaign, 0, { type: 'add', card: 'Oasis' })
    expect(pendingChange(campaign)).toBe(1)
    expect(step(campaign, 2)).toBe('Add Oasis. Game 2: choose a card to add or remove.')
    campaign = setChange(campaign, 1, { type: 'remove', card: 'Glory' })
    campaign = setChange(campaign, 3, { type: 'remove', card: 'oasis' })
    expect(deckChanges(campaign)).toEqual({ add: [], remove: ['Glory'], out: ['Oasis'] })
    expect(step(campaign, 2)).toBe('Remove Glory. Leave Oasis in the box.')
    expect(pastGames(campaign).map(({ title }) => title)).toEqual(['Game 4: won', 'Game 3: lost', 'Game 2: won', 'Game 1: won'])
    expect(pastGames(campaign)[2].text).toMatch(/ · Warlord · Removed Glory$/)
  })
})
