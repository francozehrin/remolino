// Arma QA-BOTONES.md a partir de qa/results/rows.jsonl (lo escribe `npm run qa`).
// Una fila por control: ✅ si pasó en todos los proyectos donde se probó, ❌ si falló en alguno.
import fs from 'node:fs'

const PROJECTS = ['chromium-1440', 'firefox-1440', 'webkit-1440', 'chromium-390', 'firefox-390', 'webkit-390']
const rows = fs
  .readFileSync('qa/results/rows.jsonl', 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((l) => JSON.parse(l))

const ANSI = new RegExp(String.fromCharCode(27) + '\\[[0-9;]*m', 'g')
const strip = (s) => s.replace(ANSI, '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim()
const ORDER = ['header', 'menú móvil', 'footer', '/', '/carta', '/carta/hojicha-latte', '/carta/mango', '/historia', '/locales', 'panel', 'carrito', '/pedido', 'WhatsApp', 'confirmación', '/no-existe', '/carta/no-existe', 'teclado', 'intro', 'cursor', 'reduced', 'sin WebGL']
const rank = (r) => {
  const i = ORDER.findIndex((o) => r === o || r.startsWith(o + '/'))
  return i === -1 ? ORDER.length : i
}

const groups = new Map()
for (const r of rows) {
  // el barrido genérico se resume aparte; acá van los chequeos explícitos
  const k = `${r.route}\u0000${r.element}\u0000${r.expected}`
  if (!groups.has(k)) groups.set(k, { route: r.route, element: r.element, expected: r.expected, by: {} })
  groups.get(k).by[r.project] = r
}

const sweepKey = (g) => /^(a|button|label|select|summary|div|span|li|svg|h\d|p) "/.test(g.element)
const explicit = [...groups.values()].filter((g) => !sweepKey(g) && !g.element.startsWith('link '))
const sweep = [...groups.values()].filter(sweepKey)
const links = [...groups.values()].filter((g) => g.element.startsWith('link '))

const verdict = (g) => {
  const res = Object.values(g.by)
  const fails = res.filter((r) => r.status === 'fail')
  const skips = res.filter((r) => r.status === 'skip')
  const ok = res.filter((r) => r.status === 'ok')
  const where = (list) => list.map((r) => r.project).join(', ')
  if (fails.length) return { mark: '❌', note: `falla en ${where(fails)}: ${strip(fails[0].note).slice(0, 160)}` }
  const notes = []
  if (ok.length < PROJECTS.length && ok.length) notes.push(`probado en ${ok.length === 3 && ok.every((r) => r.project.endsWith('390')) ? 'los 3 motores a 390 px' : ok.length === 3 && ok.every((r) => r.project.endsWith('1440')) ? 'los 3 motores a 1440 px' : where(ok)}`)
  if (ok.length === PROJECTS.length) notes.push('3 motores × 1440/390')
  if (skips.length) notes.push(`no automatizable en ${where(skips)}: ${strip(skips[0].note)}`)
  return { mark: ok.length ? '✅' : '⚠️', note: notes.join(' · ') }
}

explicit.sort((a, b) => rank(a.route) - rank(b.route))
let md = `# QA de botones y controles — Remolino

Generado por \`node qa/inventario.mjs\` a partir de la última corrida de \`npm run qa\`
(qa/funcional.spec.ts, Playwright Test, contra \`npm run build\` + \`npm run preview\`).

- Proyectos: ${PROJECTS.join(' · ')}
- Cada test además falla si aparece **cualquier** error o aviso en consola, un error de página, un request fallido o una respuesta HTTP ≥ 400.
- ✅ pasó en todos los proyectos donde aplica · ❌ falló · ⚠️ no se pudo automatizar (ver nota).

## Controles y comportamientos (chequeos explícitos)

| Ruta | Elemento | Qué debería hacer | Resultado | Nota |
|---|---|---|:-:|---|
`
for (const g of explicit) {
  const v = verdict(g)
  md += `| ${strip(g.route)} | ${strip(g.element)} | ${strip(g.expected)} | ${v.mark} | ${v.note} |\n`
}

const byRoute = new Map()
for (const g of sweep) {
  const v = verdict(g)
  const e = byRoute.get(g.route) ?? { n: 0, fail: [] }
  e.n++
  if (v.mark === '❌') e.fail.push(`${strip(g.element)} — ${v.note}`)
  byRoute.set(g.route, e)
}
md += `
## Barrido genérico: todo lo clickeable de cada ruta

Para cada \`a[href]\`, \`button\`, \`label\`, \`select\`, \`summary\` y \`[tabindex]\` visible: se verifica que no esté tapado
(el punto central recibe el clic), se hace clic de verdad y se comprueba el efecto (navega, cambia de estado, abre un panel
o un popup externo con \`target="_blank"\` y \`rel="noopener"\`).

| Ruta | Controles distintos | Resultado | Fallas |
|---|--:|:-:|---|
`
for (const [route, e] of [...byRoute].sort((a, b) => rank(a[0]) - rank(b[0])))
  md += `| ${route} | ${e.n} | ${e.fail.length ? '❌' : '✅'} | ${e.fail.join('<br>') || '—'} |\n`

const lf = links.map(verdict).filter((v) => v.mark === '❌')
md += `
## Links

${links.length} links distintos (internos, anclas y externos) de las 13 rutas: internos responden 200 y no muestran el 404;
externos (Instagram, Google Maps, WhatsApp) con URL https válida, \`target="_blank"\` y \`rel\` con \`noopener\`.
Resultado: ${lf.length ? '❌ ' + lf.map((v) => v.note).join('; ') : '✅ todos OK'}.
`

const total = rows.length
const fails = rows.filter((r) => r.status === 'fail').length
const skips = rows.filter((r) => r.status === 'skip').length
md += `
## Totales de la corrida

- ${total} chequeos registrados (${explicit.length} explícitos distintos + ${sweep.length} controles del barrido + ${links.length} links, cada uno por proyecto).
- ${fails} fallidos · ${skips} no automatizables.
`
fs.writeFileSync('QA-BOTONES.md', md)
console.log(`QA-BOTONES.md: ${explicit.length} explícitos, ${sweep.length} del barrido, ${links.length} links · ${fails} fallas · ${skips} skip`)
