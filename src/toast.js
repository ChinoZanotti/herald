// Para los avisos de lo que se hizo sin confirmar y pisa algo de la mesa: más tiempo para arrepentirse.
export const LONG_TOAST_MS = 10000

let lastId = 0

// Arma un aviso para ToastRegion. El `id` propio hace que cada uno se anuncie y cuente su tiempo aparte.
export function makeToast(toast) {
  lastId += 1
  return { id: lastId, ...toast }
}
