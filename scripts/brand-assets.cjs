// Genera la imagen Open Graph (1200×630) y los íconos PNG a partir de los assets existentes
// (vaso de matcha, logo, favicon y fuentes), sin servicios externos.
// Uso: PW=/ruta/a/node_modules/playwright node scripts/brand-assets.cjs
const fs = require('fs')
const path = require('path')
const pw = require(process.env.PW || 'playwright')

const root = path.resolve(__dirname, '..')
const pub = (p) => path.join(root, 'public', p)
const url = (p) => 'file://' + path.join(root, p)
const logo = fs.readFileSync(pub('logo.svg'), 'utf8')
const favicon = fs.readFileSync(pub('favicon.svg'), 'utf8')

const fonts = `
@font-face { font-family: Anton; src: url(${url('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2')}) format('woff2'); }
@font-face { font-family: Manrope; font-weight: 200 800; src: url(${url('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')}) format('woff2'); }
* { margin: 0; box-sizing: border-box; }
`

const og = `<!doctype html><html><head><style>${fonts}
body { width: 1200px; height: 630px; overflow: hidden; font-family: Manrope;
  background: radial-gradient(90% 120% at 70% 45%, #E4EDCB 0%, #C9D8A6 55%, #AFC487 100%); color: #1E2A14; position: relative; }
.word { position: absolute; right: -14px; top: 58px; font-family: Anton; font-size: 232px; line-height: 1; color: #3F6B2A; letter-spacing: -3px; }
.cup { position: absolute; right: 150px; bottom: -40px; height: 640px; filter: drop-shadow(0 40px 40px rgba(30,42,20,.28)); }
.left { position: absolute; left: 72px; top: 0; bottom: 0; width: 520px; display: flex; flex-direction: column; justify-content: center; gap: 26px; }
.left svg { width: 400px; height: auto; overflow: visible; }
.tag { font-size: 40px; font-weight: 800; letter-spacing: -0.5px; line-height: 1.1; }
.sub { font-size: 20px; font-weight: 700; letter-spacing: 3.5px; text-transform: uppercase; opacity: .85; }
</style></head><body>
<div class="word">MATCHA</div>
<img class="cup" src="${url('public/img/cup-matcha.webp')}">
<div class="left">${logo}<p class="tag">Cada vaso,<br>un remolino.</p><p class="sub">Matcha &amp; café bar · Córdoba</p></div>
</body></html>`

const icon = (size, pad, rounded) => `<!doctype html><html><head><style>
* { margin: 0; } body { width: ${size}px; height: ${size}px; background: ${rounded ? 'transparent' : '#C9D8A6'}; display: grid; place-items: center; }
svg { width: ${size * (1 - pad * 2)}px; height: ${size * (1 - pad * 2)}px; }
</style></head><body>${rounded ? favicon : favicon.replace(/<rect[^>]*\/>/, '')}</body></html>`

;(async () => {
  const b = await pw.chromium.launch()
  const shot = async (html, w, h, file, type = 'png') => {
    const p = await b.newPage({ viewport: { width: w, height: h } })
    // desde file:// para que pueda cargar fuentes e imágenes locales (about:blank no puede)
    const tmp = path.join(require('os').tmpdir(), `remolino-asset-${process.pid}.html`)
    fs.writeFileSync(tmp, html)
    await p.goto('file://' + tmp, { waitUntil: 'load' })
    await p.evaluate(() => document.fonts.ready)
    await p.screenshot({ path: pub(file), type, ...(type === 'jpeg' ? { quality: 86 } : { omitBackground: true }) })
    await p.close()
    fs.unlinkSync(tmp)
    console.log(file, (fs.statSync(pub(file)).size / 1024).toFixed(0) + ' KB')
  }
  await shot(og, 1200, 630, 'og-image.jpg', 'jpeg')
  await shot(icon(180, 0.08, false), 180, 180, 'apple-touch-icon.png')
  await shot(icon(192, 0, true), 192, 192, 'icon-192.png')
  await shot(icon(512, 0, true), 512, 512, 'icon-512.png')
  await shot(icon(512, 0.14, false), 512, 512, 'icon-maskable-512.png')
  await b.close()
})()
