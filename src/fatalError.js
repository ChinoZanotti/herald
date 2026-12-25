import { reloadApp } from './pwa/pwa.js'

// Salida ante un error que React no pudo manejar: sin esto, la pantalla queda en blanco. No usa React,
// que ya desmontó la app. Si hay una versión nueva esperando, "Reload" pasa a ella: puede traer el arreglo. Lo guardado en el navegador no se toca.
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
  text.textContent = 'Reload to continue. Your saved game and campaign are kept in this browser.'

  const reload = document.createElement('button')
  reload.type = 'button'
  reload.className = 'h-btn h-btn--primary h-btn--block type-body-strong'
  reload.textContent = 'Reload'
  reload.addEventListener('click', reloadApp)

  message.append(title, text)
  main.append(message, reload)
  document.body.append(main)
  reload.focus()
}
