import { useEffect, useRef, useState } from 'react'
import { Link } from '../lib/router'
import { CartButton } from './CartButton'
import { Logo } from './Logo'
import { LiquidButton } from './LiquidButton'

const LINKS = [
  { href: '/carta', label: 'Carta', match: /^\/carta/ },
  { href: '/historia', label: 'Nuestra historia', match: /^\/historia/ },
  { href: '/locales', label: 'Locales', match: /^\/locales/ },
]

export function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => setOpen(false), [path])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // si el foco estaba en un link del menú, se perdería al ocultarse: lo devolvemos al botón
      const inMenu = document.getElementById('nav-principal')?.contains(document.activeElement)
      setOpen(false)
      if (inMenu) menuBtn.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
      <Link href="/" className="header-logo" aria-label="Remolino, inicio">
        <Logo />
      </Link>
      <nav aria-label="Principal" className={`nav ${open ? 'is-open' : ''}`} id="nav-principal">
        <ul>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={l.match.test(path) ? 'page' : undefined}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="header-end">
        <CartButton />
        <LiquidButton href="/carta" className="header-cta">
          Pedí ahora
        </LiquidButton>
        <button
          ref={menuBtn}
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="nav-principal"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
