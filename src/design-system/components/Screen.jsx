import './Screen.css'

// Estructura de pantalla: barra superior, contenido y barra inferior (acción principal).
// Respeta las safe areas del dispositivo (requiere viewport-fit=cover en index.html).
// `toast` es la ToastRegion: va apoyada sobre la barra inferior, mida lo que mida. Una sola por app.
// `toastSpace` deja aire al final para que el aviso no tape el último control: en pantallas con lista.
export default function Screen({ topBar, bottomBar, toast, toastSpace = false, children }) {
  return (
    <div className="h-screen">
      {topBar}
      <main className={`h-main${toastSpace ? ' h-main--toast-space' : ''}`}>{children}</main>
      <div className="h-dock">
        {toast}
        {bottomBar}
      </div>
    </div>
  )
}
