import './BottomBar.css'

// Barra inferior: la acción principal al alcance del pulgar. Nunca más de una acción primaria.
export default function BottomBar({ children }) {
  return <div className="h-bottombar">{children}</div>
}
