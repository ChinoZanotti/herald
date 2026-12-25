import { describe, expect, it } from 'vitest'
import { checkDist } from './check-dist.mjs'
import { CSP } from './csp.mjs'
import { integrityOf } from './pwa.mjs'

const index = (body = '', csp = CSP) =>
  `<meta http-equiv="Content-Security-Policy" content="${csp}"><link href="/herald/favicon.svg">` +
  `<script type="module" src="/herald/assets/index-a1.js"></script>${body}`
const worker = (...urls) => `SKIP_WAITING;precache([${urls.map((url) => `{url:"${url}",revision:null}`).join()}])`
const HASH = integrityOf(index()) + integrityOf('')
const manifest = (changes) => JSON.stringify({ start_url: '/herald/', scope: '/herald/', icons: [], ...changes })
// Un build mínimo sano, con `files` encima. Salvo que se pida otra cosa, el service worker guarda todo lo que necesita.
const check = (files) =>
  checkDist(Object.entries({
    'index.html': index(),
    'sw.js': `${worker('index.html', 'theme.js', ...Object.keys(files).filter((rel) => /^(assets|licenses)\//.test(rel)))}${integrityOf(files['index.html'] ?? index())}${integrityOf('')}`,
    'theme.js': '',
    'manifest.webmanifest': manifest(),
    ...files,
  }).map(([rel, text]) => ({ rel, read: () => text })))

describe('checkDist', () => {
  it('acepta un build sano', () => {
    expect(
      check({
        'favicon.svg': '<svg><path d="M0 0"/></svg>',
        'apple-touch-icon.png': '',
        'licenses/font.txt': 'https://cdn.example',
        'assets/index-a1.js': 'const a = 1',
        'assets/font-b2.woff2': '',
      }),
    ).toEqual([])
  })

  it.each([
    ['imagen en assets', { 'assets/card-a1.png': '' }],
    ['imagen suelta', { 'nations/rome.webp': '' }],
    ['mapa de código', { 'assets/index-a1.js.map': '' }],
    ['archivo suelto de public/', { 'notes.pdf': '' }],
    ['recurso externo', { 'assets/index-a1.css': 'src: url(https://fonts.gstatic.com/a.woff2)' }],
    ['otro origen en CSS', { 'assets/index-a1.css': 'src: url("//example.com/a.woff2")' }],
    ['@import remoto', { 'assets/index-a1.css': '@import "https://example.com/a.css"' }],
    ['CSP después de un enlace', { 'index.html': `<link href="/herald/a.css">${index()}` }],
    ['data: en CSS', { 'assets/index-a1.css': 'src: url(data:font/woff2;base64,AAAA)' }],
    ['script en SVG', { 'assets/a-b1.svg': '<svg><script>1</script></svg>' }],
    ['evento en SVG', { 'favicon.svg': '<svg onload="x()"></svg>' }],
    ['otra CSP', { 'index.html': index('', `${CSP}; frame-src *`) }],
    ['sin CSP', { 'index.html': '<p>x</p>' }],
    ['script inline', { 'index.html': index('<script>1</script>') }],
    ['estilo inline', { 'index.html': index("<p style='color:red'>x</p>") }],
    ['evento inline', { 'index.html': index('<body onload=x()>') }],
    ['fuera de /herald/', { 'index.html': index('<img src="/logo.svg">') }],
    ['asset sin guardar', { 'assets/a-b1.js': '', 'sw.js': worker('index.html', 'theme.js') + HASH }],
    ['tema sin guardar', { 'sw.js': worker('index.html') + HASH }],
    ['licencia sin guardar', { 'licenses/a.txt': '', 'sw.js': worker('index.html', 'theme.js') + HASH }],
    ['portada sin guardar', { 'sw.js': worker('theme.js') + HASH }],
    ['guarda algo que no existe', { 'sw.js': worker('index.html', 'theme.js', 'assets/old-a1.js') + HASH }],
    ['service worker que carga otro script', { 'sw.js': `importScripts("a.js");${worker('index.html', 'theme.js')}${HASH}` }],
    ['service worker con otro index.html', { 'sw.js': worker('index.html', 'theme.js') + integrityOf('viejo') + integrityOf('') }],
    ['service worker con otro theme.js', { 'theme.js': 'const a = 1' }],
    ['service worker que no atiende "Update"', { 'sw.js': (worker('index.html', 'theme.js') + HASH).replace('SKIP_WAITING', '') }],
    ['manifest de otra ruta', { 'manifest.webmanifest': manifest({ start_url: '/' }) }],
    ['ícono del manifest que falta', { 'manifest.webmanifest': manifest({ icons: [{ src: 'icon-192.png' }] }) }],
    ['otro origen', { 'index.html': index('<link href="https://example.com/a.css">') }],
  ])('rechaza: %s', (_, files) => {
    expect(check(files)).toHaveLength(1)
  })

  it('rechaza un build sin los archivos principales', () => {
    expect(checkDist([])).toEqual(['Falta dist/index.html', 'Falta dist/theme.js', 'Falta dist/sw.js', 'Falta dist/manifest.webmanifest'])
  })
})
