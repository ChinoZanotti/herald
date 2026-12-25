// Revisa el build (dist/) antes de publicarlo. Lo corren CI y el deploy.
//  1. Solo los archivos esperados. Nada de arte del juego ni archivos sueltos de public/.
//  2. Sin recursos externos (CDN, fuentes remotas) ni data: URIs.
//  3. index.html trae la Content-Security-Policy exacta, sin scripts, estilos ni eventos inline, y sus
//     archivos cuelgan de /herald/.
//  4. Los SVG no traen código.
//  5. El service worker guarda todo lo que la app necesita sin conexión, y nada que no exista. El manifest abre
//     /herald/ y sus íconos están.

import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CSP } from './csp.mjs'
import { PINNED, integrityOf } from './pwa.mjs'

const BASE = '/herald/'
// Todo lo que se publica. Un archivo nuevo se suma acá a propósito.
const ALLOWED = [
  /^index\.html$/,
  /^favicon\.svg$/,
  /^favicon-32\.png$/,
  /^apple-touch-icon\.png$/,
  /^icon-(192|512|maskable-512)\.png$/,
  /^manifest\.webmanifest$/,
  /^sw\.js$/,
  /^theme\.js$/,
  /^licenses\/[\w.-]+\.txt$/,
  /^assets\/[\w.-]+\.(js|css|woff2|svg)$/,
]
const TEXT = /\.(html|css|js|svg|webmanifest)$/
const EXTERNAL = /https?:\/\/(fonts\.(googleapis|gstatic)\.com|cdn\.|unpkg\.com|cdnjs\.|jsdelivr\.net)/
// En CSS, cualquier otro origen. En JS no: React trae enlaces a su documentación.
const CSS_REMOTE = /(?:url\(\s*|@import\s+)["']?(?:https?:)?\/\//i
const DATA_URI = /data:[a-z]+\/[a-z0-9.+-]+[;,]/i
const INLINE_EVENT = /<[^>]*\son[a-z]+\s*=/i
const INLINE_STYLE = /<style[\s>]|<[^>]*\sstyle\s*=/i

function checkIndex(html) {
  const errors = []
  const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/)?.[1]
    .replace(/&#39;|&#x27;/g, "'") // Vite escapa las comillas
  if (csp === undefined) errors.push('index.html no tiene la Content-Security-Policy')
  else if (csp !== CSP) errors.push('La Content-Security-Policy de index.html no es la de scripts/csp.mjs')
  // La política no cubre lo que aparece antes que ella.
  if (html.search(/<meta http-equiv="Content-Security-Policy"/) > html.search(/<(script|link)\b/i)) {
    errors.push('La Content-Security-Policy tiene que ir antes que los scripts y enlaces')
  }
  if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(html) || INLINE_STYLE.test(html) || INLINE_EVENT.test(html)) {
    errors.push('index.html tiene scripts, estilos o eventos inline, que la CSP bloquea')
  }
  for (const [, url] of html.matchAll(/\s(?:src|href)\s*=\s*["']?([^"'\s>]+)/gi)) {
    if (!url.startsWith(BASE)) errors.push(`index.html apunta fuera de ${BASE}: ${url}`)
  }
  return errors
}

// Un archivo que falte en la lista no se ve sin conexión; uno que sobre impide instalar el service worker.
function checkWorker(sw, names, contentOf) {
  const saved = [...sw.matchAll(/\{(?:"?url"?:"([^"]+)","?revision"?:|"?revision"?:(?:null|"[^"]*"),"?url"?:"([^"]+)")/g)].map(
    ([, first, second]) => first ?? second,
  )
  const needed = names.filter((rel) => rel === 'index.html' || rel === 'theme.js' || /^(assets|licenses)\//.test(rel))
  return [
    ...needed.filter((rel) => !saved.includes(rel)).map((rel) => `sw.js no guarda ${rel}: faltaría sin conexión`),
    ...saved.filter((rel) => !names.includes(rel)).map((rel) => `sw.js guarda ${rel}, que no existe`),
    // Sin esto, una descarga a medias de un despliegue dejaría la app en blanco (ver pwa.mjs).
    ...PINNED.filter((rel) => names.includes(rel) && !sw.includes(integrityOf(contentOf(rel)))).map(
      (rel) => `sw.js no trae el hash de ${rel}`,
    ),
    // Es lo que manda "Update".
    ...(sw.includes('SKIP_WAITING') ? [] : ['sw.js no atiende "Update"']),
    ...(/importScripts\(/.test(sw) ? ['sw.js carga otros scripts'] : []),
  ]
}

function checkManifest(text, names) {
  const { start_url: start, scope, icons } = JSON.parse(text)
  const errors = start === BASE && scope === BASE ? [] : [`El manifest no abre ${BASE}`]
  return [...errors, ...icons.filter(({ src }) => !names.includes(src)).map(({ src }) => `Falta el ícono ${src}`)]
}

// `files`: [{ rel, read }], con la ruta desde dist/ y una función que devuelve el texto.
export function checkDist(files) {
  const errors = []
  const names = files.map(({ rel }) => rel)
  for (const { rel, read } of files) {
    if (!ALLOWED.some((allowed) => allowed.test(rel))) {
      errors.push(`Archivo no esperado: ${rel} (si corresponde, sumarlo a ALLOWED en check-dist.mjs)`)
      continue
    }
    if (!TEXT.test(rel)) continue
    const text = read()
    if (EXTERNAL.test(text) || (rel.endsWith('.css') && CSS_REMOTE.test(text))) {
      errors.push(`Recurso externo en: ${rel}`)
    }
    if (DATA_URI.test(text)) errors.push(`Contenido inline (data:) en ${rel}: la CSP lo bloquea`)
    if (rel.endsWith('.svg') && (/<script|<foreignObject|javascript:/i.test(text) || INLINE_EVENT.test(text))) {
      errors.push(`SVG con código: ${rel}`)
    }
    if (rel === 'index.html') errors.push(...checkIndex(text))
    if (rel === 'sw.js') errors.push(...checkWorker(text, names, (name) => files.find((file) => file.rel === name).read()))
    if (rel === 'manifest.webmanifest') errors.push(...checkManifest(text, names))
  }
  for (const rel of ['index.html', 'theme.js', 'sw.js', 'manifest.webmanifest']) {
    if (!names.includes(rel)) errors.push(`Falta dist/${rel}`)
  }
  return errors
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? walk(path) : [path]
  })
}

function main() {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url))
  let files
  try {
    files = walk(dist).map((path) => ({
      rel: relative(dist, path).split(sep).join('/'),
      read: () => readFileSync(path, 'utf8'),
    }))
  } catch {
    console.error('No existe dist/. Correr `npm run build` antes.')
    process.exit(1)
  }
  const errors = checkDist(files)
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exit(1)
  }
  console.log(`dist/ OK: ${files.length} archivos revisados.`)
}

if (import.meta.main ?? process.argv[1] === fileURLToPath(import.meta.url)) main()
