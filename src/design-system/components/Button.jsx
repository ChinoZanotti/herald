import Icon from '../icons/Icon.jsx'
import './Button.css'

// Botón del sistema de diseño.
// variant: 'primary' (una sola por pantalla, abajo) | 'secondary' | 'text' | 'danger' | 'icon'
// Sin children es un botón de solo ícono: `label` (aria-label) es obligatorio.
// busy: muestra el spinner; el texto debe decir qué pasa ("Drawing…").
export default function Button({
  variant = 'secondary',
  block = false,
  icon,
  label,
  busy = false,
  className = '',
  type = 'button',
  children,
  ...rest
}) {
  const iconOnly = children == null
  if (import.meta.env.DEV && iconOnly && !label) {
    console.warn('Button: un botón de solo ícono necesita `label`.')
  }

  const classes = [
    'h-btn',
    `h-btn--${variant}`,
    iconOnly ? 'h-btn--icon' : 'type-body-strong',
    block && 'h-btn--block',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type={type}
      className={classes}
      aria-label={label}
      aria-busy={busy || undefined}
      {...rest}
      // Ocupado: ignora clics (evita doble robo) sin `disabled`, que haría perder el foco.
      aria-disabled={busy || rest['aria-disabled'] || undefined}
      onClick={busy ? (e) => e.preventDefault() : rest.onClick}
    >
      {busy ? (
        <span className="h-spinner" aria-hidden="true" />
      ) : (
        icon && <Icon name={icon} size={iconOnly ? 24 : 22} />
      )}
      {children}
    </button>
  )
}
