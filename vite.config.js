import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Content-Security-Policy. GitHub Pages no permite cabeceras propias, así que va como <meta>.
// Todo se sirve desde el propio origen: sin CDN, sin scripts ni estilos inline, sin data: URIs.
// Si una funcionalidad necesita otro origen, justificarlo y agregarlo acá (ver CLAUDE.md).
// `frame-ancestors` no funciona en <meta>, por eso no figura.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ')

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
  plugins: [react(), cspPlugin],
  base: '/herald/',
  build: {
    // Sin data: URIs: todos los assets salen como archivos, así `img-src 'self'` alcanza.
    assetsInlineLimit: 0,
  },
})
