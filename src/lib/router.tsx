import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { findDrink } from '../data/drinks'

/** Router mínimo sobre History API (sin dependencias). */
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') window.addEventListener('popstate', emit)

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  if (to === window.location.pathname + window.location.hash) return
  if (opts.replace) history.replaceState(null, '', to)
  else history.pushState(null, '', to)
  emit()
}

export function usePath() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => window.location.pathname,
    () => '/',
  )
}

export type Route =
  | { name: 'home' }
  | { name: 'carta' }
  | { name: 'bebida'; id: string }
  | { name: 'historia' }
  | { name: 'locales' }
  | { name: 'pedido' }
  | { name: '404' }

export function matchRoute(path: string): Route {
  const p = path.replace(/\/+$/, '') || '/'
  if (p === '/') return { name: 'home' }
  if (p === '/carta') return { name: 'carta' }
  const m = p.match(/^\/carta\/([\w-]+)$/)
  // una bebida que no está en la carta es un 404 desde el router (Bebida no carga la página 404)
  if (m) return findDrink(m[1]) ? { name: 'bebida', id: m[1] } : { name: '404' }
  if (p === '/historia') return { name: 'historia' }
  if (p === '/locales') return { name: 'locales' }
  if (p === '/pedido') return { name: 'pedido' }
  return { name: '404' }
}

export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank' ||
      !href.startsWith('/')
    )
      return
    e.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={handle} {...rest} />
}
