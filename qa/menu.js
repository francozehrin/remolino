const pw = require(process.env.PW || 'playwright')
const base='http://localhost:4173'
;(async () => {
  for (const e of ['chromium','firefox','webkit']) for (const [w,h] of [[390,844],[768,1024]]) {
    const b = await pw[e].launch(); const ctx = await b.newContext({viewport:{width:w,height:h}})
    await ctx.addInitScript(() => sessionStorage.setItem('remolino:intro-visto','1')); const p = await ctx.newPage(); const o=[]
    await p.goto(base+'/historia',{waitUntil:'networkidle'}); await p.waitForTimeout(1200)
    const links = await p.locator('#nav-principal a').evaluateAll(a=>a.map(x=>x.getAttribute('href')))
    for (let i=0;i<links.length;i++) {
      await p.click('.menu-btn'); await p.waitForTimeout(500)
      await p.locator('#nav-principal a').nth(i).click(); await p.waitForTimeout(1300)
      const closed = await p.getAttribute('.menu-btn','aria-expanded')==='false'
      o.push(`${links[i]}→${new URL(p.url()).pathname}${closed?'':' (menú abierto!)'}`)
    }
    await p.click('.menu-btn'); await p.waitForTimeout(400); await p.click('.menu-btn'); await p.waitForTimeout(400)
    o.push('botón cierra: '+(await p.getAttribute('.menu-btn','aria-expanded')==='false'))
    console.log(e.padEnd(9), w, o.join(' | ')); await b.close()
  }
})()
