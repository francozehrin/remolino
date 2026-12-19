// ENGINE=x node audit.js <width> <height>
const pw = require(process.env.PW || 'playwright')
const ENGINE = process.env.ENGINE || 'chromium'
const [W, H] = process.argv.slice(2).map(Number)
const base = 'http://localhost:4173'
const ROUTES = ['/', '/carta', '/carta/hojicha-latte', '/carta/classic-matcha', '/historia', '/locales', '/pedido', '/no-existe']
const SEL = 'a[href], button, [role="button"], label, select, summary, [tabindex]:not([tabindex="-1"]):not(input)'
;(async () => {
  const b = await pw[ENGINE].launch()
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: false })
  await ctx.addInitScript(() => sessionStorage.setItem('remolino:intro-visto', '1'))
  // con un vaso en el carrito, para auditar también el checkout (/pedido)
  await ctx.addInitScript(() => localStorage.getItem('remolino:carrito') === null &&
    localStorage.setItem('remolino:carrito', JSON.stringify([{ key: 'qa1', drinkId: 'mango', qty: 2, size: 'grande', milk: 'avena', shot: null, sweet: 'sin', ice: 'normal', note: '' }])))
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (x) => errs.push(x.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  let problems = 0, total = 0
  const sig = () => p.evaluate(() => {
    const parts = []
    document.querySelectorAll('body *').forEach((el) => {
      if (el.closest('.cursor')) return
      const a = ['class','aria-pressed','aria-expanded','aria-current','aria-selected','aria-checked','data-state','hidden'].map((k) => el.getAttribute(k) || '').join('|')
      parts.push(el.tagName + a + (el.checked ? 'C' : '') + (el.open ? 'O' : '') + (el === document.activeElement ? 'F' : '') + (el.value !== undefined && typeof el.value === 'string' ? el.value.slice(0, 20) : '') + (el.children.length ? '' : (el.textContent || '').slice(0, 40)))
    })
    return location.pathname + location.hash + ' ' + parts.join(';').length + ':' + parts.join(';').split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0)
  })
  for (const route of ROUTES) {
    const load = async () => { await p.goto(base + route, { waitUntil: 'networkidle' }); await p.waitForTimeout(1300) }
    await load()
    const n = await p.locator(SEL).count()
    const lines = []
    for (let i = 0; i < n; i++) {
      if (new URL(p.url()).pathname !== new URL(base + route).pathname) await load()
      const el = p.locator(SEL).nth(i)
      const info = await el.evaluate((e) => {
        const cs = getComputedStyle(e), r = e.getBoundingClientRect()
        const vis = r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('[aria-hidden="true"],[inert]')
        let o = e; let op = 1; while (o) { op *= +getComputedStyle(o).opacity; o = o.parentElement }
        return { vis: vis && op > 0.05, tag: e.tagName.toLowerCase(), href: e.getAttribute('href'), target: e.getAttribute('target'),
          name: (e.getAttribute('aria-label') || e.textContent || e.getAttribute('title') || '').replace(/\s+/g, ' ').trim().slice(0, 34),
          disabled: e.disabled || e.getAttribute('aria-disabled') === 'true' }
      }).catch(() => null)
      if (!info || !info.vis) continue
      total++
      const label = `${info.tag} "${info.name}"`
      if (info.disabled) { lines.push(`  · ${label}: deshabilitado`); continue }
      if (info.name === 'Saltar al contenido') { lines.push(`  · ${label}: solo con teclado (probado aparte)`); total--; continue }
      await el.evaluate((e) => e.scrollIntoView({ block: 'center', inline: 'center' })).catch(() => {}); await p.waitForTimeout(350)
      const bb = await el.boundingBox()
      if (!bb) continue
      const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2
      const hit = await el.evaluate((e, [x, y]) => { const t = document.elementFromPoint(x, y); if (!t) return 'nada'; if (e.contains(t) || t.contains(e) || (e.tagName === 'LABEL' && e.control === t)) return 'ok'; return `${t.tagName.toLowerCase()}.${(t.className?.baseVal ?? t.className ?? '').toString().split(' ')[0]}` }, [cx, cy])
      if (hit !== 'ok') { problems++; lines.push(`  ✗ ${label}: TAPADO por ${hit}`); continue }
      const external = info.href && (/^(https?:|mailto:|tel:)/.test(info.href) || info.target === '_blank')
      if (external) {
        const ok = /^(https?:\/\/[^\s]+|mailto:[^@\s]+@[^@\s]+|tel:\+?[\d\s-]+)$/.test(info.href)
        if (!ok) problems++
        lines.push(`  ${ok ? '✓' : '✗'} ${label}: externo ${info.href.slice(0, 60)}${info.target === '_blank' ? ' (nueva pestaña)' : ''}`)
        continue
      }
      const before = await sig()
      await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.up()
      await p.waitForTimeout(info.href ? 1300 : 700)
      const after = await sig()
      const path = new URL(p.url()).pathname + new URL(p.url()).hash
      if (info.href) {
        const want = info.href.replace(/\/$/, '') || '/'
        const ok = path === want || (want.startsWith('#') && path.endsWith(want))
        if (!ok) problems++
        lines.push(`  ${ok ? '✓' : '✗'} ${label} → ${path}${ok ? '' : ' (esperado ' + want + ')'}`)
      } else {
        const selected = await el.evaluate((e) => e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-current') === 'true' || e.getAttribute('aria-selected') === 'true' || !!e.querySelector('input:checked') || (e.control && e.control.checked)).catch(() => false)
        const ok = before !== after || selected
        if (!ok) problems++
        lines.push(`  ${ok ? '✓' : '✗'} ${label}: ${before !== after ? 'cambia estado' : ok ? 'ya seleccionado (queda activo)' : 'NO HACE NADA'}`)
        await p.keyboard.press('Escape').catch(() => {})
      }
    }
    console.log(`${ENGINE} ${W} ${route}`); console.log(lines.join('\n'))
  }
  console.log(`== ${ENGINE} ${W}: ${total} elementos, ${problems} problemas; errores consola: ${errs.length ? errs.join(' | ') : 'ninguno'}`)
  await b.close()
})()
