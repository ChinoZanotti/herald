import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LICENCES, licenceBlocks } from './licences.js'

describe('licenceBlocks', () => {
  it('une los renglones y separa los títulos', () => {
    expect(licenceBlocks('One\r\ntwo\n\n-----\nPREAMBLE\nThree\nfour\n')).toEqual([
      { heading: false, text: 'One two' },
      { heading: true, text: 'PREAMBLE' },
      { heading: false, text: 'Three four' },
    ])
  })

  it('solo la OFL tiene títulos', () => {
    const headings = LICENCES.map(({ file }) =>
      licenceBlocks(readFileSync(`public/licenses/${file}`, 'utf8')).filter(({ heading }) => heading).length,
    )
    expect(headings).toEqual([5, 0, 0, 0])
  })

  // Es un texto legal: tiene que estar entero.
  it.each(LICENCES)('$title: no pierde ninguna palabra', ({ file }) => {
    const source = readFileSync(`public/licenses/${file}`, 'utf8')
    const words = (text) => text.split(/\s+/).filter((word) => word && !/^-{3,}$/.test(word))
    expect(licenceBlocks(source).flatMap(({ text }) => words(text))).toEqual(words(source))
  })
})
