import { describe, expect, it } from 'vitest'
import { TAP_COOLDOWN_MS, createTapGuard } from './tapGuard.js'

function clock() {
  let t = 1000
  return { now: () => t, advance: (ms) => (t += ms) }
}

describe('createTapGuard', () => {
  it('acepta el primer toque', () => {
    const c = clock()
    expect(createTapGuard(TAP_COOLDOWN_MS, c.now)()).toBe(true)
  })

  it('ignora un segundo toque dentro de la espera', () => {
    const c = clock()
    const allow = createTapGuard(400, c.now)
    allow()
    c.advance(250)
    expect(allow()).toBe(false)
    c.advance(149)
    expect(allow()).toBe(false)
  })

  it('acepta otra vez al terminar la espera, contada desde el último toque aceptado', () => {
    const c = clock()
    const allow = createTapGuard(400, c.now)
    allow()
    c.advance(300)
    allow() // ignorado: no reinicia la espera
    c.advance(100)
    expect(allow()).toBe(true)
  })
})
