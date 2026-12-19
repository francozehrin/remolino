const pw = require(process.env.PW || 'playwright')
const base = process.argv[2] || 'http://localhost:4173'
;(async () => {
  for (const e of ['chromium','firefox','webkit']) {
    const b = await pw[e].launch()
    const ctx = await b.newContext({ viewport:{width:1440,height:900} })
    await ctx.addInitScript(() => sessionStorage.setItem('remolino:intro-visto','1'))
    const p = await ctx.newPage()
    await p.goto(base+'/', { waitUntil:'networkidle' }); await p.waitForTimeout(1200)
    const dot = () => p.evaluate(() => { const r=document.querySelector('.cursor-dot').getBoundingClientRect(); return {cx:Math.round(r.left+r.width/2), cy:Math.round(r.top+r.height/2), w:Math.round(r.width), op:getComputedStyle(document.querySelector('.cursor-dot')).opacity, hover:document.querySelector('.cursor').classList.contains('is-hover')} })
    const out=[]
    await p.mouse.move(400,450); await p.mouse.move(700,450,{steps:5}); await p.waitForTimeout(600)
    out.push('reposo en (700,450): '+JSON.stringify(await dot()))
    // lag en movimiento: medir a mitad de un movimiento rápido
    await p.mouse.move(700,450); await p.waitForTimeout(400)
    await p.mouse.move(1000,450,{steps:3}); out.push('justo tras mover a (1000,450): '+JSON.stringify(await dot()))
    const btn = await p.locator('.info .lbtn').boundingBox()
    const bx=Math.round(btn.x+btn.width/2), by=Math.round(btn.y+btn.height/2)
    await p.mouse.move(bx,by,{steps:5}); await p.waitForTimeout(700)
    out.push(`sobre "Ver bebida" (${bx},${by}): `+JSON.stringify(await dot()))
    // scroll en carta sin mover mouse → hover debe actualizarse
    await p.goto(base+'/carta', { waitUntil:'networkidle' }); await p.waitForTimeout(1500)
    await p.mouse.move(40,300); await p.mouse.move(40,310); await p.waitForTimeout(500)
    const h1 = (await dot()).hover
    await p.mouse.wheel(0,500); await p.waitForTimeout(900)
    const under = await p.evaluate(()=>!!document.elementFromPoint(40,310)?.closest('a,button'))
    out.push(`carta scroll: hover antes ${h1}, después ${(await dot()).hover}, ¿hay link debajo? ${under}`)
    console.log('==',e,'\n  '+out.join('\n  '))
    await b.close()
  }
})()
// extra: scroll que pone una tarjeta bajo el puntero
;(async () => {
  for (const e of ['chromium','firefox','webkit']) {
    const b = await pw[e].launch(); const p = await (await b.newContext({viewport:{width:1440,height:900}})).newPage()
    await p.addInitScript(() => sessionStorage.setItem('remolino:intro-visto','1'))
    await p.goto(base+'/carta',{waitUntil:'networkidle'}); await p.waitForTimeout(1500)
    const card = await p.locator('.menu-card').first().boundingBox()
    const x = Math.round(card.x+card.width/2), y = Math.round(card.y - 60)   // justo arriba de la tarjeta
    await p.mouse.move(x-10,y); await p.mouse.move(x,y); await p.waitForTimeout(400)
    const before = await p.evaluate(()=>document.querySelector('.cursor').classList.contains('is-hover'))
    await p.mouse.wheel(0,200); await p.waitForTimeout(700)
    const after = await p.evaluate(()=>document.querySelector('.cursor').classList.contains('is-hover'))
    const under = await p.evaluate(([x,y])=>!!document.elementFromPoint(x,y)?.closest('a,button'),[x,y])
    console.log(e,'scroll hasta una tarjeta:', {antes:before, despues:after, linkDebajo:under})
    await b.close()
  }
})()
