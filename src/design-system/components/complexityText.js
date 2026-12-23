export const MAX_COMPLEXITY = 5

// Complejidad en palabras, para lectores de pantalla. Un 6 significa "más allá de 5".
export function complexityText(value) {
  return value > MAX_COMPLEXITY ? `more than ${MAX_COMPLEXITY} on a scale of ${MAX_COMPLEXITY}` : `${value} out of ${MAX_COMPLEXITY}`
}
