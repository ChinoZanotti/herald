// jsdom no implementa showModal() ni close() de <dialog>. Versión mínima para los tests:
// marca `open` y devuelve el foco al cerrar, como el navegador. No aísla el foco ni emite eventos.
export function installDialog() {
  const openers = new WeakMap()
  HTMLDialogElement.prototype.showModal = function showModal() {
    openers.set(this, document.activeElement)
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
    openers.get(this)?.focus()
  }
}
