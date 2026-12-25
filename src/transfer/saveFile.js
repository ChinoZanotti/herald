const TYPE = 'application/json'

// Con el dedo, el panel de compartir (Archivos, AirDrop, correo). En una computadora, una descarga es más directa.
const prefersShare = () => window.matchMedia?.('(pointer: coarse)').matches === true

function download(file) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  // Safari lee el archivo después del clic.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

// Entrega un archivo de texto. Devuelve 'shared', 'cancelled' o 'downloaded'.
export async function saveFile(name, text) {
  const file = new File([text], name, { type: TYPE })
  if (prefersShare() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled'
      // Chrome en Android dice que puede, pero rechaza los .json: se descarga.
    }
  }
  download(file)
  return 'downloaded'
}
