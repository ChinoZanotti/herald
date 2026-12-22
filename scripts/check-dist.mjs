// Revisa el build (dist/) antes de publicarlo. Lo corren CI y el deploy.
//  1. Imágenes raster: solo las de la lista blanca (íconos propios de Herald). Nada de arte del juego.
//  2. Sin recursos externos: ni CDN ni hosts de fuentes.
//  3. index.html trae la Content-Security-Policy y no tiene scripts ni estilos inline.

import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

const RASTER = /\.(png|jpe?g|webp|gif|avif|bmp|tiff?)$/i
const ALLOWED_RASTER = new Set(['favicon-32.png', 'apple-touch-icon.png'])
const EXTERNAL = /https?:\/\/(fonts\.(googleapis|gstatic)\.com|cdn\.|unpkg\.com|cdnjs\.|jsdelivr\.net)/
const TEXT = /\.(html|css|js|json|svg|txt|webmanifest)$/i

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? walk(path) : [path]
  })
}

let files
try {
  files = walk(DIST).map((path) => ({ path, rel: relative(DIST, path).split(sep).join('/') }))
} catch {
  console.error('No existe dist/. Correr `npm run build` antes.')
  process.exit(1)
}

const errors = []
for (const { path, rel } of files) {
  if (RASTER.test(rel) && !ALLOWED_RASTER.has(rel)) {
    errors.push(`Imagen raster no permitida: ${rel} (Herald usa solo assets propios del sistema de diseño)`)
  }
  if (TEXT.test(rel) && EXTERNAL.test(readFileSync(path, 'utf8'))) {
    errors.push(`Recurso externo (CDN o fuentes remotas) en: ${rel}`)
  }
}

const indexFile = files.find((f) => f.rel === 'index.html')
if (!indexFile) {
  errors.push('Falta dist/index.html')
} else {
  const indexHtml = readFileSync(indexFile.path, 'utf8')
  if (!/<meta http-equiv="Content-Security-Policy"/.test(indexHtml)) {
    errors.push('index.html no tiene la Content-Security-Policy')
  }
  // Con script-src/style-src 'self', cualquier script o estilo inline quedaría bloqueado.
  if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(indexHtml) || /<style[\s>]/i.test(indexHtml) || /\sstyle="/i.test(indexHtml)) {
    errors.push('index.html tiene scripts o estilos inline, que la CSP bloquea')
  }
}
for (const { path, rel } of files) {
  if (/\.(js|css)$/.test(rel) && /data:image\//.test(readFileSync(path, 'utf8'))) {
    errors.push(`Imagen inline (data:) en ${rel}: la CSP la bloquea (img-src 'self')`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`dist/ OK: ${files.length} archivos revisados.`)
