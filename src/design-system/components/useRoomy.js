import { useLayoutEffect, useRef, useState } from 'react'

// Ancho desde el que la carta usa tipografía grande. En rem: con el texto del sistema agrandado
// hace falta una carta más ancha. El mínimo lo marca "Carthaginians" en type-display, en una línea.
export const ROOMY_REM = 18

// Dice si la carta tiene lugar para la tipografía grande. Va por JS y no por container query porque
// el tamaño del texto sale de la clase .type-* del markup, y el CSS no puede cambiar de clase.
export function useRoomy() {
  const ref = useRef(null)
  const [roomy, setRoomy] = useState(false)

  useLayoutEffect(() => {
    const node = ref.current
    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      setRoomy(node.offsetWidth >= ROOMY_REM * rem)
    }
    measure() // antes de pintar, para que la carta no cambie de tamaño a la vista
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return [ref, roomy]
}
