import { Link } from '../lib/router'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <Logo className="footer-logo" />
        <p className="footer-tagline">Cada vaso, un remolino.</p>
      </div>
      <nav className="footer-cols" aria-label="Pie de página">
        <div>
          <h2>Explorá</h2>
          <ul>
            <li>
              <Link href="/">Inicio</Link>
            </li>
            <li>
              <Link href="/carta">Carta</Link>
            </li>
            <li>
              <Link href="/historia">Nuestra historia</Link>
            </li>
            <li>
              <Link href="/locales">Locales</Link>
            </li>
            <li>
              <Link href="/pedido">Tu pedido</Link>
            </li>
          </ul>
        </div>
        <div>
          <h2>Barras</h2>
          <ul>
            <li>Nueva Córdoba · Obispo Trejo 1170</li>
            <li>Güemes · Belgrano 812</li>
            <li>Cerro de las Rosas · Av. Rafael Núñez 4620</li>
          </ul>
        </div>
        <div>
          <h2>Seguinos</h2>
          <ul>
            <li>@remolino.bar</li>
            <li>hola@remolino.bar</li>
          </ul>
        </div>
      </nav>
      <div className="footer-legal">
        <p>© 2026 Remolino · Marca ficticia, hecha con mucho hielo.</p>
        <p className="footer-credit">
          Sitio demo — diseño y desarrollo por{' '}
          <a href="https://instagram.com/francozehrin" target="_blank" rel="noopener noreferrer" aria-label="@francozehrin en Instagram (abre en una pestaña nueva)">
            @francozehrin
          </a>
        </p>
      </div>
    </footer>
  )
}
