import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import {
  BottomBar,
  Button,
  CardBack,
  CardSlot,
  EmptyCard,
  Chip,
  FilterSummary,
  Icon,
  List,
  NationCard,
  Progress,
  Screen,
  Switch,
  ToastRegion,
  TopBar,
} from '../index.js'

const html = (el) => renderToStaticMarkup(el)
const plain = (out) => out.replace(/<[^>]+>/g, '')

describe('CardSlot', () => {
  it('con leaving suma la carta que sale, oculta para lectores de pantalla; sin él, no', () => {
    const flip = html(
      <CardSlot flipKey="b" leaving={<p>old</p>}>
        <p>new</p>
      </CardSlot>,
    )
    expect(flip).toMatch(/<p>new<\/p><div class="h-cardslot__leaving" aria-hidden="true" inert=""><p>old/)
    expect(html(<CardSlot>card</CardSlot>)).toBe('<div class="h-cardslot">card</div>')
  })

  it('envuelve la carta sin rol ni región viva propia', () => {
    const out = html(
      <CardSlot>
        <CardBack />
      </CardSlot>,
    )
    expect(out).toMatch(/^<div class="h-cardslot">/)
    expect(out).not.toContain('aria-live')
    expect(out).toContain('h-card--back')
  })
})

describe('Switch', () => {
  it('expone rol, estado, nombre y descripción por separado', () => {
    const out = html(<Switch label="Trade Routes" description="Adds 6 nations" checked onChange={() => {}} />)
    expect(out).toContain('role="switch"')
    expect(out).toContain('aria-checked="true"')
    const [, labelId] = out.match(/aria-labelledby="([^"]+)"/)
    const [, descId] = out.match(/aria-describedby="([^"]+)"/)
    expect(out).toContain(`id="${labelId}">Trade Routes<`)
    expect(out).toMatch(new RegExp(`id="${descId}"[^>]*>Adds 6 nations<`))
  })

  it('apagado y sin descripción', () => {
    const out = html(<Switch label="Short Variant" checked={false} disabled />)
    expect(out).toContain('aria-checked="false"')
    expect(out).toContain('disabled=""')
    expect(out).not.toContain('aria-describedby')
  })
})

describe('Chip', () => {
  it('elegido: aria-pressed y check, no solo color', () => {
    const on = html(<Chip box="classics" pressed onChange={() => {}}>Classics (8)</Chip>)
    expect(on).toContain('aria-pressed="true"')
    expect(on).toContain('h-box-classics')
    expect(on.match(/<svg/g)).toHaveLength(2)
    const off = html(<Chip box="classics" pressed={false} onChange={() => {}}>Classics (8)</Chip>)
    expect(off).toContain('aria-pressed="false"')
    expect(off.match(/<svg/g)).toHaveLength(1)
  })
})

describe('FilterSummary', () => {
  it('nombre y resumen van por separado, y "Change" es solo visual', () => {
    const out = html(<FilterSummary label="Filters" action="Change" summary={['All boxes', 'Complexity 3']} />)
    expect(out).toContain('aria-haspopup="dialog"')
    const [, labelId] = out.match(/aria-labelledby="([^"]+)"/)
    const [, summaryId] = out.match(/aria-describedby="([^"]+)"/)
    expect(out).toContain(`id="${labelId}">Filters<`)
    expect(out).toMatch(new RegExp(`id="${summaryId}"[^>]*><span[^>]*>All boxes </span><span[^>]*>Complexity 3 <`))
    expect(out).toMatch(/aria-hidden="true">Change</)
  })

  it('si no abre un panel, la acción es parte del nombre', () => {
    const out = html(<FilterSummary dialog={false} label="Solo" action="Resume" summary={['Romans']} />)
    expect(out).not.toContain('aria-haspopup')
    const [, labelId, actionId] = out.match(/aria-labelledby="(\S+) (\S+)"/)
    expect(out).toContain(`id="${labelId}">Solo<`)
    expect(out).toMatch(new RegExp(`id="${actionId}"[^>]*>Resume<`))
  })
})

describe('List', () => {
  it('cada elemento tiene un encabezado y su texto', () => {
    const out = html(<List items={[{ title: 'State card', text: 'Use it.' }, { title: 'Extra card', text: 'Place it.' }]} />)
    expect(out).toContain('role="list"')
    expect(out.match(/<li>/g)).toHaveLength(2)
    expect(out).toMatch(/<h3[^>]*>State card<\/h3><p>Use it\.<\/p>/)
  })
})

describe('NationCard: Special setup', () => {
  const card = (props) => html(<NationCard name="Taino" box="horizons" complexity={3} aggression="mostly-peaceful" {...props} />)

  it('el botón aparece solo con onSetup, debajo de la etiqueta', () => {
    expect(card()).not.toContain('<button')
    const out = card({ exhaustTokens: 3, onSetup: () => {} })
    expect(out).toContain('aria-label="Special setup for Taino"')
    expect(out).toContain('aria-haspopup="dialog"')
    expect(out.indexOf('h-badge')).toBeLessThan(out.indexOf('<button'))
  })
})

describe('Icon', () => {
  it('es decorativo y usa la clase de trazo', () => {
    const out = html(<Icon name="shuffle" />)
    expect(out).toContain('aria-hidden="true"')
    expect(out).toContain('class="h-ic"')
    expect(out).toContain('viewBox="0 0 24 24"')
  })

  it('no renderiza nada con un nombre desconocido', () => {
    expect(html(<Icon name="nope" />)).toBe('')
  })
})

describe('Button', () => {
  it('es type="button" por defecto y lleva la clase de la variante', () => {
    const out = html(<Button variant="primary">Draw nation</Button>)
    expect(out).toContain('type="button"')
    expect(out).toContain('h-btn--primary')
    expect(out).toContain('type-body-strong')
  })

  it('de solo ícono usa aria-label', () => {
    const out = html(<Button variant="secondary" icon="shuffle" label="Reshuffle" />)
    expect(out).toContain('aria-label="Reshuffle"')
    expect(out).toContain('h-btn--icon')
  })

  it('ocupado muestra el spinner y aria-busy', () => {
    const out = html(<Button busy>Drawing…</Button>)
    expect(out).toContain('aria-busy="true"')
    expect(out).toContain('aria-disabled="true"')
    expect(out).not.toContain(' disabled=""')
    expect(out).toContain('h-spinner')
  })
})

describe('Screen, TopBar y BottomBar', () => {
  it('arman header, main y barra inferior', () => {
    const out = html(<Screen topBar={<TopBar />} bottomBar={<BottomBar>x</BottomBar>}>contenido</Screen>)
    expect(out).toMatch(/<header class="h-topbar">.*HERALD/)
    expect(out).toContain('<main class="h-main">contenido</main>')
    expect(out).toContain('class="h-bottombar"')
    expect(out).toContain('alt=""')
  })

  it('ubica el toast junto a la barra inferior, después del contenido', () => {
    const out = html(
      <Screen toast={<ToastRegion toast={null} onDismiss={() => {}} />} bottomBar={<BottomBar>x</BottomBar>}>
        c
      </Screen>,
    )
    expect(out).toMatch(/<\/main><div class="h-dock"><div class="h-toast-region" role="status"><\/div><div class="h-bottombar">/)
  })
})

describe('Cartas', () => {
  it('NationCard muestra nombre como encabezado y la caja con texto, no solo color', () => {
    const out = html(<NationCard name="Polynesians" box="horizons" complexity={5} aggression="peaceful" />)
    expect(out).toContain('h-box-horizons')
    expect(out).toContain('<h2 class="h-card__name type-title-l">Polynesians</h2>')
    expect(out).toContain('Horizons')
  })

  it('NationCard muestra complejidad y agresión con etiqueta y sin aviso si no corresponde', () => {
    const out = html(<NationCard name="Magyars" box="horizons" complexity={1} aggression="ruthless" />)
    expect(out).toContain('Complexity</dt>')
    expect(out).toContain('1/5')
    expect(out).toContain('1 out of 5')
    expect(out.match(/is-off/g)).toHaveLength(4)
    expect(out).toContain('Aggression</dt>')
    expect(out).toContain('h-agg-4')
    expect(out).toContain('Ruthless')
    expect(out).toContain('<div class="h-card__notice"></div>')
  })

  it('List suma los símbolos del juego solo si se pide, y nunca en las filas `plain`', () => {
    const items = [{ title: 'Resources', text: '3 Materials and 1 Goods.' }]
    const out = html(<List gameTerms items={items} />)
    expect(out).toContain('h-gi--materials')
    expect(out).toContain('h-gi--goods')
    expect(plain(out)).toBe('Resources3 Materials and 1 Goods.')
    expect(html(<List items={items} />)).not.toContain('h-gi')
    expect(html(<List gameTerms items={[{ ...items[0], plain: true }]} />)).not.toContain('h-gi')
  })

  it('NationCard avisa que la nación exige Trade Routes', () => {
    const out = html(<NationCard name="Tang" box="horizons" complexity={3} aggression="peaceful" tradeRoutes />)
    expect(plain(out)).toContain('Needs Trade Routes')
    expect(out).toContain('h-gi--trade')
    expect(out).toContain('Can only be played with Trade Routes')
    expect(out).not.toContain('Exhaust')
  })

  it('NationCard muestra "5+" y los 3 tokens de Exhaust', () => {
    const out = html(
      <NationCard name="Cultists" box="horizons" complexity={6} aggression="ruthless" exhaustTokens={3} />,
    )
    expect(out).toContain('5+')
    expect(out).toContain('more than 5 on a scale of 5')
    expect(out).not.toContain('6/5')
    expect(out.match(/is-beyond/g)).toHaveLength(1)
    expect(plain(out)).toContain('3 Exhaust tokens, not 5')
    expect(out).toContain('Uses 3 Exhaust tokens instead of 5')
    expect(out).toContain('h-gi--exhaust')
  })

  it('NationCard con Trade Routes: 4 tokens en vez de 6', () => {
    const out = html(
      <NationCard
        name="Taino"
        box="horizons"
        complexity={3}
        aggression="mostly-peaceful"
        exhaustTokens={4}
        usualExhaustTokens={6}
      />,
    )
    expect(plain(out)).toContain('4 Exhaust tokens, not 6')
    expect(out).toContain('Uses 4 Exhaust tokens instead of 6')
    expect(out).toContain('h-gi--exhaust')
  })

  it('CardBack es una imagen con texto alternativo', () => {
    expect(html(<CardBack />)).toContain('role="img" aria-label="Unrevealed nation"')
  })

  it('EmptyCard muestra título, texto y acción', () => {
    const out = html(
      <EmptyCard title="Deck exhausted" action={<Button>Reshuffle</Button>}>
        Every nation has been dealt.
      </EmptyCard>,
    )
    expect(out).toContain('h-card--empty')
    expect(out).toContain('Deck exhausted')
    expect(out).toContain('Every nation has been dealt.')
    expect(out).toContain('Reshuffle')
  })
})

describe('Progress', () => {
  it('Progress muestra "X of Y left" y etiqueta la barra', () => {
    const out = html(<Progress left={9} total={14} />)
    expect(out).toContain('9 of 14 left')
    expect(out).toContain('aria-label="Nations left"')
  })
})

describe('ToastRegion', () => {
  it('está siempre montada como región de estado', () => {
    expect(html(<ToastRegion toast={null} onDismiss={() => {}} />)).toBe(
      '<div class="h-toast-region" role="status"></div>',
    )
  })
})
