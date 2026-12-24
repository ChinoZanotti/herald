// @vitest-environment jsdom
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { showFatalError } from './fatalError.js'

afterEach(() => {
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

it('si React no puede seguir, muestra un aviso con "Reload" en vez de una pantalla vacía', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container, { onUncaughtError: showFatalError })
  const Broken = () => {
    throw new Error('boom')
  }
  // Sin act(): relanzaría el error en vez de pasarlo a onUncaughtError.
  root.render(<Broken />)
  await vi.waitFor(() => expect(document.querySelector('main')).not.toBeNull())
  expect(container.childNodes).toHaveLength(0)
  expect(document.querySelector('main [role="alert"] h1').textContent).toBe('Something went wrong')
  expect(document.querySelector('main button').textContent).toBe('Reload')
  expect(document.activeElement.textContent).toBe('Reload')
  expect(log).toHaveBeenCalled()

  showFatalError(new Error('otra vez'))
  expect(document.querySelectorAll('main')).toHaveLength(1)
})
