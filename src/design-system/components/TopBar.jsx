import heraldIcon from '../brand/herald-icon-small.svg'
import './TopBar.css'

// Barra superior: estandarte chico + HERALD. `children` son las acciones (botones de ícono).
export default function TopBar({ children }) {
  return (
    <header className="h-topbar">
      <span className="h-wordmark type-body-strong">
        <img src={heraldIcon} width="28" height="28" alt="" />
        <span>HERALD</span>
      </span>
      {children}
    </header>
  )
}
