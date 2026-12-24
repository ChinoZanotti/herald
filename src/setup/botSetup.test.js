import { describe, expect, it } from 'vitest'
import { Deck } from '../game/deck.js'
import { botSetupSteps, hasBotSetup } from './botSetup.js'

const find = (name) => Deck.find((n) => n.name === name)

describe('botSetupSteps', () => {
  it('tiene pasos solo para las 9 naciones que cambian la preparación del Bot', () => {
    expect(Deck.filter(hasBotSetup).map((n) => n.name).sort()).toEqual([
      'Arthurians',
      'Atlanteans',
      'Cultists',
      'Inuit',
      'Martians',
      'Mayans',
      'Polynesians',
      'Utopians',
      'Vikings',
    ])
    expect(botSetupSteps(find('Taino'))).toEqual([])
  })

  it('los títulos no se repiten en una nación', () => {
    for (const nation of Deck.filter(hasBotSetup)) {
      const titles = botSetupSteps(nation).map(({ title }) => title)
      expect(new Set(titles).size).toBe(titles.length)
    }
  })

  it('cada pila especial tiene su carta de abajo, con la cara que corresponde', () => {
    expect(botSetupSteps(find('Arthurians'))[0].text).toContain('Graal goes at the bottom, face up')
    expect(botSetupSteps(find('Polynesians'))[0].text).toContain('Aotearoa goes at the bottom, face down')
  })
})
