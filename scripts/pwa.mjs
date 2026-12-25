import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

// Instalar Herald y usarlo sin conexión: manifest y service worker (vite-plugin-pwa, que lo genera con Workbox).
// El service worker guarda el build entero y nada más: no hay pedidos a otros orígenes.
export const integrityOf = (content) => `sha384-${createHash('sha384').update(content).digest('base64')}`

// Si en pleno despliegue llega el index.html anterior, pediría archivos que ya no están y la app quedaría en blanco.
// Con su hash, esa instalación falla, sigue la versión que había y el navegador reintenta después. También theme.js:
// los demás archivos de la app ya traen el hash en el nombre.
export const PINNED = ['index.html', 'theme.js']
const withIntegrity = (entries) => ({
  manifest: entries.map((entry) =>
    PINNED.includes(entry.url)
      ? { ...entry, integrity: integrityOf(readFileSync(new URL(`../dist/${entry.url}`, import.meta.url))) }
      : entry,
  ),
})

export const PWA = {
  // La registra src/pwa/pwa.js: sin scripts inline, que la CSP bloquea.
  injectRegister: false,
  // Una versión nueva espera a que la persona toque "Update", o a que se cierre la app.
  registerType: 'prompt',
  manifest: {
    id: '/herald/',
    name: 'Herald',
    short_name: 'Herald',
    description: 'Unofficial fan-made setup companion for the board game Imperium.',
    lang: 'en',
    start_url: '/herald/',
    scope: '/herald/',
    display: 'standalone',
    // --color-bg del tema oscuro.
    background_color: '#171412',
    theme_color: '#171412',
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    // En GitHub Pages el origen se comparte con otros sitios del mismo usuario.
    cacheId: 'herald',
    globPatterns: ['index.html', 'theme.js', 'favicon.svg', 'licenses/*.txt', 'assets/*.{js,css,svg,woff2}'],
    // Los nombres de assets/ ya traen el hash de su contenido.
    dontCacheBustURLsMatching: /^assets\//,
    manifestTransforms: [withIntegrity],
    cleanupOutdatedCaches: true,
    // Un solo archivo sw.js.
    inlineWorkboxRuntime: true,
    // Solo la portada, con cualquier parámetro: /herald/licenses/ sigue siendo un archivo.
    navigateFallbackAllowlist: [/^\/herald\/(?:index\.html)?(?:\?.*)?$/],
  },
}
