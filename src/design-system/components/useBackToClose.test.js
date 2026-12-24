// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { dropStaleLayers } from './useBackToClose.js'

afterEach(() => {
  vi.restoreAllMocks()
  history.replaceState(null, '')
})

it('al recargar con capas abiertas quita sus entradas del historial', () => {
  const go = vi.spyOn(history, 'go').mockImplementation(() => {})
  dropStaleLayers()
  expect(go).not.toHaveBeenCalled()
  history.replaceState({ heraldLayer: 2 }, '')
  dropStaleLayers()
  expect(go).toHaveBeenCalledExactlyOnceWith(-2)
})
