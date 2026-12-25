import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import SetupStep from './SetupStep.jsx'

it('el nombre de un jugador no recibe símbolos ni le quita el suyo al texto', () => {
  const step = { title: 'First player', name: 'Solstice', text: 'goes first. The Solstice token goes last.' }
  const out = renderToStaticMarkup(<SetupStep step={step} checked={false} onChange={() => {}} />)
  expect(out.match(/<svg/g)).toHaveLength(1)
  expect(out).toContain('<span>Solstice </span><span>goes first. The </span>')
})
