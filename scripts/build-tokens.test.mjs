import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildCss } from './build-tokens.mjs'

const tokens = () => JSON.parse(readFileSync(new URL('../src/design-system/tokens.json', import.meta.url), 'utf8'))

describe('buildCss', () => {
  it('coincide con el tokens.css commiteado', () => {
    const committed = readFileSync(new URL('../src/design-system/tokens.css', import.meta.url), 'utf8')
    expect(buildCss(tokens())).toBe(committed.replace(/\r\n/g, '\n'))
  })

  it('emite cada color en el tema oscuro y en el claro', () => {
    const t = tokens()
    const css = buildCss(t)
    const [dark, light] = css.split(':root[data-theme="light"]')
    for (const token of t.color.tokens) {
      expect(dark).toContain(`--${token.name}: ${token.value.dark};`)
      expect(light).toContain(`--${token.name}: ${token.value.light};`)
    }
  })

  it('rechaza valores que podrían inyectar CSS', () => {
    const t = tokens()
    t.spacing.tokens[0].value = '4px; } body { display: none'
    expect(() => buildCss(t)).toThrow(/Valor inválido/)
  })

  it('rechaza nombres de token inválidos', () => {
    const t = tokens()
    t.radius.tokens[0].name = 'radius-sm:x'
    expect(() => buildCss(t)).toThrow(/Nombre de token inválido/)
  })

  it('rechaza rutas de fuente fuera de fonts/', () => {
    const t = tokens()
    t.type.fonts[0].file = '../../evil.woff2'
    expect(() => buildCss(t)).toThrow(/Ruta de fuente/)
  })

  it('falla si a un color le falta un tema', () => {
    const t = tokens()
    delete t.color.tokens[0].value.light
    expect(() => buildCss(t)).toThrow(/no tiene valor para el tema "light"/)
  })
})
