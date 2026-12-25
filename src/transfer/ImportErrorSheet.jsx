import { BottomSheet, Button } from '../design-system'

// error: 'bad' (no es de Herald o está dañado) | 'newer' (lo exportó una versión posterior de la app).
export default function ImportErrorSheet({ error, onRetry, onClose }) {
  if (error === 'newer') {
    return (
      <BottomSheet
        title="Update Herald first"
        onClose={onClose}
        footer={
          <Button block onClick={onClose}>
            Close
          </Button>
        }
      >
        <p>
          This file comes from a newer version of Herald. Tap “Update” if you see it on the first screen, or close
          Herald and open it again. Then import the file. Nothing changed on this device.
        </p>
      </BottomSheet>
    )
  }
  return (
    <BottomSheet
      title="Cannot read this file"
      onClose={onClose}
      footer={
        <Button variant="primary" block onClick={onRetry}>
          Choose another file
        </Button>
      }
    >
      <p>It is not a Herald file, or it is damaged. Nothing changed on this device.</p>
    </BottomSheet>
  )
}
