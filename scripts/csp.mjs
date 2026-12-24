// Content-Security-Policy. GitHub Pages no permite cabeceras propias, así que va como <meta>.
// Todo se sirve desde el propio origen: sin CDN, sin scripts ni estilos inline, sin data: URIs.
// La usan vite.config.js, que la escribe en el build, y check-dist.mjs, que lo comprueba.
// Si una funcionalidad necesita otro origen, justificarlo y agregarlo acá (ver CLAUDE.md).
// `frame-ancestors` no funciona en <meta>, por eso no figura.
export const CSP = [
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
