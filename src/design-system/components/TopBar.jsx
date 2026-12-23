import heraldIcon from '../brand/herald-icon-small.svg'
import Button from './Button.jsx'
import './TopBar.css'

// Barra superior: estandarte chico + HERALD. `children` son las acciones (botones).
// `onBack` suma la flecha para volver, en las pantallas que no son la portada.
export default function TopBar({ onBack, children }) {
  return (
    <header className={`h-topbar${onBack ? ' h-topbar--back' : ''}`}>
      {onBack && <Button variant="icon" icon="back" label="Back" onClick={onBack} />}
      <span className="h-wordmark type-body-strong">
        <img src={heraldIcon} width="28" height="28" alt="" />
        <span>HERALD</span>
      </span>
      {children}
    </header>
  )
}
