// Salida ante un error que React no pudo manejar: sin esto, la pantalla queda en blanco. No usa React,
// que ya desmontó la app. Lo guardado en el navegador no se toca.
export function showFatalError(error) {
  console.error(error)
  if (document.querySelector('[data-fatal-error]')) return

  const main = document.createElement('main')
  main.className = 'h-main'
  main.dataset.fatalError = ''

  const message = document.createElement('div')
  message.setAttribute('role', 'alert')

  const title = document.createElement('h1')
  title.className = 'type-title-l'
  title.textContent = 'Something went wrong'

  const text = document.createElement('p')
  text.className = 'type-body'
  text.textContent = 'Reload to continue. If you dealt nations to a group, you can resume that game.'

  const reload = document.createElement('button')
  reload.type = 'button'
  reload.className = 'h-btn h-btn--primary h-btn--block type-body-strong'
  reload.textContent = 'Reload'
  reload.addEventListener('click', () => window.location.reload())

  message.append(title, text)
  main.append(message, reload)
  document.body.append(main)
  reload.focus()
}
