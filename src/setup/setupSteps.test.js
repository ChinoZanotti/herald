import { describe, expect, it } from 'vitest'
import { Deck } from '../game/deck.js'
import { hasSpecialSetup, setupSteps } from './setupSteps.js'

const on = { tradeRoutes: true }
const off = { tradeRoutes: false }
const find = (name) => Deck.find((n) => n.name === name)

describe('setupSteps', () => {
  it('tiene pasos solo para las 8 naciones que cambian la preparación', () => {
    expect(Deck.filter(hasSpecialSetup).map((n) => n.name)).toEqual([
      'Cultists',
      'Inuit',
      'Martians',
      'Polynesians',
      'Taino',
      'Arthurians',
      'Atlanteans',
      'Utopians',
    ])
    expect(setupSteps(find('Greeks'), on)).toEqual([])
    expect(setupSteps(find('Tang'), on)).toEqual([])
  })

  it('incluye a todas las que usan menos tokens de Exhaust', () => {
    expect(Deck.filter((n) => n.exhaustTokens && !hasSpecialSetup(n))).toEqual([])
  })

  it('los tokens van primero y dependen de Trade Routes', () => {
    expect(setupSteps(find('Cultists'), off)[0].text).toBe('Take 3, not 5.')
    expect(setupSteps(find('Cultists'), on)[0].text).toBe('Take 4, not 6.')
    expect(setupSteps(find('Cultists'), on).map((s) => s.title)).toEqual([
      'Exhaust tokens',
      'State cards',
      'Ceremony cards',
      'Chaos pile',
    ])
    expect(setupSteps(find('Martians'), on).map((s) => s.title)).toEqual(['State card', 'Starting Progress'])
  })

  it('cada State card propia nombra a su nación y el lado con el que empieza', () => {
    const state = (name) => setupSteps(find(name), on).find((s) => s.title === 'State card').text
    expect(state('Inuit')).toContain('the Inuit State card, Summer side up.')
    expect(state('Martians')).toContain('the Martians State card, Alien side up.')
    expect(state('Polynesians')).toContain('the Polynesians State card, Isle-bound side up.')
    expect(state('Taino')).toContain('the Taino State card. ')
    expect(setupSteps(find('Arthurians'), on)[0].title).toContain('King Arthur’s Court')
    expect(setupSteps(find('Atlanteans'), on)[0].text).toContain('Empire side')
    expect(setupSteps(find('Utopians'), on)[1].text).toContain('Visions of Shangri-La')
  })
})
