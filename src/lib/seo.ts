import { findDrink } from '../data/drinks'
import type { Route } from './router'

interface Meta {
  title: string
  description: string
  /** el 404 no se indexa */
  noindex?: boolean
}

const SITE = 'Remolino'

const PAGES: Record<Exclude<Route['name'], 'bebida'>, Meta> = {
  home: {
    title: 'Remolino — matcha & café bar en Córdoba',
    description:
      'Remolino, matcha & café bar en Córdoba. Matcha ceremonial, lattes y frutas que se arremolinan en cada vaso. Pedí online y retirá en Nueva Córdoba, Güemes o Cerro de las Rosas.',
  },
  carta: {
    title: `Carta — ${SITE}`,
    description:
      'Ocho vasos fríos: Classic Matcha, Strawberry Matcha, Spanish Latte, Hojicha, Cold Brew Tonic y más. Precios, tamaños y extras para armarlo a tu gusto.',
  },
  historia: {
    title: `Nuestra historia — ${SITE}`,
    description:
      'De un carrito en el Paseo de las Artes a tres barras en Córdoba. Matcha batido a mano, espresso con paciencia y cero polvos premezclados.',
  },
  locales: {
    title: `Locales — ${SITE}`,
    description:
      'Tres barras en Córdoba: Nueva Córdoba, Güemes y Cerro de las Rosas. Direcciones, horarios y si están abiertas ahora.',
  },
  pedido: {
    title: `Tu pedido — ${SITE}`,
    // sin noindex: Lighthouse lo marca como error de SEO; alcanza con dejarlo fuera del sitemap
    description: 'Revisá tu pedido, elegí retiro o delivery y mandalo por WhatsApp.',
  },
  '404': {
    title: `Página no encontrada — ${SITE}`,
    description: 'La página que buscás no existe. Volvé al inicio o mirá la carta.',
    noindex: true,
  },
}

export function metaFor(route: Route): Meta {
  if (route.name !== 'bebida') return PAGES[route.name]
  const d = findDrink(route.id)
  if (!d) return PAGES['404']
  return { title: `${d.name} — ${SITE}`, description: `${d.description} Desde ${d.price.toLocaleString('es-AR')} pesos.` }
}

function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  document.head.querySelector(selector)?.setAttribute(attr, value)
}

/** Actualiza título, descripción, canonical, Open Graph y robots de la página visible. */
export function applyMeta(route: Route, path: string) {
  const m = metaFor(route)
  const url = __SITE_URL__ + (path.replace(/\/+$/, '') || '/')
  document.title = m.title
  setMeta('meta[name="description"]', 'content', m.description)
  setMeta('link[rel="canonical"]', 'href', url)
  setMeta('meta[property="og:url"]', 'content', url)
  setMeta('meta[property="og:title"]', 'content', m.title)
  setMeta('meta[name="twitter:title"]', 'content', m.title)
  setMeta('meta[property="og:description"]', 'content', m.description)
  setMeta('meta[name="twitter:description"]', 'content', m.description)

  let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
  if (m.noindex) {
    if (!robots) {
      robots = document.createElement('meta')
      robots.name = 'robots'
      document.head.appendChild(robots)
    }
    robots.content = 'noindex'
  } else robots?.remove()
}
