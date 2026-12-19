// Flujo completo de pedido: personalizar → carrito → checkout → WhatsApp → confirmación.
// node qa/pedido.js <base> <outdir> <ancho> <alto> <retiro|delivery>   (ENGINE, PW, RM=1 para movimiento reducido)
const pw = require(process.env.PW || 'playwright')
const ENGINE = process.env.ENGINE || 'chromium'
const [base, out, W, H, MODE] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5], process.argv[6]]
const reduced = process.env.RM === '1'

const num = (s) => Number(String(s).replace(/[^\d]/g, ''))
const fails = []
const log = (ok, msg) => {
  console.log(`${ok ? '✓' : '✗'} ${msg}`)
  if (!ok) fails.push(msg)
}
const eq = (got, want, msg) => log(got === want, `${msg}: ${got}${got === want ? '' : ` (esperado ${want})`}`)

;(async () => {
  // en Chromium, GL por GPU (ANGLE): el headless liviano usa GL por software y emite "GPU stall due to ReadPixels"
  const b = await pw[ENGINE].launch(ENGINE === 'chromium' ? { args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'] } : {})
  const ctx = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: W < 800 })
  await ctx.addInitScript(() => sessionStorage.setItem('remolino:intro-visto', '1'))
  await ctx.route('https://wa.me/**', (r) => r.fulfill({ contentType: 'text/html', body: '<p>wa</p>' }))
  const p = await ctx.newPage()
  const errs = []
  p.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errs.push(`${m.type()}: ${m.text()}`))
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message))
  const shot = (n) => p.screenshot({ path: `${out}/${ENGINE}-${W}-${MODE}-${n}.png` })
  const wait = (ms) => p.waitForTimeout(reduced ? Math.min(ms, 500) : ms)
  const cz = '.drawer-cz'
  const opt = (t) => p.click(`${cz} .seg-opt:has-text("${t}")`)
  const czTotal = async () => num(await p.locator(`${cz} .cz-add .aprice-n`).last().textContent())
  const badge = async () => ((await p.locator('.cart-badge').count()) ? num(await p.locator('.cart-badge').textContent()) : 0)
  const add = async () => {
    await p.click(`${cz} .cz-add`)
    await wait(1300)
  }

  // 1 · Home → "Ver bebida" abre el panel
  await p.goto(base + '/', { waitUntil: 'networkidle' })
  await wait(600)
  await p.click('.info .lbtn')
  await p.waitForSelector(cz)
  await wait(700)
  eq(await p.textContent(`${cz} .cz-name`), 'Classic Matcha', 'panel abierto desde el home')
  eq(await czTotal(), 5800, 'precio base mediano')
  await opt('Grande')
  await wait(350)
  eq(await czTotal(), 6600, 'Grande (+800)')
  await opt('Avena')
  await opt('Espresso')
  await opt('Miel')
  await opt('Poco hielo')
  await p.fill(`${cz} textarea`, 'Sin bombilla, porfa')
  await p.click(`${cz} .qty-btn[aria-label="Sumar uno"]`)
  await wait(450)
  eq(await czTotal(), 16400, 'Grande+avena+espresso ×2')
  const long = 'x'.repeat(150)
  await p.fill(`${cz} textarea`, long)
  eq((await p.inputValue(`${cz} textarea`)).length, 120, 'nota limitada a 120')
  await p.fill(`${cz} textarea`, 'Sin bombilla, porfa')
  await shot('1-panel')
  // ¿la rueda sobre el panel mueve el carrusel de atrás? (no debería)
  if (W >= 821) {
    await p.mouse.move(W - 200, 400)
    await p.mouse.wheel(0, 300)
    await wait(300)
  }
  let flew = false
  p.waitForSelector('.fly-cup', { timeout: 900 }).then(() => (flew = true), () => {})
  await add()
  log(reduced ? !flew : flew, `vaso volando ${reduced ? 'desactivado (reduced motion)' : 'visible'}`)
  eq(await p.locator(cz).count(), 0, 'panel cerrado al agregar')
  eq(await badge(), 2, 'contador del carrito')
  eq(await p.textContent('#drink-name'), 'Classic Matcha', 'el carrusel no se movió con el panel abierto')

  // 2 · Carta → Pedir
  await p.click('.header-cta')
  await wait(1400)
  await p.click('button[aria-label="Pedir Spanish Latte"]')
  await p.waitForSelector(cz)
  await wait(600)
  await add()
  // misma bebida y mismas opciones → se suma
  await p.click('button[aria-label="Pedir Classic Matcha"]')
  await p.waitForSelector(cz)
  await wait(600)
  for (const t of ['Grande', 'Avena', 'Espresso', 'Miel', 'Poco hielo']) await opt(t)
  await p.fill(`${cz} textarea`, 'Sin bombilla, porfa')
  await add()
  // misma bebida, opciones por defecto → ítem aparte
  await p.click('button[aria-label="Pedir Classic Matcha"]')
  await p.waitForSelector(cz)
  await wait(600)
  await add()
  eq(await badge(), 5, 'contador tras 4 agregados')

  // 3 · Carrito
  await p.click('.cart-btn')
  await p.waitForSelector('.drawer-cart .cart-row')
  await wait(600)
  const rows = p.locator('.drawer-cart .cart-row')
  const sub = async () => num(await p.textContent('.cart-sub strong'))
  eq(await rows.count(), 3, 'ítems en el carrito (fusión por opciones)')
  eq(await rows.nth(0).locator('.cart-opts').textContent(), 'Grande · Avena · Shot espresso · Miel · Poco hielo', 'línea de opciones')
  eq(await rows.nth(0).locator('.qty-n').textContent(), '3', 'cantidad fusionada')
  eq(await sub(), 36000, 'subtotal 3×8200 + 5600 + 5800')
  await shot('2-carrito')
  await rows.nth(0).locator('[aria-label="Restar uno"]').click()
  await rows.nth(0).locator('[aria-label="Restar uno"]').click()
  await wait(300)
  eq(await sub(), 19600, 'subtotal tras −2')
  await rows.nth(2).locator('text=Eliminar').click()
  await wait(700)
  eq(await rows.count(), 2, 'ítem eliminado')
  eq(await sub(), 13800, 'subtotal tras eliminar')
  await rows.nth(1).locator('text=Editar').click()
  await p.waitForSelector(cz)
  await wait(700)
  eq(await p.textContent(`${cz} .cz-add`), (await p.textContent(`${cz} .cz-add`)).replace(/^\s*Agregar/, 'Guardar'), 'botón en modo edición')
  await opt('Grande')
  await p.click(`${cz} .qty-btn[aria-label="Sumar uno"]`)
  await wait(400)
  eq(await czTotal(), 12800, 'edición: latte grande ×2')
  await p.click(`${cz} .cz-add`)
  await wait(700)
  eq(await rows.nth(1).locator('.cart-opts').textContent(), 'Grande', 'edición aplicada')
  eq(await sub(), 21000, 'subtotal tras editar')

  // persistencia
  await p.keyboard.press('Escape')
  const closed = await p.waitForSelector('.drawer-cart', { state: 'detached', timeout: 2500 }).then(() => true, () => false)
  log(closed, 'Escape cierra el carrito')
  await p.reload({ waitUntil: 'networkidle' })
  await wait(800)
  eq(await badge(), 3, 'carrito guardado tras recargar (1 + 2)')

  // 4 · Checkout
  await p.click('.cart-btn')
  await p.waitForSelector('.cart-go')
  await wait(500)
  await p.click('.cart-go')
  await p.waitForSelector('.steps')
  await wait(1200)
  eq(new URL(p.url()).pathname, '/pedido', 'Finalizar pedido → /pedido')
  if (MODE === 'delivery') await p.click('.step.is-current .choice:has-text("Delivery")')
  await wait(400)
  await p.click('.step.is-current .lbtn:has-text("Continuar")')
  await wait(700)
  await p.click('.step.is-current .lbtn:has-text("Continuar")')
  await wait(300)
  const errors = await p.locator('.field-error').allTextContents()
  eq(errors.length, MODE === 'delivery' ? 3 : 2, `errores con campos vacíos [${errors.join(' | ')}]`)
  await shot('3-errores')
  await p.getByLabel('Nombre').fill('Ana Pérez')
  await p.getByLabel('Teléfono').fill('351 5ab')
  await p.getByLabel('Teléfono').blur()
  await wait(100)
  log((await p.locator('.field-error').allTextContents()).some((t) => t.includes('Usá solo números')), 'error de teléfono con letras')
  await p.getByLabel('Teléfono').fill('351 555')
  await p.click('.step.is-current .lbtn:has-text("Continuar")')
  await wait(200)
  log((await p.locator('.field-error').allTextContents()).some((t) => t.includes('entre 8 y 13')), 'error de teléfono corto')
  await p.getByLabel('Teléfono').fill('351 555-1234')
  if (MODE === 'delivery') {
    await p.getByLabel('Dirección').fill('Independencia')
    await p.getByLabel('Dirección').blur()
    await wait(100)
    log((await p.locator('.field-error').allTextContents()).some((t) => t.includes('altura')), 'error de dirección sin número')
    await p.getByLabel('Dirección').fill('Independencia 980, 3° B')
  }
  const hora = p.locator('.step.is-current .choice:has-text("Elegir hora") input')
  let chosenTime = null
  if (await hora.isEnabled()) {
    await p.click('.step.is-current .choice:has-text("Elegir hora")')
    await wait(200)
    const sel = p.locator('.step.is-current select')
    const vals = await sel.locator('option').evaluateAll((o) => o.map((x) => x.value).filter(Boolean))
    chosenTime = vals[1] ?? vals[0]
    await sel.selectOption(chosenTime)
  }
  await p.click('.step.is-current .lbtn:has-text("Continuar")')
  await wait(800)
  eq(await p.locator('.field-error').count(), 0, 'sin errores con datos válidos')
  await p.click('.step.is-current .choice:has-text("Transferencia")')
  await p.click('.step.is-current .lbtn:has-text("Ver resumen")')
  await wait(900)

  const total = async () => num(await p.locator('.step.is-current .sum-total .aprice-n').last().textContent())
  const envio = () => p.locator('.step.is-current .sum-totals > div:has(dt:text("Envío")) dd').textContent()
  if (MODE === 'delivery') {
    eq(await envio(), 'Gratis', 'envío gratis con 21.000')
    eq(await total(), 21000, 'total con envío gratis')
    // bajamos del mínimo desde "Editar" → carrito
    if (W > 1020) await p.click('.checkout-aside .text-btn')
    else {
      await p.click('.checkout-mini summary')
      await p.click('.checkout-mini .text-btn')
    }
    await p.waitForSelector('.drawer-cart .cart-row')
    await wait(500)
    await p.locator('.drawer-cart .cart-row').nth(1).locator('[aria-label="Restar uno"]').click()
    await p.keyboard.press('Escape')
    await wait(800)
    eq(await envio(), '$ 1.500', 'envío $ 1.500 con 14.600')
    eq(await total(), 16100, 'total 14.600 + 1.500')
  } else {
    eq(await envio(), 'Retirás vos', 'retiro sin envío')
    eq(await total(), 21000, 'total retiro')
  }
  await shot('4-resumen')
  const ovc = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  log(ovc <= 0, `sin desborde horizontal en el checkout lleno (${ovc}px)`)

  // 5 · WhatsApp + confirmación
  const [popup] = await Promise.all([ctx.waitForEvent('page'), p.click('.wa-btn')])
  const wa = new URL(popup.url())
  const text = wa.searchParams.get('text') || ''
  eq(wa.host + wa.pathname, 'wa.me/5493510000000', 'abre wa.me con el número de config')
  const expectTotal = MODE === 'delivery' ? '16.100' : '21.000'
  for (const frag of [
    'Pedido RM-',
    `3 × Classic Matcha`.replace('3', '1'),
    'Grande · Avena · Shot espresso · Miel · Poco hielo',
    'Nota: Sin bombilla, porfa',
    `Spanish Latte`,
    `Total: $ ${expectTotal}`,
    MODE === 'delivery' ? 'Delivery a Independencia 980, 3° B' : 'Retiro en Nueva Córdoba',
    chosenTime ? `A las ${chosenTime} h` : 'Lo antes posible',
    'Nombre: Ana Pérez',
    'Teléfono: 351 555-1234',
    'Pago: Transferencia',
  ])
    log(text.includes(frag), `mensaje incluye «${frag}»`)
  await popup.close()
  await p.waitForSelector('.confirm')
  await wait(1600)
  eq(await p.textContent('.confirm-title'), '¡Gracias, Ana!', 'pantalla de confirmación')
  log(/RM-\d{4}/.test(await p.textContent('.confirm .eyebrow')), 'número de pedido visible')
  log(text.includes((await p.textContent('.confirm .eyebrow')).replace('Pedido ', '').trim()), 'mismo número en el mensaje')
  eq(await p.evaluate(() => localStorage.getItem('remolino:carrito')), '[]', 'carrito vaciado')
  eq(await badge(), 0, 'contador vacío')
  await shot('5-confirmacion')
  await p.click('.confirm .lbtn:has-text("Volver al inicio")')
  await wait(1400)
  eq(new URL(p.url()).pathname, '/', 'Volver al inicio')

  // overflow horizontal en /pedido vacío y carta
  for (const path of ['/pedido', '/carta']) {
    await p.goto(base + path, { waitUntil: 'networkidle' })
    await wait(500)
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    log(ov <= 0, `sin desborde horizontal en ${path} (${ov}px)`)
  }

  log(errs.length === 0, `consola limpia${errs.length ? ': ' + errs.join(' || ') : ''}`)
  await b.close()
  console.log(fails.length ? `\n${fails.length} FALLAS` : '\nOK')
  process.exit(fails.length ? 1 : 0)
})().catch((e) => {
  console.error('CRASH', e)
  process.exit(2)
})
