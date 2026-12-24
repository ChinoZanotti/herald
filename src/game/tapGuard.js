// Evita acciones dobles por accidente: un segundo toque dentro de la ventana de espera se ignora.
// La tecla Enter sostenida se corta aparte, en el botón (ver preventKeyRepeat). 400 ms está por encima
// de un doble toque típico (~300 ms) y por debajo de lo que tarda alguien en volver a tocar a propósito.
export const TAP_COOLDOWN_MS = 400

// Para onKeyDown de un botón: con Enter sostenido el navegador repite el clic; se ignora la repetición.
export function preventKeyRepeat(e) {
  if (e.repeat && e.key === 'Enter') e.preventDefault()
}

// Devuelve una función que responde true si el toque vale y false si cae dentro de la espera.
// `now` se inyecta para poder testearlo sin reloj real.
export function createTapGuard(cooldown = TAP_COOLDOWN_MS, now = () => performance.now()) {
  let last = -Infinity
  return () => {
    const t = now()
    if (t - last < cooldown) return false
    last = t
    return true
  }
}

// Ya en espera: para un panel que se abre bajo el dedo, donde el segundo toque caería en uno de sus botones.
export function startedTapGuard() {
  const allowTap = createTapGuard()
  allowTap()
  return allowTap
}
