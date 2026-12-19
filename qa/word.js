const pw = require(process.env.PW || 'playwright')
;(async () => {
  for (const e of ['chromium','firefox','webkit']) {
    const b = await pw[e].launch()
    for (const [w,h] of [[390,844],[1440,900]]) {
      const ctx = await b.newContext({ viewport:{width:w,height:h} })
      await ctx.addInitScript(() => sessionStorage.setItem('remolino:intro-visto','1'))
      const p = await ctx.newPage()
      await p.goto('http://localhost:4173/', { waitUntil:'networkidle' }); await p.waitForTimeout(1500)
      const r = await p.evaluate(() => {
        const c = document.createElement('canvas').getContext('2d'); c.font='400 100px Anton'
        const m = c.measureText('MATCHA'); const wi = document.querySelector('.word-inner')
        return { width:m.width.toFixed(1), asc:m.fontBoundingBoxAscent, desc:m.fontBoundingBoxDescent, cap:m.actualBoundingBoxAscent?.toFixed(1), fs:wi?.style.fontSize, rendered: wi && Math.round(wi.scrollWidth), inner: wi && Math.round([...wi.children].reduce((a,x)=>a+x.getBoundingClientRect().width,0)) }
      })
      console.log(e.padEnd(9), w, JSON.stringify(r)); await ctx.close()
    }
    await b.close()
  }
})()
