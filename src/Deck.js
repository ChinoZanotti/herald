const BASE = import.meta.env.BASE_URL;

// Naciones disponibles. El orden coincide con las imágenes de public/cards/.
const NATIONS = [
  { suit: "a", value: "01", name: "Abbasids" },
  { suit: "a", value: "02", name: "Aksumites" },
  { suit: "a", value: "03", name: "Cultists" },
  { suit: "a", value: "04", name: "Guptas" },
  { suit: "a", value: "05", name: "Inuit" },
  { suit: "a", value: "06", name: "Japanese" },
  { suit: "a", value: "07", name: "Magyars" },
  { suit: "a", value: "08", name: "Martians" },
  { suit: "a", value: "09", name: "Mayans" },
  { suit: "a", value: "10", name: "Polynesians" },
  { suit: "a", value: "11", name: "Sassanids" },
  { suit: "a", value: "12", name: "Taino" },
  { suit: "a", value: "13", name: "Tang" },
  { suit: "a", value: "14", name: "Wagadou" },
];

export const Deck = NATIONS.map(({ suit, value, name }) => ({
  id: `${suit}-${value}`,
  name,
  img: `${BASE}cards/card-${suit}-${value}.jpg`,
}));

// Fisher-Yates shuffle
export function shuffleDeck(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
