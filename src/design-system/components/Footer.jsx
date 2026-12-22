import './Footer.css'

const DISCLAIMER =
  'Herald is an unofficial fan-made tool. Not affiliated with or endorsed by the publisher or designers of Imperium.'

// Aviso de app no oficial.
export default function Footer({ children = DISCLAIMER }) {
  return <footer className="h-footer type-small">{children}</footer>
}
