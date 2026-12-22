// Genera src/design-system/tokens.css a partir de src/design-system/tokens.json.
// tokens.json es la copia fiel del sistema de diseño de Herald: es la única fuente de verdad.
//
//   node scripts/build-tokens.mjs          escribe tokens.css
//   node scripts/build-tokens.mjs --check  falla si tokens.css no coincide con tokens.json (CI)

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = new URL('../src/design-system/', import.meta.url)
const JSON_PATH = fileURLToPath(new URL('tokens.json', DIR))
const CSS_PATH = fileURLToPath(new URL('tokens.css', DIR))

const DEFAULT_THEME = 'dark'
// Grupos con la forma { tokens: [{ name, value }] }, en el orden en que se emiten.
const SCALAR_GROUPS = ['spacing', 'radius', 'shadow', 'border', 'size', 'duration', 'easing']

const SAFE_NAME = /^[a-z][a-z0-9-]*$/
// Valores CSS sin caracteres que puedan cerrar la declaración o inyectar reglas.
const SAFE_VALUE = /^[^;{}<>\\]+$/

function assertName(name) {
  if (!SAFE_NAME.test(name)) throw new Error(`Nombre de token inválido: ${JSON.stringify(name)}`)
  return name
}

function assertValue(name, value) {
  const v = String(value)
  if (!SAFE_VALUE.test(v)) throw new Error(`Valor inválido en ${name}: ${JSON.stringify(v)}`)
  return v
}

function decl(name, value) {
  return `  --${assertName(name)}: ${assertValue(name, value)};`
}

export function buildCss(tokens) {
  const themes = tokens.color.themes.map((t) => t.id)
  if (!themes.includes(DEFAULT_THEME)) throw new Error(`Falta el tema por defecto "${DEFAULT_THEME}"`)
  const otherThemes = themes.filter((t) => t !== DEFAULT_THEME)

  const colorDecls = (theme) =>
    tokens.color.tokens.map((t) => {
      if (!(theme in t.value)) throw new Error(`${t.name} no tiene valor para el tema "${theme}"`)
      return decl(t.name, t.value[theme])
    })

  const out = []
  out.push('/* Generado por scripts/build-tokens.mjs a partir de tokens.json. No editar a mano: */')
  out.push('/* cambiar tokens.json y correr `npm run tokens`. */')
  out.push('')

  for (const font of tokens.type.fonts) {
    const file = assertValue('font.file', font.file)
    if (!/^fonts\/[a-z0-9-]+\.woff2$/.test(file)) throw new Error(`Ruta de fuente inesperada: ${file}`)
    out.push('@font-face {')
    out.push(`  font-family: "${assertValue('font.family', font.family)}";`)
    out.push('  font-style: normal;')
    out.push(`  font-weight: ${assertValue('font.weight', font.weight)};`)
    out.push('  font-display: swap;')
    out.push(`  src: url("./${file}") format("woff2");`)
    out.push('}')
  }
  out.push('')

  out.push(`/* Tema "${DEFAULT_THEME}" (por defecto) y tokens que no dependen del tema */`)
  out.push(':root {')
  out.push(`  color-scheme: ${DEFAULT_THEME};`)
  out.push(...colorDecls(DEFAULT_THEME))
  for (const [family, stack] of Object.entries(tokens.type.families)) {
    out.push(decl(`font-${family}`, stack))
  }
  for (const group of SCALAR_GROUPS) {
    const list = tokens[group]?.tokens
    if (!Array.isArray(list)) throw new Error(`Falta el grupo "${group}" en tokens.json`)
    out.push(`  /* ${group} */`)
    for (const t of list) out.push(decl(t.name, t.value))
  }
  out.push('}')

  for (const theme of otherThemes) {
    out.push('')
    out.push(`:root[data-theme="${assertName(theme)}"] {`)
    out.push(`  color-scheme: ${theme};`)
    out.push(...colorDecls(theme))
    out.push('}')
  }

  out.push('')
  out.push('/* Estilos de texto: usar estas clases, nunca fijar tamaños de letra a mano */')
  for (const group of tokens.type.groups) {
    for (const s of group.styles) {
      out.push(`.${assertName(s.name)} {`)
      out.push(`  font-size: ${assertValue(s.name, s.fontSize)};`)
      out.push(`  line-height: ${assertValue(s.name, s.lineHeight)};`)
      out.push(`  font-weight: ${assertValue(s.name, s.fontWeight)};`)
      out.push('}')
    }
  }

  return out.join('\n') + '\n'
}

function main() {
  const tokens = JSON.parse(readFileSync(JSON_PATH, 'utf8'))
  const css = buildCss(tokens)

  if (process.argv.includes('--check')) {
    let current = ''
    try {
      current = readFileSync(CSS_PATH, 'utf8').replace(/\r\n/g, '\n')
    } catch {
      // no existe todavía
    }
    if (current !== css) {
      console.error('tokens.css no coincide con tokens.json. Correr `npm run tokens` y commitear el resultado.')
      process.exit(1)
    }
    console.log('tokens.css está al día.')
    return
  }

  writeFileSync(CSS_PATH, css)
  console.log(`Escrito ${CSS_PATH}`)
}

// Solo se ejecuta como script; importado (p. ej. desde tests) expone buildCss.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
