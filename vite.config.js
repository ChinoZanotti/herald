import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { CSP } from './scripts/csp.mjs'
import { PWA } from './scripts/pwa.mjs'

// Solo en el build: el servidor de desarrollo de Vite inyecta scripts y estilos inline (HMR).
const cspPlugin = {
  name: 'herald-csp',
  apply: 'build',
  transformIndexHtml() {
    return [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
        injectTo: 'head-prepend',
      },
    ]
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cspPlugin, VitePWA(PWA)],
  base: '/herald/',
  build: {
    // Sin data: URIs: todos los assets salen como archivos, así `img-src 'self'` alcanza.
    assetsInlineLimit: 0,
  },
})
