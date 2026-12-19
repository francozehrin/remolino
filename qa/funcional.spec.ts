/**
 * QA funcional completo de Remolino. Corre en Chromium, Firefox y WebKit a 1440 y 390 px
 * (ver playwright.config.ts). Cada test falla si hay errores/avisos de consola o requests fallidos
 * (fixture `qa` en helpers.ts) y registra cada control probado en qa/results/rows.jsonl.
 */
import type { Locator, Page, TestInfo } from '@playwright/test'
import { MENU } from '../src/data/drinks.ts'
import { DRINKS_HOME, digits, engine, expect, isMobile, money, newTab, norm, tabKey, test, type QA } from './helpers'

const path = (p: Page) => new URL(p.url()).pathname
const drinkName = (p: Page) => p.locator('#drink-name')
const cz = (p: Page) => p.locator('.drawer-cz')
const cart = (p: Page) => p.locator('.drawer-cart')
const opt = (p: Page, label: string) => cz(p).locator('.seg-opt', { hasText: new RegExp(`^${label}`) })

async function closeWithEscape(p: Page, drawer: Locator) {
  await p.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
}

/** En móvil los links del header están en el menú hamburguesa. */
async function headerLink(p: Page, info: TestInfo, name: string) {
  if (isMobile(info)) {
    await p.locator('.menu-btn').click()
    await expect(p.locator('.menu-btn')).toHaveAttribute('aria-expanded', 'true')
  }
  return p.locator('#nav-principal a', { hasText: name })
}

/* ─────────────────────────── 1 · Barrido genérico ─────────────────────────── */

const SWEEP_ROUTES = ['/', '/carta', '/carta/hojicha-latte', '/historia', '/locales', '/pedido', '/no-existe']
const SEL = 'a[href], button, [role="button"], label, select, summary, [tabindex]:not([tabindex="-1"]):not(input)'

const signature = (p: Page) =>
  p.evaluate(() => {
    const parts: string[] = []
    document.querySelectorAll('body *').forEach((el) => {
      if (el.closest('.cursor')) return
      const a = ['class', 'aria-pressed', 'aria-expanded', 'aria-current', 'aria-checked', 'hidden']
        .map((k) => el.getAttribute(k) || '')
        .join('|')
      const e = el as HTMLInputElement & HTMLDetailsElement
      parts.push(
        el.tagName + a + (e.checked ? 'C' : '') + (e.open ? 'O' : '') + (el === document.activeElement ? 'F' : '') +
          (typeof e.value === 'string' ? e.value.slice(0, 20) : '') + (el.children.length ? '' : (el.textContent || '').slice(0, 40)),
      )
    })
    const s = parts.join(';')
    return location.pathname + ':' + s.length + ':' + s.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0)
  })

for (const route of SWEEP_ROUTES) {
  test.describe('barrido', () => {
    test.use({ seedCart: route === '/pedido' ? [{ key: 'qa1', drinkId: 'mango', qty: 2, size: 'grande', milk: 'avena', shot: null, sweet: 'sin', ice: 'normal', note: '' }] : null })
    test(`cada control visible de ${route} responde`, async ({ page, qa }) => {
      test.setTimeout(900_000)
      const load = async () => {
        await page.goto(route, { waitUntil: 'networkidle' })
        await qa.settle(1000)
      }
      await load()
      const n = await page.locator(SEL).count()
      for (let i = 0; i < n; i++) {
        if (path(page) !== route) await load()
        if ((await page.locator(SEL).count()) !== n) await load()
        const el = page.locator(SEL).nth(i)
        const info = await el
          .evaluate((e) => {
            const cs = getComputedStyle(e)
            const r = e.getBoundingClientRect()
            let o: Element | null = e
            let op = 1
            while (o) {
              op *= +getComputedStyle(o).opacity
              o = o.parentElement
            }
            const vis = r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('[aria-hidden="true"],[inert]') && op > 0.05
            const lbl = e as HTMLLabelElement
            return {
              vis,
              tag: e.tagName.toLowerCase(),
              href: e.getAttribute('href'),
              target: e.getAttribute('target'),
              rel: e.getAttribute('rel') ?? '',
              pressed: e.getAttribute('aria-pressed'),
              control: lbl.control ? (lbl.control as HTMLInputElement).type : null,
              name: (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40),
              disabled: (e as HTMLButtonElement).disabled || e.getAttribute('aria-disabled') === 'true',
            }
          })
          .catch(() => null)
        if (!info || !info.vis || info.name === 'Saltar al contenido') continue
        const label = `${info.tag} "${info.name}"`
        const external = !!info.href && /^(https?:|mailto:|tel:)/.test(info.href)
        const expected = info.href
          ? external
            ? `abre ${new URL(info.href).host} en pestaña nueva`
            : `navega a ${info.href}`
          : info.tag === 'select'
            ? 'cambia el valor elegido'
            : info.tag === 'summary'
              ? 'despliega/oculta el detalle'
              : info.control
                ? 'marca la opción'
                : info.disabled
                  ? 'deshabilitado (aria-disabled)'
                  : 'cambia de estado / abre panel'
        await qa.item(route, label, expected, async () => {
          if (info.disabled) return
          await el.scrollIntoViewIfNeeded()
          await page.waitForTimeout(250)
          const bb = await el.boundingBox()
          if (!bb) throw new Error('sin caja visible')
          const cx = bb.x + bb.width / 2
          const cy = bb.y + bb.height / 2
          const hit = await el.evaluate(
            (e, [x, y]) => {
              const t = document.elementFromPoint(x, y)
              if (!t) return 'nada'
              if (e.contains(t) || t.contains(e) || (e.tagName === 'LABEL' && (e as HTMLLabelElement).control === t)) return 'ok'
              return `${t.tagName.toLowerCase()}.${String((t as HTMLElement).className?.toString() ?? '').split(' ')[0]}`
            },
            [cx, cy],
          )
          if (hit !== 'ok') throw new Error(`tapado por ${hit}`)
          if (external) {
            expect(info.target, 'target').toBe('_blank')
            expect(info.rel, 'rel').toContain('noopener')
            const [popup] = await Promise.all([page.context().waitForEvent('page'), page.mouse.click(cx, cy)])
            expect(popup.url()).toContain(new URL(info.href!).host)
            await popup.close()
            return
          }
          if (info.tag === 'select') {
            const values = await el.evaluate((s) => [...(s as HTMLSelectElement).options].map((o) => o.value).filter(Boolean))
            await el.selectOption(values[0])
            await expect(el).toHaveValue(values[0])
            return
          }
          const before = await signature(page)
          await page.mouse.click(cx, cy)
          if (info.href) {
            const want = info.href.replace(/\/$/, '') || '/'
            await expect.poll(() => path(page)).toBe(want)
            await qa.settle(700)
            if (want !== '/no-existe') expect(await page.evaluate(() => document.documentElement.dataset.route), 'no muestra el 404').not.toBe('404')
            return
          }
          await page.waitForTimeout(info.tag === 'button' ? 850 : 400)
          const after = await signature(page)
          const selected = await el
            .evaluate((e) => e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-current') === 'true' || !!(e as HTMLLabelElement).control?.checked)
            .catch(() => false)
          if (before === after && !selected) throw new Error('no hace nada')
          await page.keyboard.press('Escape')
          await page.waitForTimeout(450)
        })
      }
    })
  })
}

/* ─────────────────────────── 2 · Links rotos ─────────────────────────── */

test('links: internos sin 404 y externos con href, target y rel válidos', async ({ page, qa, request }) => {
  const seen = new Map<string, { target: string | null; rel: string; from: string }>()
  for (const r of ['/', '/carta', ...MENU.map((d) => `/carta/${d.id}`), '/historia', '/locales', '/pedido', '/no-existe']) {
    await page.goto(r, { waitUntil: 'networkidle' })
    const links = await page.$$eval('a[href]', (as) => as.map((a) => ({ href: a.getAttribute('href')!, target: a.getAttribute('target'), rel: a.getAttribute('rel') ?? '' })))
    for (const l of links) if (!seen.has(l.href)) seen.set(l.href, { ...l, from: r })
  }
  for (const [href, l] of seen) {
    if (href.startsWith('#')) {
      await qa.item(l.from, `link ${href}`, 'ancla existente', async () => {
        await page.goto(l.from)
        expect(await page.locator(href).count()).toBeGreaterThan(0)
      })
    } else if (href.startsWith('/')) {
      await qa.item(l.from, `link ${href}`, 'responde 200 y no muestra el 404', async () => {
        expect((await request.get(href)).status()).toBe(200)
        await page.goto(href, { waitUntil: 'networkidle' })
        await expect.poll(() => page.evaluate(() => document.documentElement.dataset.route)).not.toBe('404')
      })
    } else {
      await qa.item(l.from, `link externo ${href.slice(0, 60)}`, 'URL válida, target="_blank", rel con noopener', async () => {
        const u = new URL(href)
        expect(u.protocol).toBe('https:')
        expect(['instagram.com', 'www.google.com', 'wa.me']).toContain(u.host)
        expect(l.target).toBe('_blank')
        expect(l.rel).toContain('noopener')
      })
    }
  }
  await qa.item('/carta/no-existe', 'ruta /carta/<id inexistente>', 'muestra el 404 con la marca', async () => {
    await page.goto('/carta/no-existe', { waitUntil: 'networkidle' })
    await expect(page.locator('h1')).toHaveAttribute('aria-label', 'SE VOLCÓ EL VASO')
  })
})

/* ─────────────────────────── 3 · Home ─────────────────────────── */

test.describe('home', () => {
  test('flechas, miniaturas, toggle Matcha/Café, teclado ←/→ y Ver bebida', async ({ page, qa }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(drinkName(page)).toHaveText('Classic Matcha')
    const thumbCurrent = () => page.locator('.thumb[aria-current="true"]').getAttribute('aria-label')

    await qa.item('/', 'flecha "Bebida siguiente"', 'pasa a la bebida 2 (Strawberry Matcha)', async () => {
      await page.getByRole('button', { name: 'Bebida siguiente' }).click()
      await expect(drinkName(page)).toHaveText('Strawberry Matcha')
      expect(await thumbCurrent()).toContain('Strawberry Matcha')
    })
    await qa.settle()
    await qa.item('/', 'flecha "Bebida anterior"', 'vuelve a Classic Matcha', async () => {
      await page.getByRole('button', { name: 'Bebida anterior' }).click()
      await expect(drinkName(page)).toHaveText('Classic Matcha')
    })
    await qa.settle()
    await qa.item('/', 'flecha anterior en la primera', 'da la vuelta a Mango (4 de 4)', async () => {
      await page.getByRole('button', { name: 'Bebida anterior' }).click()
      await expect(drinkName(page)).toHaveText('Mango')
    })
    await qa.settle()
    for (const name of ['Spanish Latte', 'Strawberry Matcha', 'Classic Matcha', 'Mango']) {
      await qa.item('/', `miniatura "${name}"`, `muestra ${name} y la marca como actual`, async () => {
        await page.locator(`.thumb[aria-label^="${name} ("]`).click()
        await expect(drinkName(page)).toHaveText(name)
        await expect(page.locator(`.thumb[aria-label^="${name} ("]`)).toHaveAttribute('aria-current', 'true')
      })
      await qa.settle()
    }
    await qa.item('/', 'toggle "Café"', 'salta a Spanish Latte y queda activo', async () => {
      await page.locator('.toggle-btn', { hasText: 'Café' }).click()
      await expect(drinkName(page)).toHaveText('Spanish Latte')
      await expect(page.locator('.toggle-btn', { hasText: 'Café' })).toHaveAttribute('aria-pressed', 'true')
    })
    await qa.settle()
    await qa.item('/', 'toggle "Matcha"', 'vuelve a Classic Matcha y queda activo', async () => {
      await page.locator('.toggle-btn', { hasText: 'Matcha' }).click()
      await expect(drinkName(page)).toHaveText('Classic Matcha')
      await expect(page.locator('.toggle-btn', { hasText: 'Matcha' })).toHaveAttribute('aria-pressed', 'true')
    })
    await qa.settle()
    await qa.item('/', 'tecla →', 'pasa a la bebida siguiente', async () => {
      await page.locator('body').click({ position: { x: 5, y: 300 } })
      await page.keyboard.press('ArrowRight')
      await expect(drinkName(page)).toHaveText('Strawberry Matcha')
    })
    await qa.settle()
    await qa.item('/', 'tecla ←', 'vuelve a la anterior', async () => {
      await page.keyboard.press('ArrowLeft')
      await expect(drinkName(page)).toHaveText('Classic Matcha')
    })
    await qa.settle()
    await qa.item('/', 'botón "Ver bebida"', 'abre el panel "Hacelo tuyo" con la bebida visible', async () => {
      await page.getByRole('button', { name: 'Ver bebida: Classic Matcha' }).click()
      await expect(cz(page).locator('.cz-name')).toHaveText('Classic Matcha')
    })
    await qa.item('/', 'panel › "Cerrar"', 'cierra el panel', async () => {
      await cz(page).getByRole('button', { name: 'Cerrar', exact: true }).click()
      await expect(cz(page)).toHaveCount(0)
    })
    await qa.item('/', 'tecla → con el panel abierto', 'no mueve el carrusel de atrás', async () => {
      await page.getByRole('button', { name: 'Ver bebida: Classic Matcha' }).click()
      await expect(cz(page)).toHaveCount(1)
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(500)
      await closeWithEscape(page, cz(page))
      await expect(drinkName(page)).toHaveText('Classic Matcha')
    })
  })

  test('clicks rápidos repetidos durante la transición no rompen el carrusel', async ({ page, qa }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const next = page.getByRole('button', { name: 'Bebida siguiente' })
    await qa.item('/', 'flecha siguiente ×6 en ráfaga', 'avanza una sola bebida (bloqueo de 750 ms)', async () => {
      // ráfaga real: 6 clics en el mismo frame (los clics de Playwright uno por uno tardan distinto según el motor)
      await next.evaluate((b) => {
        for (let i = 0; i < 6; i++) (b as HTMLButtonElement).click()
      })
      await qa.settle(1200)
      await expect(drinkName(page)).toHaveText('Strawberry Matcha')
    })
    await qa.item('/', 'flecha siguiente ×15 cada 100 ms', 'el texto, la miniatura actual y el contador quedan sincronizados', async () => {
      for (let i = 0; i < 15; i++) {
        await next.click()
        await page.waitForTimeout(100)
      }
      await qa.settle(1500)
      const name = (await drinkName(page).textContent())!.trim()
      expect(DRINKS_HOME).toContain(name)
      await expect(page.locator('.thumb[aria-current="true"]')).toHaveAttribute('aria-label', new RegExp(`^${name} \\(`))
      const n = DRINKS_HOME.indexOf(name) + 1
      await expect(page.locator('.counter-digit').last()).toHaveText(String(n).padStart(2, '0'))
      expect(await page.locator('.cup-img').count(), 'un solo vaso en pantalla').toBeLessThanOrEqual(2)
    })
    await qa.item('/', 'miniaturas ×4 en ráfaga', 'termina en una bebida válida y sincronizada', async () => {
      for (const n of ['Mango', 'Spanish Latte', 'Classic Matcha', 'Strawberry Matcha']) await page.locator(`.thumb[aria-label^="${n} ("]`).click()
      await qa.settle(1500)
      const name = (await drinkName(page).textContent())!.trim()
      await expect(page.locator('.thumb[aria-current="true"]')).toHaveAttribute('aria-label', new RegExp(`^${name} \\(`))
    })
  })

  test('rueda (desktop) sin saltear bebidas · swipe (móvil)', async ({ page, qa }, info) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    if (!isMobile(info)) {
      await page.mouse.move(720, 450)
      await qa.item('/', 'rueda: un paso hacia abajo', 'pasa exactamente a la bebida siguiente', async () => {
        await page.mouse.wheel(0, 120)
        await expect(drinkName(page)).toHaveText('Strawberry Matcha')
      })
      await qa.item('/', 'rueda: inercia de trackpad (20 eventos chicos)', 'no saltea bebidas', async () => {
        // inercia de trackpad: 40 eventos chicos cada ~16 ms, disparados dentro de la página (con 6 navegadores
        // en paralelo, mouse.wheel de a uno llega con huecos de cientos de ms que no se parecen a un trackpad)
        // (espera activa: los timers del test también se atrasan con la máquina cargada)
        await page.evaluate(() => {
          for (let i = 0; i < 40; i++) {
            window.dispatchEvent(new WheelEvent('wheel', { deltaY: 25 - i * 0.5, bubbles: true }))
            const t = performance.now()
            while (performance.now() - t < 16) {
              /* 16 ms exactos entre eventos, como un trackpad */
            }
          }
        })
        await page.waitForTimeout(600)
        await expect(drinkName(page)).toHaveText('Strawberry Matcha')
      })
      await page.waitForTimeout(1300)
      await qa.item('/', 'rueda: otro paso después de soltar', 'pasa a la siguiente (Spanish Latte)', async () => {
        await page.mouse.wheel(0, 120)
        await expect(drinkName(page)).toHaveText('Spanish Latte')
      })
      await page.waitForTimeout(1300)
      await qa.item('/', 'rueda: hacia arriba', 'vuelve una (Strawberry Matcha)', async () => {
        await page.mouse.wheel(0, -120)
        await expect(drinkName(page)).toHaveText('Strawberry Matcha')
      })
      return
    }
    const swipe = (from: number, to: number) =>
      page.evaluate(
        ([a, b]) => {
          const el = document.querySelector('.stage')!
          try {
            const t = (x: number) => new Touch({ identifier: 1, target: el, clientX: x, clientY: 300 })
            el.dispatchEvent(new TouchEvent('touchstart', { touches: [t(a)], changedTouches: [t(a)], bubbles: true }))
            el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(b)], bubbles: true }))
            return 'ok'
          } catch (e) {
            return String(e)
          }
        },
        [from, to],
      )
    await qa.item('/', 'swipe a la izquierda', 'pasa a la bebida siguiente', async () => {
      const r = await swipe(320, 80)
      if (r !== 'ok') return `SKIP: este motor no permite crear eventos táctiles sintéticos (${r.slice(0, 60)}) — probar a mano`
      await expect(drinkName(page)).toHaveText('Strawberry Matcha')
    })
    await qa.settle()
    await qa.item('/', 'swipe a la derecha', 'vuelve a la anterior', async () => {
      const r = await swipe(80, 320)
      if (r !== 'ok') return `SKIP: sin eventos táctiles sintéticos en este motor — probar a mano`
      await expect(drinkName(page)).toHaveText('Classic Matcha')
    })
    await qa.settle()
    await qa.item('/', 'swipe vertical', 'no cambia de bebida (es scroll)', async () => {
      const r = await page.evaluate(() => {
        const el = document.querySelector('.stage')!
        try {
          const t = (y: number) => new Touch({ identifier: 1, target: el, clientX: 200, clientY: y })
          el.dispatchEvent(new TouchEvent('touchstart', { touches: [t(500)], changedTouches: [t(500)], bubbles: true }))
          el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(200)], bubbles: true }))
          return 'ok'
        } catch (e) {
          return String(e)
        }
      })
      if (r !== 'ok') return 'SKIP: sin eventos táctiles sintéticos en este motor — probar a mano'
      await page.waitForTimeout(600)
      const name = (await drinkName(page).textContent())!.trim()
      expect(['Classic Matcha', 'Strawberry Matcha']).toContain(name)
    })
  })
})

/* ─────────────────────────── 4 · Header, menú y footer ─────────────────────────── */

test('header: logo, navegación, Pedí ahora, carrito y menú móvil', async ({ page, qa }, info) => {
  await page.goto('/historia', { waitUntil: 'networkidle' })
  for (const [name, to] of [
    ['Carta', '/carta'],
    ['Nuestra historia', '/historia'],
    ['Locales', '/locales'],
  ] as const) {
    await qa.item('header', `link "${name}"`, `navega a ${to} y queda marcado como actual`, async () => {
      if (path(page) === to) await page.goto('/', { waitUntil: 'networkidle' })
      await (await headerLink(page, info, name)).click()
      await expect.poll(() => path(page)).toBe(to)
      await qa.settle()
      await expect(page.locator('#nav-principal a', { hasText: name })).toHaveAttribute('aria-current', 'page')
      if (isMobile(info)) await expect(page.locator('.menu-btn')).toHaveAttribute('aria-expanded', 'false')
    })
  }
  await qa.item('header', 'logo "Remolino, inicio"', 'navega al inicio', async () => {
    await page.getByRole('link', { name: 'Remolino, inicio' }).click()
    await expect.poll(() => path(page)).toBe('/')
    await qa.settle()
  })
  await qa.item('header', 'botón "Pedí ahora"', 'navega a la carta', async () => {
    await page.locator('.header-cta').click()
    await expect.poll(() => path(page)).toBe('/carta')
    await qa.settle()
  })
  await qa.item('header', 'carrito vacío', 'abre el carrito con "Tu carrito está vacío"', async () => {
    await page.getByRole('button', { name: 'Ver carrito (vacío)' }).click()
    await expect(cart(page).locator('.cart-empty-title')).toHaveText('Tu carrito está vacío')
  })
  await qa.item('carrito', 'estado vacío › "Ver la carta"', 'cierra el carrito y va a la carta', async () => {
    await page.goto('/historia', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Ver carrito (vacío)' }).click()
    await cart(page).getByRole('link', { name: 'Ver la carta' }).click()
    await expect.poll(() => path(page)).toBe('/carta')
    await expect(cart(page)).toHaveCount(0)
  })
  await qa.item('carrito', '"Cerrar carrito"', 'cierra el panel y devuelve el foco al botón del carrito', async () => {
    await page.getByRole('button', { name: 'Ver carrito (vacío)' }).click()
    await cart(page).getByRole('button', { name: 'Cerrar carrito' }).click()
    await expect(cart(page)).toHaveCount(0)
    await expect(page.locator('.cart-btn')).toBeFocused()
  })
  await qa.item('carrito', 'clic en el fondo oscuro', 'cierra el carrito', async () => {
    await page.getByRole('button', { name: 'Ver carrito (vacío)' }).click()
    await expect(cart(page)).toHaveCount(1)
    await page.mouse.click(10, isMobile(info) ? 60 : 450)
    await expect(cart(page)).toHaveCount(0)
  })
  if (!isMobile(info)) {
    await qa.item('header', 'menú hamburguesa', 'oculto en desktop', async () => {
      await expect(page.locator('.menu-btn')).toBeHidden()
    })
    return
  }
  const btn = page.locator('.menu-btn')
  await qa.item('menú móvil', 'botón "Abrir menú"', 'abre el menú (aria-expanded) y muestra los links', async () => {
    await btn.click()
    await expect(btn).toHaveAttribute('aria-expanded', 'true')
    await expect(btn).toHaveAttribute('aria-label', 'Cerrar menú')
    await expect(page.locator('#nav-principal a').first()).toBeVisible()
  })
  await qa.item('menú móvil', 'botón "Cerrar menú"', 'cierra el menú', async () => {
    await btn.click()
    await expect(btn).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('#nav-principal a').first()).toBeHidden()
  })
  await qa.item('menú móvil', 'Escape con el foco en un link del menú', 'cierra el menú y el foco vuelve al botón', async () => {
    await btn.click()
    const link = page.locator('#nav-principal a').first()
    await expect(link).toBeVisible()
    await page.waitForTimeout(400) // termina de abrirse (mientras anima no es enfocable)
    await link.focus()
    const focusable = await link.evaluate((a) => a === document.activeElement)
    await page.keyboard.press('Escape')
    await expect(btn).toHaveAttribute('aria-expanded', 'false')
    if (!focusable) return `SKIP: ${engine(info)} móvil no enfoca links por programa (como iOS); se verificó que Escape cierra el menú`
    await expect(btn).toBeFocused()
  })
})

test('footer: links, crédito y redes', async ({ page, qa }) => {
  for (const [name, to] of [
    ['Inicio', '/'],
    ['Carta', '/carta'],
    ['Nuestra historia', '/historia'],
    ['Locales', '/locales'],
    ['Tu pedido', '/pedido'],
  ] as const) {
    await qa.item('footer', `link "${name}"`, `navega a ${to}`, async () => {
      await page.goto(to === '/locales' ? '/historia' : '/locales', { waitUntil: 'networkidle' })
      await page.locator('footer a', { hasText: name }).click()
      await expect.poll(() => path(page)).toBe(to)
    })
  }
  await qa.item('footer', 'crédito "@francozehrin"', 'abre instagram.com/francozehrin en pestaña nueva (noopener)', async () => {
    await page.goto('/carta', { waitUntil: 'networkidle' })
    const a = page.locator('footer a', { hasText: '@francozehrin' })
    await expect(a).toHaveAttribute('href', 'https://instagram.com/francozehrin')
    await expect(a).toHaveAttribute('target', '_blank')
    await expect(a).toHaveAttribute('rel', /noopener/)
    const [popup] = await Promise.all([page.context().waitForEvent('page'), a.click()])
    expect(popup.url()).toContain('instagram.com/francozehrin')
    await popup.close()
  })
  await qa.item('footer', '@remolino.bar / hola@remolino.bar', 'texto (marca ficticia: sin link a cuentas reales)', async () => {
    await expect(page.locator('footer a', { hasText: 'remolino.bar' })).toHaveCount(0)
  })
})

/* ─────────────────────────── 5 · Carta y ficha ─────────────────────────── */

test('carta: filtros, tarjetas y botones Pedir', async ({ page, qa }) => {
  await page.goto('/carta', { waitUntil: 'networkidle' })
  const cards = page.locator('.menu-grid > li')
  for (const [f, n] of [
    ['Matcha & té', 4],
    ['Café', 3],
    ['Frutal', 1],
    ['Todas', 8],
  ] as const) {
    await qa.item('/carta', `filtro "${f}"`, `muestra ${n} vasos y queda activo`, async () => {
      const b = page.locator('.filter-btn', { hasText: f })
      await b.click()
      await expect(b).toHaveAttribute('aria-pressed', 'true')
      await expect(cards).toHaveCount(n)
    })
  }
  for (const d of MENU) {
    await qa.item('/carta', `botón "Pedir ${d.name}"`, `abre el panel de ${d.name} con su precio base`, async () => {
      await page.getByRole('button', { name: `Pedir ${d.name}` }).click()
      await expect(cz(page).locator('.cz-name')).toHaveText(d.name)
      expect(digits(await cz(page).locator('.cz-add .aprice-n').last().textContent())).toBe(d.price)
      await closeWithEscape(page, cz(page))
    })
  }
  for (const d of MENU) {
    await qa.item('/carta', `tarjeta "${d.name}"`, `navega a /carta/${d.id}`, async () => {
      await page.locator(`a.menu-card[href="/carta/${d.id}"]`).click()
      await expect.poll(() => path(page)).toBe(`/carta/${d.id}`)
      await expect(page.locator('h1')).toContainText(d.name)
      await page.goBack()
      await expect.poll(() => path(page)).toBe('/carta')
      await qa.settle()
    })
  }
})

test('ficha de cada bebida: Pedir, migas y Anterior/Siguiente', async ({ page, qa }) => {
  for (const d of MENU) {
    const r = `/carta/${d.id}`
    await page.goto(r, { waitUntil: 'networkidle' })
    await qa.item(r, `botón "Pedir ${d.name}"`, 'abre el panel sin el link "Ver ficha completa"', async () => {
      await page.locator('.drink-page').getByRole('button', { name: `Pedir ${d.name}` }).click()
      await expect(cz(page).locator('.cz-name')).toHaveText(d.name)
      await expect(cz(page).locator('.cz-link')).toHaveCount(0)
      await closeWithEscape(page, cz(page))
    })
    for (const which of ['anterior', 'siguiente']) {
      await qa.item(r, `pager "${which}"`, 'navega a la bebida vecina', async () => {
        await page.goto(r, { waitUntil: 'networkidle' })
        const link = page.locator(`.pager-${which}`)
        const href = await link.getAttribute('href')
        const name = (await link.locator('.pager-name').textContent())!.trim()
        await link.click()
        await expect.poll(() => path(page)).toBe(href)
        await expect(page.locator('h1')).toContainText(name)
      })
    }
  }
  await qa.item('/carta/mango', 'migas "Carta"', 'vuelve a la carta', async () => {
    await page.goto('/carta/mango', { waitUntil: 'networkidle' })
    await page.locator('.crumbs a', { hasText: 'Carta' }).click()
    await expect.poll(() => path(page)).toBe('/carta')
  })
})

/* ─────────────────────────── 6 · Historia, Locales, 404 ─────────────────────────── */

test('historia y 404: botones de acción', async ({ page, qa }) => {
  for (const [r, name, to] of [
    ['/historia', 'Ver locales', '/locales'],
    ['/historia', 'Ver la carta', '/carta'],
    ['/no-existe', 'Volver al inicio', '/'],
    ['/no-existe', 'Ver la carta', '/carta'],
  ] as const) {
    await qa.item(r, `botón "${name}"`, `navega a ${to}`, async () => {
      await page.goto(r, { waitUntil: 'networkidle' })
      await page.locator('main').getByRole('link', { name }).last().click()
      await expect.poll(() => path(page)).toBe(to)
    })
  }
  await qa.item('/no-existe', 'página 404', 'muestra la marca, noindex y título propio', async () => {
    await page.goto('/no-existe', { waitUntil: 'networkidle' })
    await expect(page.locator('h1')).toHaveAttribute('aria-label', 'SE VOLCÓ EL VASO')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
    await expect(page).toHaveTitle(/no encontrada/)
  })
})

test('locales: selección de barra, pines del mapa y Cómo llegar', async ({ page, qa }) => {
  await page.goto('/locales', { waitUntil: 'networkidle' })
  for (const b of ['Güemes', 'Cerro de las Rosas', 'Nueva Córdoba']) {
    await qa.item('/locales', `nombre "${b}" (botón)`, 'marca la barra y su pin como activos', async () => {
      await page.locator('.local-select', { hasText: b }).click()
      await expect(page.locator('.local-select', { hasText: b })).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator(`.map-pin[aria-label$="${b}"]`)).toHaveAttribute('aria-pressed', 'true')
    })
  }
  for (const b of ['Cerro de las Rosas', 'Güemes', 'Nueva Córdoba']) {
    await qa.item('/locales', `pin del mapa "${b}"`, 'marca la barra correspondiente', async () => {
      await page.locator(`.map-pin[aria-label$="${b}"]`).click()
      await expect(page.locator('.local-select', { hasText: b })).toHaveAttribute('aria-pressed', 'true')
    })
  }
  for (const b of ['Nueva Córdoba', 'Güemes', 'Cerro de las Rosas']) {
    await qa.item('/locales', `"Cómo llegar" a ${b}`, 'abre Google Maps con la dirección en Córdoba (pestaña nueva, noopener)', async () => {
      const a = page.getByRole('link', { name: `Cómo llegar a Remolino ${b} (abre Google Maps)` })
      await expect(a).toHaveAttribute('target', '_blank')
      await expect(a).toHaveAttribute('rel', /noopener/)
      const href = (await a.getAttribute('href'))!
      expect(decodeURIComponent(href)).toContain(`${b}, Córdoba, Argentina`)
      const [popup] = await Promise.all([page.context().waitForEvent('page'), a.click()])
      expect(popup.url()).toContain('google.com/maps')
      await popup.close()
    })
  }
})

/* ─────────────────────────── 7 · Pedido: panel y carrito ─────────────────────────── */

const FULL = ['Grande', 'Avena', 'Espresso', 'Miel', 'Poco hielo']

async function openPanel(p: Page, name: string) {
  if (path(p) !== '/carta') await p.goto('/carta', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: `Pedir ${name}` }).click()
  await expect(cz(p).locator('.cz-name')).toHaveText(name)
}
const panelTotal = async (p: Page) => digits(await cz(p).locator('.cz-add .aprice-n').last().textContent())
async function addFromPanel(p: Page) {
  await cz(p).locator('.cz-add').click()
  await expect(cz(p)).toHaveCount(0)
  await p.waitForTimeout(900)
}
async function openCart(p: Page) {
  await p.locator('.cart-btn').click()
  await expect(cart(p)).toHaveCount(1)
  await p.waitForTimeout(400)
}
const rows = (p: Page) => cart(p).locator('.cart-row')
const subtotal = async (p: Page) => digits(await cart(p).locator('.cart-sub strong').textContent())

test('panel "Hacelo tuyo": cada opción, precio, nota, cantidad, cerrar', async ({ page, qa }, info) => {
  await openPanel(page, 'Classic Matcha')
  await qa.item('panel', 'precio sin opciones', 'Mediano $ 5.800', async () => expect(await panelTotal(page)).toBe(5800))
  const steps: [string, number][] = [
    ['Grande', 6600],
    ['Mediano', 5800],
    ['Grande', 6600],
    ['Avena', 7300],
    ['Almendra', 7300],
    ['Coco', 7300],
    ['Clásica', 6600],
    ['Avena', 7300],
    ['Matcha', 8200],
    ['Sin shot', 7300],
    ['Espresso', 8200],
    ['Vainilla', 8200],
    ['Caramelo', 8200],
    ['Sin endulzar', 8200],
    ['Miel', 8200],
    ['Sin hielo', 8200],
    ['Normal', 8200],
    ['Poco hielo', 8200],
  ]
  for (const [o, price] of steps) {
    await qa.item('panel', `opción "${o}"`, `queda marcada y el total pasa a ${money(price)}`, async () => {
      await opt(page, o).click()
      await expect(opt(page, o).locator('input')).toBeChecked()
      await expect.poll(() => panelTotal(page)).toBe(price)
    })
  }
  await qa.item('panel', 'nota', 'acepta texto, cuenta caracteres y corta en 120', async () => {
    const t = cz(page).locator('textarea')
    await t.fill('x'.repeat(150))
    expect((await t.inputValue()).length).toBe(120)
    await expect(cz(page).locator('.field-count')).toContainText('120/120')
    await t.fill('Sin bombilla')
  })
  await qa.item('panel', 'botón "−" en cantidad 1', 'no baja de 1 (aria-disabled)', async () => {
    const minus = cz(page).getByRole('button', { name: 'Restar uno' })
    await expect(minus).toHaveAttribute('aria-disabled', 'true')
    await minus.click({ force: true }) // Playwright no hace clic en aria-disabled si no se fuerza
    await expect(cz(page).locator('.qty-n')).toHaveText('1')
  })
  await qa.item('panel', 'botón "+" ×9', 'cantidad 10 y total 10 × $ 8.200 = $ 82.000', async () => {
    for (let i = 0; i < 9; i++) await cz(page).getByRole('button', { name: 'Sumar uno' }).click()
    await expect(cz(page).locator('.qty-n')).toHaveText('10')
    await expect.poll(() => panelTotal(page)).toBe(82000)
  })
  await qa.item('panel', 'botón "−"', 'baja a 9 ($ 73.800)', async () => {
    await cz(page).getByRole('button', { name: 'Restar uno' }).click()
    await expect.poll(() => panelTotal(page)).toBe(73800)
    await cz(page).getByRole('button', { name: 'Sumar uno' }).click()
  })
  await qa.item('panel', 'clic en el fondo oscuro', 'cierra el panel sin agregar', async () => {
    await page.mouse.click(10, isMobile(info) ? 40 : 450)
    await expect(cz(page)).toHaveCount(0)
    await expect(page.locator('.cart-btn')).toHaveAttribute('aria-label', 'Ver carrito (vacío)')
  })
  await qa.item('panel', 'link "Ver ficha completa"', 'cierra el panel y abre la ficha', async () => {
    await openPanel(page, 'Mango')
    await cz(page).locator('.cz-link').click()
    await expect.poll(() => path(page)).toBe('/carta/mango')
    await expect(cz(page)).toHaveCount(0)
  })
  await qa.item('panel', 'Cold Brew Tonic', 'no ofrece leche vegetal (no lleva leche)', async () => {
    await openPanel(page, 'Cold Brew Tonic')
    await expect(opt(page, 'Avena')).toHaveCount(0)
    await closeWithEscape(page, cz(page))
  })
  await qa.item('panel', 'Coconut Matcha', 'la leche de coco es la de la casa: no se cobra ni se ofrece como extra', async () => {
    await openPanel(page, 'Coconut Matcha')
    await expect(opt(page, 'Coco \\(de la casa\\)')).toHaveCount(1)
    await expect(cz(page).locator('.seg-opt', { hasText: /^Coco$/ })).toHaveCount(0)
    await closeWithEscape(page, cz(page))
  })
})

test('carrito: sumar iguales, separar distintas, +/−, editar conserva, eliminar → vacío, finalizar', async ({ page, qa }) => {
  await qa.item('panel', '"Agregar" sin opciones', 'agrega 1 Classic Matcha Mediano ($ 5.800) y el contador muestra 1', async () => {
    await openPanel(page, 'Classic Matcha')
    await addFromPanel(page)
    await expect(page.locator('.cart-btn')).toHaveAttribute('aria-label', 'Ver carrito: 1 producto')
  })
  await qa.item('carrito', 'misma bebida con las mismas opciones', 'se suma al ítem existente (1 fila, cantidad 2)', async () => {
    await openPanel(page, 'Classic Matcha')
    await addFromPanel(page)
    await openCart(page)
    await expect(rows(page)).toHaveCount(1)
    await expect(rows(page).first().locator('.qty-n')).toHaveText('2')
    expect(await subtotal(page)).toBe(11600)
    await closeWithEscape(page, cart(page))
  })
  await qa.item('carrito', 'misma bebida con otras opciones (todas)', 'va como ítem aparte', async () => {
    await openPanel(page, 'Classic Matcha')
    for (const o of FULL) await opt(page, o).click()
    await cz(page).locator('textarea').fill('Sin bombilla')
    for (let i = 0; i < 9; i++) await cz(page).getByRole('button', { name: 'Sumar uno' }).click()
    await expect.poll(() => panelTotal(page)).toBe(82000)
    await addFromPanel(page)
    await openCart(page)
    await expect(rows(page)).toHaveCount(2)
    await expect(rows(page).nth(1).locator('.cart-opts')).toHaveText('Grande · Avena · Shot espresso · Miel · Poco hielo')
    await expect(rows(page).nth(1).locator('.cart-note')).toHaveText('“Sin bombilla”')
    expect(digits(await rows(page).nth(1).locator('.cart-price').textContent())).toBe(82000)
    expect(await subtotal(page)).toBe(93600)
  })
  await qa.item('carrito', '"+" en un ítem', 'suma uno y actualiza subtotal', async () => {
    await rows(page).first().getByRole('button', { name: 'Sumar uno' }).click()
    await expect(rows(page).first().locator('.qty-n')).toHaveText('3')
    expect(await subtotal(page)).toBe(99400)
  })
  await qa.item('carrito', '"−" en un ítem', 'resta uno y actualiza subtotal', async () => {
    await rows(page).first().getByRole('button', { name: 'Restar uno' }).click()
    await expect(rows(page).first().locator('.qty-n')).toHaveText('2')
    expect(await subtotal(page)).toBe(93600)
  })
  await qa.item('carrito', '"Editar" un ítem', 'abre el panel con todo lo elegido (opciones, nota y cantidad)', async () => {
    await rows(page).nth(1).getByRole('button', { name: 'Editar Classic Matcha' }).click()
    await expect(cz(page)).toHaveCount(1)
    for (const o of FULL) await expect(opt(page, o).locator('input')).toBeChecked()
    await expect(cz(page).locator('textarea')).toHaveValue('Sin bombilla')
    await expect(cz(page).locator('.qty-n')).toHaveText('10')
    await expect(cz(page).locator('.cz-add')).toContainText('Guardar')
  })
  await qa.item('carrito', '"Guardar" tras editar', 'aplica el cambio en el mismo ítem', async () => {
    await opt(page, 'Mediano').click()
    await cz(page).locator('.cz-add').click()
    await expect(cz(page)).toHaveCount(0)
    await expect(rows(page)).toHaveCount(2)
    await expect(rows(page).nth(1).locator('.cart-opts')).toHaveText('Mediano · Avena · Shot espresso · Miel · Poco hielo')
    expect(await subtotal(page)).toBe(11600 + 74000)
  })
  await qa.item('carrito', 'editar hasta igualar a otro ítem', 'se fusionan en uno', async () => {
    await rows(page).nth(1).getByRole('button', { name: 'Editar Classic Matcha' }).click()
    for (const o of ['Clásica', 'Sin shot', 'Sin endulzar', 'Normal']) await opt(page, o).click()
    await cz(page).locator('textarea').fill('')
    await cz(page).locator('.cz-add').click()
    await expect(rows(page)).toHaveCount(1)
    await expect(rows(page).first().locator('.qty-n')).toHaveText('12')
  })
  await qa.item('carrito', '"Finalizar pedido"', 'cierra el carrito y va a /pedido', async () => {
    await cart(page).locator('.cart-go').click()
    await expect.poll(() => path(page)).toBe('/pedido')
    await expect(cart(page)).toHaveCount(0)
    await expect(page.locator('.steps')).toBeVisible()
  })
  await qa.item('carrito', '"Eliminar" el último ítem', 'muestra "Tu carrito está vacío" con botón a la carta', async () => {
    await openCart(page)
    await rows(page).first().getByRole('button', { name: 'Eliminar Classic Matcha' }).click()
    await expect(cart(page).locator('.cart-empty-title')).toHaveText('Tu carrito está vacío')
    await expect(cart(page).getByRole('link', { name: 'Ver la carta' })).toBeVisible()
    await expect(page.locator('.cart-btn')).toHaveAttribute('aria-label', 'Ver carrito (vacío)')
  })
  await qa.item('/pedido', 'checkout con el carrito vaciado', 'pasa al estado "El vaso está vacío" sin errores', async () => {
    await closeWithEscape(page, cart(page))
    await expect(page.locator('h1')).toHaveAttribute('aria-label', 'EL VASO ESTÁ VACÍO')
  })
})

test('carrito persistente: recargar y otra pestaña', async ({ page, context, qa }) => {
  await openPanel(page, 'Mango')
  await opt(page, 'Grande').click()
  await addFromPanel(page)
  await qa.item('carrito', 'recargar la página', 'el carrito sigue ahí (Mango Grande)', async () => {
    await page.reload({ waitUntil: 'networkidle' })
    await expect(page.locator('.cart-btn')).toHaveAttribute('aria-label', 'Ver carrito: 1 producto')
    await openCart(page)
    await expect(rows(page).first().locator('.cart-opts')).toHaveText('Grande')
    await closeWithEscape(page, cart(page))
  })
  const other = await newTab(context, '/historia')
  await qa.item('carrito', 'otra pestaña', 've el mismo carrito', async () => {
    await expect(other.locator('.cart-btn')).toHaveAttribute('aria-label', 'Ver carrito: 1 producto')
  })
  await qa.item('carrito', 'agregar en una pestaña', 'la otra se actualiza sola', async () => {
    await openPanel(page, 'Hojicha Latte')
    await addFromPanel(page)
    await expect(other.locator('.cart-btn')).toHaveAttribute('aria-label', 'Ver carrito: 2 productos')
  })
  await qa.item('carrito', 'vaciar en la otra pestaña', 'la primera se actualiza sola', async () => {
    await other.locator('.cart-btn').click()
    for (let i = 0; i < 2; i++) await other.locator('.drawer-cart .cart-row').first().getByRole('button', { name: /^Eliminar/ }).click()
    await expect(page.locator('.cart-btn')).toHaveAttribute('aria-label', 'Ver carrito (vacío)')
  })
  await other.close()
})

/* ─────────────────────────── 8 · Checkout ─────────────────────────── */

/** Miércoles 16/12/2026 11:00 en Córdoba (UTC−3): todas las barras abiertas, horarios deterministas. */
const WED_11 = new Date('2026-12-16T14:00:00Z')

/**
 * Corre solo `Date` a la fecha pedida, con el tiempo avanzando normalmente. (page.clock.setFixedTime
 * congela también el reloj de las animaciones: los paneles nunca terminaban de cerrarse en el test.)
 */
async function atCordobaTime(p: Page, at: Date) {
  await p.addInitScript((target) => {
    const RealDate = Date
    const delta = target - RealDate.now()
    class ShiftedDate extends RealDate {
      constructor(...args: ConstructorParameters<typeof Date> | []) {
        if (args.length) super(...(args as [number]))
        else super(RealDate.now() + delta)
      }
      static now() {
        return RealDate.now() + delta
      }
    }
    ;(globalThis as { Date: DateConstructor }).Date = ShiftedDate as DateConstructor
  }, at.getTime())
}

async function waText(p: Page, click: () => Promise<unknown>) {
  const [popup] = await Promise.all([p.context().waitForEvent('page'), click()])
  const u = new URL(popup.url())
  await popup.close()
  return { host: u.host + u.pathname, text: norm(u.searchParams.get('text')).replace(/ ?\n ?/g, '\n') }
}

test.describe('checkout', () => {
  test('retiro + hora elegida: validaciones, mensaje de WhatsApp y confirmación', async ({ page, qa }) => {
    await atCordobaTime(page, WED_11)
    await openPanel(page, 'Classic Matcha')
    for (const o of FULL) await opt(page, o).click()
    await cz(page).locator('textarea').fill('Sin bombilla')
    for (let i = 0; i < 9; i++) await cz(page).getByRole('button', { name: 'Sumar uno' }).click()
    await addFromPanel(page)
    await openPanel(page, 'Mango')
    await addFromPanel(page)
    await page.goto('/pedido', { waitUntil: 'networkidle' })
    const step = page.locator('.step.is-current')

    await qa.item('/pedido', 'paso 1 › "Retiro en local"', 'viene elegido, sin cargo de envío', async () => {
      await expect(page.locator('.choice', { hasText: 'Retiro en local' }).locator('input')).toBeChecked()
      await expect(page.locator('.checkout-aside .sum-totals')).toContainText('Retirás vos')
    })
    await qa.item('/pedido', 'paso 1 › barra "Güemes"', 'queda elegida', async () => {
      await page.locator('.choice', { hasText: 'Güemes · Belgrano 812' }).click()
      await expect(page.locator('.choice', { hasText: 'Güemes · Belgrano 812' }).locator('input')).toBeChecked()
    })
    await qa.item('/pedido', 'paso 1 › "Continuar"', 'abre el paso 2', async () => {
      await step.getByRole('button', { name: 'Continuar' }).click()
      await expect(page.locator('.step.is-current h2')).toHaveText(/Tus datos/)
    })
    await qa.item('/pedido', 'paso 2 › "Continuar" con campos vacíos', 'muestra errores de nombre y teléfono, y enfoca el primero', async () => {
      await page.locator('.step.is-current').getByRole('button', { name: 'Continuar' }).click()
      await expect(page.locator('.field-error')).toHaveText(['Ingresá tu nombre.', 'Ingresá un teléfono para avisarte cuando esté listo.'])
      await expect(page.getByLabel('Nombre')).toBeFocused()
    })
    await qa.item('/pedido', 'paso 2 › teléfono con letras', 'error "Usá solo números"', async () => {
      await page.getByLabel('Nombre').fill('Ana Pérez')
      await page.getByLabel('Teléfono').fill('351 5ab')
      await page.getByLabel('Teléfono').blur()
      await expect(page.locator('.field-error')).toHaveText([/Usá solo números/])
    })
    await qa.item('/pedido', 'paso 2 › teléfono corto', 'error "entre 8 y 13 dígitos"', async () => {
      await page.getByLabel('Teléfono').fill('351 555')
      await expect(page.locator('.field-error')).toHaveText([/entre 8 y 13 dígitos/])
    })
    await page.getByLabel('Teléfono').fill('351 555-1234')
    await qa.item('/pedido', 'paso 2 › "Elegir hora"', 'muestra el selector con horarios desde las 11:30', async () => {
      await page.locator('.choice', { hasText: 'Elegir hora' }).click()
      await expect(page.getByLabel('Hora de retiro')).toBeVisible()
      const first = await page.getByLabel('Hora de retiro').locator('option').nth(1).getAttribute('value')
      expect(first).toBe('11:30')
    })
    await qa.item('/pedido', 'paso 2 › "Continuar" sin hora', 'error "Elegí un horario"', async () => {
      await page.locator('.step.is-current').getByRole('button', { name: 'Continuar' }).click()
      await expect(page.locator('.field-error')).toHaveText(['Elegí un horario.'])
    })
    await qa.item('/pedido', 'paso 2 › selector de hora', 'acepta 12:00 y pasa al paso 3', async () => {
      await page.getByLabel('Hora de retiro').selectOption('12:00')
      await page.locator('.step.is-current').getByRole('button', { name: 'Continuar' }).click()
      await expect(page.locator('.step.is-current h2')).toHaveText(/Pago/)
    })
    for (const pay of ['Mercado Pago', 'Efectivo', 'Transferencia']) {
      await qa.item('/pedido', `paso 3 › "${pay}"`, 'queda elegido', async () => {
        await page.locator('.step.is-current .choice', { hasText: pay }).click()
        await expect(page.locator('.step.is-current .choice', { hasText: pay }).locator('input')).toBeChecked()
      })
    }
    await qa.item('/pedido', 'paso 3 › "Ver resumen"', 'abre el resumen con los datos', async () => {
      await page.locator('.step.is-current').getByRole('button', { name: 'Ver resumen' }).click()
      await expect(page.locator('.step.is-current h2')).toHaveText(/Resumen/)
      await expect(page.locator('.sum-data')).toContainText('Retiro en Güemes (Belgrano 812)')
      await expect(page.locator('.sum-data')).toContainText('A las 12:00 h')
    })
    await qa.item('/pedido', '"Cambiar" en un paso hecho', 'vuelve a abrir ese paso', async () => {
      await page.locator('.step.is-done').first().getByRole('button', { name: /Cambiar/ }).click()
      await expect(page.locator('.step.is-current h2')).toHaveText(/Entrega/)
      for (let i = 0; i < 2; i++) await page.locator('.step.is-current').getByRole('button', { name: 'Continuar' }).click()
      await page.locator('.step.is-current').getByRole('button', { name: 'Ver resumen' }).click()
      await expect(page.locator('.step.is-current h2')).toHaveText(/Resumen/)
    })
    await qa.item('/pedido', 'resumen › "Editar"', 'abre el carrito', async () => {
      await (await summaryBox(page)).getByRole('button', { name: 'Editar' }).click()
      await expect(cart(page)).toHaveCount(1)
      await closeWithEscape(page, cart(page))
    })
    let msg = { host: '', text: '' }
    await qa.item('/pedido', 'botón "Enviar pedido por WhatsApp"', 'abre wa.me con el número configurado en pestaña nueva', async () => {
      const wa = page.locator('.wa-btn')
      await expect(wa).toHaveAttribute('target', '_blank')
      await expect(wa).toHaveAttribute('rel', /noopener/)
      msg = await waText(page, () => wa.click())
      expect(msg.host).toBe('wa.me/5493510000000')
    })
    await qa.item('WhatsApp', 'mensaje decodificado', 'cada ítem con opciones, nota, datos y total correcto ($ 88.200)', async () => {
      for (const line of [
        '*10 × Classic Matcha* — $ 82.000',
        'Grande · Avena · Shot espresso · Miel · Poco hielo',
        'Nota: Sin bombilla',
        '*1 × Mango* — $ 6.200',
        'Subtotal: $ 88.200',
        'Envío: retiro en el local',
        '*Total: $ 88.200*',
        'Entrega: Retiro en Güemes (Belgrano 812)',
        'Horario: A las 12:00 h',
        'Nombre: Ana Pérez',
        'Teléfono: 351 555-1234',
        'Pago: Transferencia',
      ])
        expect(msg.text).toContain(line)
      expect(msg.text).toMatch(/\*Pedido RM-\d{4}\*/)
    })
    await qa.item('confirmación', 'pantalla de confirmación', 'saluda por el nombre, muestra el aviso de demo y vacía el carrito', async () => {
      await expect(page.locator('.confirm-title')).toHaveText('¡Gracias, Ana!')
      await expect(page.locator('.confirm-demo')).toHaveText('Sitio demo — el pedido no se envía a un local real.')
      expect(await page.evaluate(() => localStorage.getItem('remolino:carrito'))).toBe('[]')
      await expect(page.locator('.cart-btn')).toHaveAttribute('aria-label', 'Ver carrito (vacío)')
    })
    await qa.item('confirmación', 'link "Abrir WhatsApp de nuevo"', 'mismo mensaje, pestaña nueva, noopener', async () => {
      const a = page.locator('.confirm-small a')
      await expect(a).toHaveAttribute('target', '_blank')
      await expect(a).toHaveAttribute('rel', /noopener/)
      const again = await waText(page, () => a.click())
      expect(again.text).toBe(msg.text)
    })
    await qa.item('confirmación', 'botón "Volver al inicio"', 'navega al inicio', async () => {
      await page.locator('.confirm').getByRole('link', { name: 'Volver al inicio' }).click()
      await expect.poll(() => path(page)).toBe('/')
    })
  })

  test('delivery: dirección obligatoria, envío pago y gratis desde $ 20.000, lo antes posible', async ({ page, qa }, info) => {
    await atCordobaTime(page, WED_11)
    await openPanel(page, 'Spanish Latte')
    await addFromPanel(page)
    await page.goto('/pedido', { waitUntil: 'networkidle' })
    if (isMobile(info)) {
      await qa.item('/pedido', 'móvil › "Ver pedido" (desplegable)', 'muestra y oculta el resumen', async () => {
        const d = page.locator('.checkout-mini')
        await d.locator('summary').click()
        await expect(d).toHaveAttribute('open', '')
        await d.locator('summary').click()
        await expect(d).not.toHaveAttribute('open', '')
      })
    }
    await qa.item('/pedido', 'paso 1 › "Delivery" con $ 5.600', 'cobra envío $ 1.500 (total $ 7.100)', async () => {
      await page.locator('.choice', { hasText: 'Delivery' }).click()
      await expect(page.locator('.choice', { hasText: 'Delivery' })).toContainText(/\+\$\s?1\.500/)
      const box = await summaryBox(page)
      await expect(box.locator('.sum-hint')).toContainText('Sumá')
      expect(norm(await box.locator('.sum-total dd').textContent())).toContain('7.100')
    })
    await page.locator('.step.is-current').getByRole('button', { name: 'Continuar' }).click()
    await qa.item('/pedido', 'paso 2 › sin dirección', 'error "Ingresá la dirección de entrega"', async () => {
      await page.getByLabel('Nombre').fill('Leo')
      await page.getByLabel('Teléfono').fill('+54 351 555 1234')
      await page.locator('.step.is-current').getByRole('button', { name: 'Continuar' }).click()
      await expect(page.locator('.field-error')).toHaveText(['Ingresá la dirección de entrega.'])
      await expect(page.getByLabel('Dirección')).toBeFocused()
    })
    await qa.item('/pedido', 'paso 2 › dirección sin número', 'pide la altura con un ejemplo de Córdoba', async () => {
      await page.getByLabel('Dirección').fill('Independencia')
      await expect(page.locator('.field-error')).toHaveText([/Sumale la altura.*Obispo Trejo/])
    })
    await qa.item('/pedido', 'paso 2 › "Lo antes posible"', 'viene elegido y no pide hora', async () => {
      await page.getByLabel('Dirección').fill('Independencia 980, 3° B')
      await expect(page.locator('.choice', { hasText: 'Lo antes posible' }).locator('input')).toBeChecked()
      await expect(page.getByLabel('Hora de entrega')).toHaveCount(0)
    })
    await page.locator('.step.is-current').getByRole('button', { name: 'Continuar' }).click()
    await page.locator('.step.is-current').getByRole('button', { name: 'Ver resumen' }).click()
    await qa.item('WhatsApp', 'mensaje con envío pago', 'Envío $ 1.500, total $ 7.100, dirección y "Lo antes posible"', async () => {
      const m = await waTextNoSend(page)
      for (const line of ['*1 × Spanish Latte* — $ 5.600', 'Mediano', 'Envío: $ 1.500', '*Total: $ 7.100*', 'Entrega: Delivery a Independencia 980, 3° B', 'Horario: Lo antes posible', 'Nombre: Leo', 'Teléfono: +54 351 555 1234', 'Pago: Efectivo'])
        expect(m).toContain(line)
    })
    await qa.item('/pedido', 'subtotal ≥ $ 20.000 (4 Spanish Latte)', 'el envío pasa a "Gratis" y el total es el subtotal', async () => {
      await (await summaryBox(page)).getByRole('button', { name: 'Editar' }).click()
      for (let i = 0; i < 3; i++) await rows(page).first().getByRole('button', { name: 'Sumar uno' }).click()
      await expect(cart(page).locator('.cart-hint')).toHaveText('¡Tenés delivery gratis!')
      await closeWithEscape(page, cart(page))
      const totals = page.locator('.step.is-current .sum-totals')
      await expect(totals).toContainText('Gratis')
      expect(norm(await totals.locator('.sum-total dd').textContent())).toContain('22.400')
    })
    await qa.item('WhatsApp', 'mensaje con envío gratis', 'Envío: gratis y total $ 22.400', async () => {
      const m = await waTextNoSend(page)
      expect(m).toContain('*4 × Spanish Latte* — $ 22.400')
      expect(m).toContain('Envío: gratis')
      expect(m).toContain('*Total: $ 22.400*')
    })
  })

  test('/pedido con el carrito vacío', async ({ page, qa }) => {
    await page.goto('/pedido', { waitUntil: 'networkidle' })
    await qa.item('/pedido', 'entrar con el carrito vacío', 'muestra "El vaso está vacío" sin errores', async () => {
      await expect(page.locator('h1')).toHaveAttribute('aria-label', 'EL VASO ESTÁ VACÍO')
    })
    await qa.item('/pedido', 'botón "Ver la carta"', 'navega a la carta', async () => {
      await page.locator('main').getByRole('link', { name: 'Ver la carta' }).click()
      await expect.poll(() => path(page)).toBe('/carta')
    })
  })
})

/** El resumen visible: en desktop la columna lateral; en móvil el desplegable "Ver pedido" (se abre si hace falta). */
async function summaryBox(p: Page) {
  const aside = p.locator('.checkout-aside')
  if (await aside.isVisible()) return aside
  const d = p.locator('.checkout-mini')
  if ((await d.getAttribute('open')) === null) await d.locator('summary').click()
  return d.locator('.checkout-mini-body')
}

/** Lee el mensaje del botón de WhatsApp sin enviarlo (el href ya lo tiene armado). */
async function waTextNoSend(p: Page) {
  const href = (await p.locator('.wa-btn').getAttribute('href'))!
  return norm(new URL(href).searchParams.get('text')).replace(/ ?\n ?/g, '\n')
}

/* ─────────────────────────── 9 · Teclado ─────────────────────────── */

async function focusInfo(p: Page) {
  return p.evaluate(() => {
    const e = document.activeElement as HTMLElement
    const r = e.getBoundingClientRect()
    const cs = getComputedStyle(e)
    return {
      name: (e.getAttribute('aria-label') || e.textContent || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 40),
      visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !e.closest('[aria-hidden="true"]'),
      ring: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none',
      inDialog: !!e.closest('[role=dialog]'),
      tag: e.tagName,
    }
  })
}

test('teclado: orden lógico, Enter/Espacio, Escape y foco que vuelve', async ({ page, qa }, info) => {
  const TAB = tabKey(info)
  await page.goto('/', { waitUntil: 'networkidle' })
  await qa.item('teclado', 'tabindex positivos', 'ninguno (el orden de Tab sigue el del documento)', async () => {
    expect(await page.locator('[tabindex]:not([tabindex="0"]):not([tabindex="-1"])').count()).toBe(0)
  })
  await qa.item('teclado', 'primeros Tab en el inicio', 'skip link → logo → navegación → carrito → Pedí ahora', async () => {
    const seq: string[] = []
    for (let i = 0; i < (isMobile(info) ? 5 : 7); i++) {
      await page.keyboard.press(TAB)
      seq.push((await focusInfo(page)).name)
    }
    const want = isMobile(info)
      ? ['Saltar al contenido', 'Remolino, inicio', 'Ver carrito (vacío)', 'Pedí ahora', 'Abrir menú']
      : ['Saltar al contenido', 'Remolino, inicio', 'Carta', 'Nuestra historia', 'Locales', 'Ver carrito (vacío)', 'Pedí ahora']
    expect(seq).toEqual(want)
  })
  await qa.item('teclado', 'recorrido completo de /historia con Tab', 'todo lo enfocado es visible, tiene foco visible y se llega al footer (no queda atrapado)', async () => {
    await page.goto('/historia', { waitUntil: 'networkidle' })
    await qa.settle(1000) // que termine la transición de entrada antes del primer Tab
    const bad: string[] = []
    const seq: string[] = []
    let reachedFooter = false
    for (let i = 0; i < 80 && !reachedFooter; i++) {
      await page.keyboard.press(TAB)
      const f = await focusInfo(page)
      seq.push(f.tag === 'BODY' ? '<body>' : f.name.slice(0, 24))
      if (f.tag === 'BODY') continue // fin del documento: el siguiente Tab vuelve a empezar (no es una trampa)
      if (!f.visible || !f.ring) bad.push(`${f.name}${f.visible ? '' : ' (invisible)'}${f.ring ? '' : ' (sin foco visible)'}`)
      if (f.name.includes('@francozehrin')) reachedFooter = true
    }
    expect(bad).toEqual([])
    expect(reachedFooter, `recorrido: ${seq.join(' → ')}`).toBe(true)
  })
  await qa.item('teclado', 'Enter en el link "Carta" del footer', 'navega a la carta', async () => {
    await page.locator('footer a', { hasText: 'Carta' }).focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => path(page)).toBe('/carta')
    await qa.settle()
  })
  await qa.item('teclado', 'Espacio en el filtro "Café"', 'activa el filtro', async () => {
    await page.locator('.filter-btn', { hasText: 'Café' }).focus()
    await page.keyboard.press(' ')
    await expect(page.locator('.filter-btn', { hasText: 'Café' })).toHaveAttribute('aria-pressed', 'true')
  })
  await qa.item('teclado', 'Enter en "Pedir Spanish Latte"', 'abre el panel, el foco entra y queda atrapado', async () => {
    await page.getByRole('button', { name: 'Pedir Spanish Latte' }).focus()
    await page.keyboard.press('Enter')
    await expect(cz(page)).toHaveCount(1)
    await page.waitForTimeout(500)
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press(TAB)
      expect((await focusInfo(page)).inDialog).toBe(true)
    }
  })
  await qa.item('teclado', 'Espacio en una opción del panel', 'la marca', async () => {
    await opt(page, 'Grande').locator('input').focus()
    await page.keyboard.press(' ')
    await expect(opt(page, 'Grande').locator('input')).toBeChecked()
  })
  await qa.item('teclado', 'Escape en el panel', 'lo cierra y el foco vuelve a "Pedir Spanish Latte"', async () => {
    await closeWithEscape(page, cz(page))
    await expect(page.getByRole('button', { name: 'Pedir Spanish Latte' })).toBeFocused()
  })
  await qa.item('teclado', 'Tab después de cerrar el panel', 'sigue desde el botón que lo abrió (no queda atrapado)', async () => {
    await page.keyboard.press(TAB)
    const f = await focusInfo(page)
    expect(f.inDialog).toBe(false)
    expect(f.visible).toBe(true)
  })
  await qa.item('teclado', 'Enter en el carrito y Escape', 'abre, recibe el foco, cierra y lo devuelve al botón', async () => {
    await page.locator('.cart-btn').focus()
    await page.keyboard.press('Enter')
    await expect(cart(page)).toHaveCount(1)
    await expect.poll(async () => (await focusInfo(page)).inDialog).toBe(true)
    await closeWithEscape(page, cart(page))
    await expect(page.locator('.cart-btn')).toBeFocused()
  })
  await qa.item('teclado', 'skip link + Enter', 'lleva el foco al contenido', async () => {
    await page.goto('/locales', { waitUntil: 'networkidle' })
    await page.keyboard.press(TAB)
    await expect(page.locator('.skip-link')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#contenido')).toBeFocused()
  })
})

/* ─────────────────────────── 10 · Móvil ─────────────────────────── */

test('móvil: áreas táctiles ≥ 44 px, sin scroll horizontal, bottom sheet', async ({ page, qa }, info) => {
  test.skip(!isMobile(info), 'solo a 390 px')
  const small = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a[href], button, select, summary, textarea, input:not([type=radio]):not([type=hidden]), label.seg-opt, label.choice')]
        .filter((e) => {
          const r = e.getBoundingClientRect()
          const cs = getComputedStyle(e)
          return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !e.closest('[aria-hidden="true"]') && !e.classList.contains('skip-link')
        })
        .map((e) => {
          const r = e.getBoundingClientRect()
          return { n: (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) }
        })
        .filter((x) => x.w < 44 || x.h < 44)
        .map((x) => `${x.n} ${x.w}×${x.h}`),
    )
  await page.context().addInitScript(() =>
    location.hostname === 'localhost' && localStorage.getItem('remolino:carrito') === null &&
    localStorage.setItem('remolino:carrito', JSON.stringify([{ key: 'm1', drinkId: 'mango', qty: 1, size: 'mediano', sweet: 'sin', ice: 'normal', note: 'frío' }])),
  )
  for (const r of ['/', '/carta', '/carta/mango', '/historia', '/locales', '/pedido', '/no-existe']) {
    await page.goto(r, { waitUntil: 'networkidle' })
    await qa.settle(700)
    await qa.item(r, 'controles táctiles', 'todos miden al menos 44 × 44 px', async () => expect(await small()).toEqual([]))
    await qa.item(r, 'ancho de página', 'sin scroll horizontal', async () =>
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0),
    )
  }
  await page.goto('/carta', { waitUntil: 'networkidle' })
  await openPanel(page, 'Mango')
  await qa.item('panel', 'bottom sheet', 'se abre desde abajo y ocupa el ancho', async () => {
    await expect(cz(page)).toHaveClass(/is-sheet/)
    const bb = (await cz(page).boundingBox())!
    expect(Math.round(bb.x)).toBe(0)
    expect(Math.round(bb.width)).toBe(390)
  })
  await qa.item('panel', 'controles del bottom sheet', 'todos miden al menos 44 × 44 px', async () => expect(await small()).toEqual([]))
  /** Arrastre vertical: toque real por CDP en Chromium (con emulación móvil ignora el mouse); mouse en el resto. */
  const dragGrab = async (dy: number, steps: number) => {
    const g = (await cz(page).locator('.drawer-grab').boundingBox())!
    const x = g.x + g.width / 2
    const y = g.y + g.height / 2
    if (engine(info) === 'chromium') {
      const cdp = await page.context().newCDPSession(page)
      const t = (type: string, yy: number) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy }] })
      await t('touchStart', y)
      for (let i = 1; i <= steps; i++) {
        await t('touchMove', y + (dy * i) / steps)
        await page.waitForTimeout(16)
      }
      await t('touchEnd', y + dy)
      await cdp.detach()
      return
    }
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (let i = 1; i <= steps; i++) {
      await page.mouse.move(x, y + (dy * i) / steps)
      await page.waitForTimeout(16)
    }
    await page.mouse.up()
  }
  await qa.item('panel', 'arrastrar la manija hacia abajo', 'cierra el bottom sheet', async () => {
    await page.waitForTimeout(500)
    await dragGrab(300, 10)
    await expect(cz(page)).toHaveCount(0)
  })
  await qa.item('panel', 'arrastre corto de la manija', 'el sheet vuelve a su lugar (no se cierra)', async () => {
    await openPanel(page, 'Mango')
    await page.waitForTimeout(500)
    await dragGrab(40, 8)
    await page.waitForTimeout(800)
    await expect(cz(page)).toHaveCount(1)
    await closeWithEscape(page, cz(page))
  })
  await openCart(page)
  await qa.item('carrito', 'controles del carrito en móvil', 'todos miden al menos 44 × 44 px', async () => expect(await small()).toEqual([]))
})

/* ─────────────────────────── 11 · Movimiento reducido y sin WebGL ─────────────────────────── */

async function smokeFlow(page: Page, qa: QA, tag: string) {
  await page.goto('/', { waitUntil: 'networkidle' })
  await qa.item(tag, 'flecha siguiente', 'cambia de bebida', async () => {
    await page.getByRole('button', { name: 'Bebida siguiente' }).click()
    await expect(drinkName(page)).toHaveText('Strawberry Matcha')
  })
  await qa.item(tag, 'navegar a la carta', 'cambia de página', async () => {
    await page.locator('.header-cta').click()
    await expect.poll(() => path(page)).toBe('/carta')
  })
  await qa.item(tag, 'agregar al carrito', 'el contador muestra 1', async () => {
    await openPanel(page, 'Mango')
    await addFromPanel(page)
    await expect(page.locator('.cart-btn')).toHaveAttribute('aria-label', 'Ver carrito: 1 producto')
  })
  await qa.item(tag, 'checkout hasta WhatsApp', 'llega a la confirmación', async () => {
    await page.goto('/pedido', { waitUntil: 'networkidle' })
    const current = page.locator('.step.is-current')
    // como una persona: espera a que cada paso termine de abrirse (y de scrollear) antes de tocarlo
    await current.getByRole('button', { name: 'Continuar' }).click()
    await expect(current.locator('h2')).toHaveText(/Tus datos/)
    await qa.settle(1100)
    await page.getByLabel('Nombre').fill('Sol')
    await page.getByLabel('Teléfono').fill('351 555 1234')
    await current.getByRole('button', { name: 'Continuar' }).click()
    await expect(current.locator('h2')).toHaveText(/Pago/)
    await qa.settle(1100)
    await current.getByRole('button', { name: 'Ver resumen' }).click()
    await expect(current.locator('h2')).toHaveText(/Resumen/)
    await waText(page, () => page.locator('.wa-btn').click())
    await expect(page.locator('.confirm-title')).toHaveText('¡Gracias, Sol!')
  })
}

test.describe('movimiento reducido', () => {
  test.use({ reducedMotion: 'reduce' })
  test('todo funciona con prefers-reduced-motion', async ({ page, qa }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await qa.item('reduced', 'fondo WebGL', 'no se monta (fondo estático)', async () => expect(await page.locator('.bg-canvas').count()).toBe(0))
    await smokeFlow(page, qa, 'reduced')
  })
})

test.describe('sin WebGL', () => {
  test('todo funciona si el navegador no tiene WebGL', async ({ page, qa }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext
      // @ts-expect-error firma sobrecargada
      HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
        return /webgl/i.test(type) ? null : orig.call(this, type, ...rest)
      }
    })
    await page.goto('/', { waitUntil: 'networkidle' })
    await qa.item('sin WebGL', 'fondo', 'canvas oculto y degradado estático (html.no-webgl)', async () => {
      await expect(page.locator('html')).toHaveClass(/no-webgl/)
      await expect(page.locator('.bg-canvas')).toBeHidden()
    })
    await smokeFlow(page, qa, 'sin WebGL')
  })
})

/* ─────────────────────────── 12 · Intro ─────────────────────────── */

test.describe('intro', () => {
  test.use({ skipIntro: false })
  test('una vez por sesión, se saltea con un clic o una tecla y no bloquea después', async ({ page, qa }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await qa.item('intro', 'primera visita', 'aparece la intro', async () => expect(page.locator('.intro')).toBeVisible())
    await qa.item('intro', 'clic durante la intro', 'la saltea en menos de 1 s y el sitio queda usable', async () => {
      await page.mouse.click(200, 200)
      await expect(page.locator('.intro')).toHaveCount(0, { timeout: 1000 })
      await page.getByRole('button', { name: 'Bebida siguiente' }).click()
      await expect(drinkName(page)).toHaveText('Strawberry Matcha')
    })
    await qa.item('intro', 'recargar en la misma sesión', 'no vuelve a aparecer', async () => {
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(400)
      await expect(page.locator('.intro')).toHaveCount(0)
    })
    const fresh = await page.context().browser()!.newContext({ viewport: page.viewportSize()! })
    const p2 = await fresh.newPage()
    const errs: string[] = []
    p2.on('console', (m) => ['error', 'warning'].includes(m.type()) && errs.push(m.text()))
    await p2.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' })
    await qa.item('intro', 'tecla durante la intro', 'la saltea', async () => {
      await expect(p2.locator('.intro')).toBeVisible()
      await p2.keyboard.press('Escape')
      await expect(p2.locator('.intro')).toHaveCount(0, { timeout: 1000 })
    })
    await p2.reload()
    await p2.evaluate(() => sessionStorage.clear())
    await p2.reload({ waitUntil: 'domcontentloaded' })
    await qa.item('intro', 'intro completa sin tocar nada', 'termina sola en menos de 5 s y deja el home usable', async () => {
      await expect(p2.locator('.intro')).toBeVisible()
      await expect(p2.locator('.intro')).toHaveCount(0, { timeout: 5000 })
      await p2.getByRole('button', { name: 'Bebida siguiente' }).click()
      await expect(p2.locator('#drink-name')).toHaveText('Strawberry Matcha')
    })
    expect(errs).toEqual([])
    await fresh.close()
  })
})

/* ─────────────────────────── 13 · Cursor custom ─────────────────────────── */

test('cursor custom: sigue al mouse y crece sobre lo clickeable', async ({ page, qa }, info) => {
  test.skip(isMobile(info), 'el cursor custom solo existe con mouse')
  await page.goto('/carta', { waitUntil: 'networkidle' })
  await page.mouse.move(700, 300)
  const present = await page.locator('.cursor').count()
  await qa.item('cursor', 'cursor custom', 'se muestra con puntero fino (mouse)', async () => {
    if (!present) return `SKIP: ${engine(info)} headless no informa (pointer: fine) — probar a mano`
  })
  if (!present) return
  const dot = page.locator('.cursor-dot')
  const center = async () => {
    const b = (await dot.boundingBox())!
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width }
  }
  await qa.item('cursor', 'posición', 'el centro del círculo coincide con el mouse (±2 px)', async () => {
    await page.mouse.move(640, 220)
    await page.waitForTimeout(400)
    const c = await center()
    expect(Math.abs(c.x - 640)).toBeLessThanOrEqual(2)
    expect(Math.abs(c.y - 220)).toBeLessThanOrEqual(2)
  })
  await qa.item('cursor', 'sobre un botón', 'crece (is-hover)', async () => {
    const b = (await page.locator('.filter-btn').first().boundingBox())!
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await expect(page.locator('.cursor')).toHaveClass(/is-hover/)
    await page.waitForTimeout(400)
    expect((await center()).w).toBeGreaterThan(40)
  })
  await qa.item('cursor', 'sobre texto', 'vuelve a ser chico', async () => {
    const b = (await page.locator('.page-lead').boundingBox())!
    await page.mouse.move(b.x + 10, b.y + 10)
    await expect(page.locator('.cursor')).not.toHaveClass(/is-hover/)
  })
  await qa.item('cursor', 'el clic cae donde se ve', 'clic en un filtro con el cursor custom lo activa', async () => {
    const f = page.locator('.filter-btn', { hasText: 'Frutal' })
    const b = (await f.boundingBox())!
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    await expect(f).toHaveAttribute('aria-pressed', 'true')
  })
})
