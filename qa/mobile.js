const pw = require(process.env.PW || 'playwright')
const base='http://localhost:4173'
;(async () => {
  for (const e of ['chromium','firefox','webkit']) {
    const b = await pw[e].launch()
    const ctx = await b.newContext({ viewport:{width:390,height:844}, hasTouch:true, isMobile: e!=='firefox' })
    await ctx.addInitScript(() => sessionStorage.setItem('remolino:intro-visto','1'))
    const p = await ctx.newPage(); const errs=[]
    p.on('pageerror', x=>errs.push(x.message)); p.on('console', m=>m.type()==='error'&&errs.push(m.text()))
    await p.goto(base+'/', { waitUntil:'networkidle' }); await p.waitForTimeout(1200)
    const out=[]
    const h1=()=>p.evaluate(()=>document.querySelector('h1')?.getAttribute('aria-label')||document.querySelector('h1')?.textContent)
    // swipe izquierda sobre el escenario
    await p.evaluate(()=>{const el=document.querySelector('.stage'); const mk=(x)=>new Touch({identifier:1,target:el,clientX:x,clientY:400});
      el.dispatchEvent(new TouchEvent('touchstart',{touches:[mk(300)],changedTouches:[mk(300)],bubbles:true}));
      el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[mk(120)],bubbles:true}))}).catch(err=>out.push('swipe n/a: '+err.message.split('\n')[0]))
    await p.waitForTimeout(1300); out.push('swipe ← → '+await h1())
    // miniatura 4
    await p.locator('.thumbs button, .thumb').nth(3).click().catch(()=>{}); await p.waitForTimeout(1300); out.push('miniatura 4 → '+await h1())
    // menú
    await p.click('.menu-btn'); await p.waitForTimeout(500)
    out.push('menú abierto: '+await p.getAttribute('.menu-btn','aria-expanded'))
    await p.keyboard.press('Escape'); await p.waitForTimeout(400)
    out.push('Escape cierra: '+(await p.getAttribute('.menu-btn','aria-expanded')==='false'))
    await p.click('.menu-btn'); await p.waitForTimeout(500)
    await p.locator('#nav-principal >> text=Locales').click(); await p.waitForTimeout(1400)
    out.push('menú → Locales: '+new URL(p.url()).pathname+' | menú cerrado: '+(await p.getAttribute('.menu-btn','aria-expanded')==='false'))
    await p.locator('.local-card a, .local-card .lbtn').first().getAttribute('href').then(h=>out.push('Cómo llegar → '+(h||'').slice(0,45)))
    console.log('==',e,'\n  '+out.join('\n  ')+'\n  errores: '+(errs.length?errs.join(' | '):'ninguno'))
    await b.close()
  }
})()
