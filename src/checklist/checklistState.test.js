import { describe, expect, it } from 'vitest'
import { chooseCommons, clearSteps, doneSteps, markStep, unmarkSteps, validChecklist } from './checklistState.js'

describe('checklistState', () => {
  it('marca y desmarca sin repetir ni mutar', () => {
    const one = markStep(undefined, 'cards', true)
    expect(one).toEqual({ commons: null, done: ['cards'] })
    expect(markStep(one, 'cards', true).done).toEqual(['cards'])
    expect(markStep(one, 'cards', false).done).toEqual([])
    expect(one.done).toEqual(['cards'])
    expect(doneSteps(undefined)).toEqual([])
  })

  it('al cambiar de Commons desmarca solo sus pasos', () => {
    const checklist = { commons: null, done: ['cards', 'board', 'commons-cards', 'market-cards', 'first-player', 'slots'] }
    expect(chooseCommons(checklist, 'legends')).toEqual({
      commons: 'legends',
      done: ['cards', 'board', 'first-player', 'slots'],
    })
    expect(chooseCommons(undefined, 'classics')).toEqual({ commons: 'classics', done: [] })
  })

  it('al empezar de nuevo conserva las Commons', () => {
    expect(clearSteps({ commons: 'legends', done: ['cards'] })).toEqual({ commons: 'legends', done: [] })
    expect(clearSteps(undefined)).toBeUndefined()
    expect(unmarkSteps(undefined, ['cards'])).toBeUndefined()
  })

  it('de lo guardado solo pasa lo conocido', () => {
    expect(validChecklist({ commons: 'legends', done: ['slots', 'cards', 'cards', 'x', 3], extra: 1 })).toEqual({
      commons: 'legends',
      done: ['cards', 'slots'],
    })
    expect(validChecklist({ commons: 'toString', done: ['cards'] })).toEqual({ commons: null, done: ['cards'] })
    for (const bad of [undefined, null, 'x', 4, [], {}, { commons: 'x', done: 'cards' }, { done: { length: 1 } }]) {
      expect(validChecklist(bad)).toBeUndefined()
    }
  })
})
