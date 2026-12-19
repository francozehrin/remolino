import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { MENU } from './src/data/drinks.ts'

/** Rutas indexables (el checkout y el 404 quedan fuera). */
const ROUTES = ['/', '/carta', ...MENU.map((d) => `/carta/${d.id}`), '/historia', '/locales']

/**
 * SEO del build:
 * - reemplaza %SITE_URL% en index.html (canonical, Open Graph);
 * - genera sitemap.xml y robots.txt con la URL absoluta del sitio.
 *
 * Sin preload de fuentes, a propósito: medido con Playwright, con crossorigin WebKit descarga cada
 * fuente dos veces y sin crossorigin lo hacen Chromium y Firefox. El CSS ya está en el <head>, así que
 * las fuentes se descubren enseguida; font-display: swap evita texto invisible.
 */
function seo(siteUrl: string): Plugin {
  return {
    name: 'remolino-seo',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html.replaceAll('%SITE_URL%', siteUrl),
    },
    generateBundle() {
      const urls = ROUTES.map((r) => `  <url><loc>${siteUrl}${r === '/' ? '/' : r}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const siteUrl = (env.VITE_SITE_URL || 'https://remolino.vercel.app').replace(/\/+$/, '')
  return {
    plugins: [react(), seo(siteUrl)],
    define: { __SITE_URL__: JSON.stringify(siteUrl) },
  }
})
