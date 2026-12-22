import './Screen.css'

// Estructura de pantalla: barra superior, contenido y barra inferior (acción principal).
// Respeta las safe areas del dispositivo (requiere viewport-fit=cover en index.html).
// `toast` es la ToastRegion: va entre el contenido y la barra inferior, una sola por app.
export default function Screen({ topBar, bottomBar, toast, children }) {
  return (
    <div className="h-screen">
      {topBar}
      <main className="h-main">{children}</main>
      {toast}
      {bottomBar}
    </div>
  )
}
