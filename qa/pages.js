// node pages.js <base> <outdir>
const pw = require(process.env.PW || 'playwright'); const ENGINE = process.env.ENGINE || 'chromium'; const chromium = pw[ENGINE]
const [base, out] = process.argv.slice(2)
const ROUTES = ['/', '/carta', '/carta/hojicha-latte', '/carta/cold-brew-tonic', '/historia', '/locales', '/pedido', '/no-existe']
const SIZES = [
  [1440, 900],
  [1024, 768],
  [768, 1024],
  [390, 844],
]
;(async () => {
  const b = await chromium.launch(ENGINE==='chromium'?{args:['--use-gl=angle','--enable-webgl','--ignore-gpu-blocklist']}:{})
  for (const [w, h] of SIZES) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: ENGINE!=='firefox' && w < 800 })
    await ctx.addInitScript(() => sessionStorage.setItem('remolino:intro-visto', '1'))
    for (const r of ROUTES) {
      const p = await ctx.newPage()
      const errs = []
      p.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errs.push(`${m.type()}: ${m.text()}`))
      p.on('pageerror', (e) => errs.push('pageerror: ' + e.message))
      await p.goto(base + r, { waitUntil: 'networkidle' })
      await p.waitForTimeout(1200)
      // recorrer para disparar whileInView
      const H = await p.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < H; y += Math.round(h * 0.6)) {
        await p.evaluate((y) => window.scrollTo(0, y), y)
        await p.waitForTimeout(160)
      }
      await p.waitForTimeout(900)
      await p.evaluate(() => window.scrollTo(0, 0))
      await p.waitForTimeout(400)
      const info = await p.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        vw: innerWidth,
        title: document.title,
        h1: [...document.querySelectorAll('h1')].map((x) => x.getAttribute('aria-label') || x.textContent).join(' | '),
      }))
      const name = r === '/' ? 'home' : r.slice(1).replace(/\//g, '_')
      await p.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: r !== '/' || w < 800 })
      console.log(w, r, info.sw > info.vw ? `⚠ overflow ${info.sw}>${info.vw}` : 'ok', '|', info.title, '|', info.h1, errs.length ? errs : '')
      await p.close()
    }
    await ctx.close()
  }
  await b.close()
})()
