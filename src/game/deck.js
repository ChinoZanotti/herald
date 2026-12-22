// Naciones disponibles. Hoy son las 14 de la caja Horizons (ver rulebook/nations.md).
// Solo datos factuales (nombre, caja); nunca texto ni arte del juego.
const NATIONS = [
  { id: 'a-01', name: 'Abbasids', box: 'horizons' },
  { id: 'a-02', name: 'Aksumites', box: 'horizons' },
  { id: 'a-03', name: 'Cultists', box: 'horizons' },
  { id: 'a-04', name: 'Guptas', box: 'horizons' },
  { id: 'a-05', name: 'Inuit', box: 'horizons' },
  { id: 'a-06', name: 'Japanese', box: 'horizons' },
  { id: 'a-07', name: 'Magyars', box: 'horizons' },
  { id: 'a-08', name: 'Martians', box: 'horizons' },
  { id: 'a-09', name: 'Mayans', box: 'horizons' },
  { id: 'a-10', name: 'Polynesians', box: 'horizons' },
  { id: 'a-11', name: 'Sassanids', box: 'horizons' },
  { id: 'a-12', name: 'Taino', box: 'horizons' },
  { id: 'a-13', name: 'Tang', box: 'horizons' },
  { id: 'a-14', name: 'Wagadou', box: 'horizons' },
]

export const Deck = Object.freeze(NATIONS.map((nation) => Object.freeze(nation)))

// Fisher-Yates shuffle
export function shuffleDeck(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
