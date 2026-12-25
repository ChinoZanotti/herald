import { describe, expect, it } from 'vitest'
import { GAME_ICONS } from './GameIcon.jsx'
import { TERM_ICONS, splitTerms } from './gameTerms.js'

const icons = (text) => splitTerms(text).filter((part) => part.icon).map(({ icon }) => icon)
const joined = (text) =>
  splitTerms(text)
    .map((part) => (typeof part === 'string' ? part : `${part.amount && `${part.amount} `}${part.word}`))
    .join('')

describe('gameTerms', () => {
  it('todos los símbolos existen', () => {
    for (const icon of TERM_ICONS) expect(GAME_ICONS, icon).toContain(icon)
  })

  it('no cambia el texto', () => {
    for (const text of ['3 Materials, 2 Population and 1 Goods.', 'No symbols here.', 'Region', 'Take out the cards marked 3+ or 4.']) {
      expect(joined(text)).toBe(text)
    }
  })

  it('gana lo más específico', () => {
    expect(icons('Trade Routes icon')).toEqual(['trade-routes-mark'])
    expect(icons('Uncivilised')).toEqual(['uncivilised'])
    expect(icons('King of Kings token')).toEqual([])
    expect(icons('Not a Nation, Accession or Power card')).toEqual(['nation', 'accession', 'power'])
    expect(icons('Your nation')).toEqual([])
  })

  it('cada símbolo sale una vez, salvo la cantidad de jugadores', () => {
    expect(icons('Unrest and Unrest')).toEqual(['unrest'])
    expect(icons('marked 3+ or 4')).toEqual(['player-count', 'player-count'])
    expect(icons('marked 4.')).toEqual(['player-count'])
    expect(icons('4 Exhaust tokens, 4 cards')).toEqual(['exhaust'])
  })
})
