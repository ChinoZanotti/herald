// Pone el tema antes de pintar la página, para que no parpadee. Va aparte porque la CSP no permite scripts inline.
// Tiene que decidir lo mismo que src/theme/theme.js, que toma la posta cuando carga la app (lo verifica un test).
{
  let theme = null
  try {
    theme = localStorage.getItem('herald:theme:v1')
  } catch {
    // Sin permiso: el del dispositivo.
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }
  document.documentElement.dataset.theme = theme
  // La barra del navegador: --color-bg del tema claro.
  const bar = document.querySelector('meta[name="theme-color"]')
  if (bar && theme === 'light') bar.content = bar.dataset.light
}
