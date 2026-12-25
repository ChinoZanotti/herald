import { describe, expect, it } from 'vitest'
import { startCampaign, setRival, addResult } from '../campaign/campaign.js'
import { DEFAULT_FILTERS } from '../filters/filters.js'
import { nationById } from '../game/deck.js'
import { NO_NAMES, newConfig } from '../multiplayer/game.js'
import { importItems } from './importItems.js'
import { FILE_VERSION, canExport, exportName, exportText, planImport, readExport } from './transfer.js'

const [magyars, romans, vikings] = ['a-07', 'b-06', 'b-08'].map(nationById)
const filters = { ...DEFAULT_FILTERS, tradeRoutes: true }
const seat = (nation) => ({ options: [nation], nation })
const config = { ...newConfig(filters), count: 2, names: ['Ana', '', '', ''] }
const group = { mode: 'group', filters, players: [seat(magyars), seat(romans)], first: 1 }
const solo = { mode: 'solo', filters, players: [seat(romans)], bot: vikings, difficulty: 'warlord', first: null }
const fresh = startCampaign({ ...config, each: 1, difficulty: 'chieftain' }, [magyars])
const campaign = addResult(setRival(fresh, vikings), true)
const EMPTY = { filters: DEFAULT_FILTERS, config: null, game: null, campaign: null }
const full = { filters, config, game: group, campaign }
const edit = (change) => {
  const file = JSON.parse(exportText(full))
  change(file)
  return JSON.stringify(file)
}

describe('exportar y volver a leer', () => {
  it('devuelve lo mismo', () => {
    expect(readExport(exportText(full))).toEqual({ data: full })
    expect(readExport(exportText({ ...full, game: solo })).data.game).toEqual(solo)
  })

  it('sin partida ni campaña, lleva solo los filtros', () => {
    expect(Object.keys(JSON.parse(exportText({ ...EMPTY, filters })))).toEqual(['app', 'version', 'filters'])
    expect(readExport(exportText({ ...EMPTY, filters }))).toEqual({ data: { ...EMPTY, filters } })
    expect(readExport(exportText({ ...full, game: null })).data).toEqual({ ...full, game: null })
  })

  it('solo si hay algo', () => {
    expect(canExport(EMPTY)).toBe(false)
    expect([{ filters }, { config }, { campaign }].every((part) => canExport({ ...EMPTY, ...part }))).toBe(true)
  })

  it('el nombre lleva la fecha local', () => {
    expect(exportName(new Date(2027, 0, 5, 23, 59))).toBe('herald-2027-01-05.json')
  })
})

describe('archivos que no sirven', () => {
  it.each([
    ['vacío', ''],
    ['otro texto', 'hola'],
    ['null', 'null'],
    ['una lista', '[]'],
    ['otro JSON', '{"filters":{}}'],
    ['sin versión', edit((file) => delete file.version)],
    ['versión 0', edit((file) => (file.version = 0))],
    ['sin filtros', edit((file) => delete file.filters)],
    ['filtros desconocidos', edit((file) => (file.filters.boxes = ['x']))],
    ['partida nula', edit((file) => (file.game = null))],
    ['reparto dañado', edit((file) => (file.game.game.nations = ['x', 'y']))],
    ['reparto borrado', edit((file) => delete file.game.game)],
    ['campaña dañada', edit((file) => (file.campaign.results[0].bot = 'x'))],
  ])('%s', (_, text) => expect(readExport(text)).toEqual({ error: 'bad' }))

  it('de una versión posterior', () => {
    expect(readExport(edit((file) => (file.version = FILE_VERSION + 1)))).toEqual({ error: 'newer' })
  })

  it('no copia claves desconocidas', () => {
    const { data } = readExport(edit((file) => Object.assign(file.game, { extra: 1 }) && (file.extra = 1)))
    expect(data).toEqual(full)
  })
})

describe('planImport', () => {
  const here = { config: { ...config, names: ['Leo', '', '', ''] }, game: solo, campaign }

  it('lo que el archivo no trae se conserva', () => {
    expect(planImport({ ...EMPTY, filters }, here)).toEqual(here)
    expect(planImport({ ...full, campaign: null }, here)).toEqual({ config, game: group, campaign })
  })

  it('los nombres van con su partida', () => {
    const names = { ...full, game: null }
    expect(planImport(names, here).config).toBe(here.config)
    expect(planImport(names, { ...here, game: null }).config).toBe(config)
    // Sin nombres en el archivo, quedan los de acá.
    const nameless = { ...names, config: { ...config, names: NO_NAMES } }
    expect(planImport(nameless, { ...here, game: null }).config.names).toBe(here.config.names)
  })
})

describe('importItems', () => {
  const items = (data, current) => importItems(data, { ...EMPTY, drawing: false, ...current })

  it('en un dispositivo vacío no reemplaza nada', () => {
    const list = items(full)
    expect(list.map(({ title }) => title)).toEqual(['Game: 2 players', 'Campaign', 'Filters'])
    expect(list.every(({ replaces }) => replaces === undefined)).toBe(true)
  })

  it('dice qué reemplaza', () => {
    const boxes = { ...DEFAULT_FILTERS, boxes: ['classics'] }
    const list = items(full, { filters: boxes, config, game: solo, campaign, drawing: true })
    expect(list.map(({ replaces }) => replaces)).toEqual([
      'Replaces your game: Solo, Romans against the Vikings Bot.',
      'Replaces your campaign: Magyars, game 2, 1 win, 0 losses.',
      'Replaces your filters. The deck is reshuffled.',
    ])
  })

  it('sin nación elegida, no la nombra', () => {
    const undecided = { ...solo, players: [{ options: [romans, magyars], nation: null }] }
    const [first, second] = items(full, {
      config,
      game: undecided,
      campaign: { ...fresh, options: [romans, magyars], nation: null },
    })
    expect(first.replaces).toBe('Replaces your game: Solo.')
    expect(second.replaces).toBe('Replaces your campaign.')
  })

  it('un archivo sin partida puede traer nombres', () => {
    const names = { ...full, game: null, campaign: null }
    expect(items(names)[0]).toEqual({ title: 'Player names', text: 'Ana', replaces: undefined })
    expect(items(names, { config })[0].replaces).toBeUndefined()
    const leo = { ...config, names: ['Leo', '', '', ''] }
    expect(items(full, { config: leo, game: solo })[0].replaces).toMatch(/Bot\. Replaces your player names\.$/)
    expect(items(names, { config: leo })[0].replaces).toBe('Replaces your player names.')
    expect(items(names, { config, game: solo })[0].text).toContain('Not imported')
    expect(items({ ...names, config: { ...config, names: NO_NAMES } })).toHaveLength(1)
  })
})
