// Qué palabras llevan al lado su símbolo (ver GameIcon) en los textos de la app. Gana la primera que
// coincide: van de la más específica a la más general.
const TERMS = [
  ['trade-routes-mark', 'Trade Routes icon'],
  ['attack-mark', 'Attack icon'],
  ['trade-route', 'Trade Routes?(?! table)'],
  ['region', 'Regions?'],
  ['uncivilised', 'Uncivilised'],
  ['civilised', 'Civilised'],
  ['tributary', 'Tributary'],
  ['fame', 'Fame|King of Kings(?! token)|Welcoming'],
  ['unrest', 'Unrest'],
  ['power', 'Power card|Merchants card'],
  ['development', 'Development|Quest cards'],
  ['accession', 'Accession'],
  ['nation', 'Nation(?= (?:deck|cards?)|, )'],
  ['chaos', 'Chaos'],
  [
    'in-play',
    'King Arthur’s Court|Mana|Research the Ceremony|Ceremonial Gathering|Visions of Shangri-La|Gates of Shangri-La',
  ],
  ['barbarian', 'Barbarian'],
  // El lado con el que empiezan los Inuit y los Martians lleva el símbolo de Empire (p. 11).
  ['empire', 'Empire|Summer side|Alien side'],
  ['corrupted', 'Corrupted'],
  ['isle-bound', 'Isle-bound'],
  ['materials', 'Materials'],
  ['population', 'Population'],
  ['progress', 'Progress'],
  ['goods', 'Goods'],
  ['action', 'Action'],
  ['exhaust', 'Exhaust'],
  ['solstice', 'Solstice'],
  // Solo después de "marked" (ver AFTER_MARKED).
  ['player-count', '3\\+|4'],
  ['supply', 'arrow'],
]

export const TERM_ICONS = TERMS.map(([icon]) => icon)

// Sin lookbehind: Safari lo entiende recién desde 16.4, y antes no abriría ni la portada.
const AFTER_MARKED = /marked (?:3\+ or )?$/
const ANY_TERM = new RegExp(`\\b(?:${TERMS.map(([, words]) => `(${words})`).join('|')})`, 'g')

// Parte un texto en trozos: una cadena, o { icon, word } donde va un símbolo. `word` es lo que no se puede separar de
// él al cortar el renglón: la primera palabra y, si hay, la cantidad de antes (`amount`).
// Cada símbolo sale una vez por texto: `seen` son los que ya salieron, y los nuevos se agregan ahí. La cantidad de
// jugadores va siempre: es parte de la marca.
export function splitTerms(text, seen = new Set()) {
  const parts = []
  let last = 0
  for (const match of text.matchAll(ANY_TERM)) {
    const icon = TERM_ICONS[match.slice(1).findIndex((words) => words !== undefined)]
    if (icon === 'player-count' ? !AFTER_MARKED.test(text.slice(0, match.index)) : seen.has(icon)) continue
    seen.add(icon)
    const [word] = match[0].split(' ')
    const before = text.slice(last, match.index)
    const amount = before.match(/(?:^|\s)(\d+) $/)?.[1] ?? ''
    parts.push(amount ? before.slice(0, -amount.length - 1) : before, { icon, amount, word })
    last = match.index + word.length
  }
  parts.push(text.slice(last))
  return parts.filter((part) => part !== '')
}
