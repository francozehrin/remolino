# Entrega — Remolino

**Producción:** https://remolino.vercel.app
**GitHub:** https://github.com/francozehrin/remolino (público, rama `main`)

## Condiciones para publicar (todas cumplidas)

| Condición | Resultado |
|---|---|
| `npm run build` sin errores | ✅ 0 errores, 0 avisos · lint 0 · `tsc` 0 |
| QA con 0 fallas en los 3 navegadores | ✅ **168 pasados · 0 fallidos · 6 omitidos a propósito** (174 en total) |
| Lighthouse ≥ 90 en todo | ✅ (única excepción: SEO 66 del 404, que tiene `noindex` a propósito; ver decisiones) |

## Lighthouse en producción (https://remolino.vercel.app)

Rendimiento / Accesibilidad / Buenas prácticas / SEO

| Ruta | Móvil | Desktop |
|---|---|---|
| **/ (home)** | **100 / 100 / 100 / 100** (LCP 1,5 s · CLS 0) | 99 / 100 / 100 / 100 |
| /carta | 100 / 100 / 100 / 100 | 100 / 96 / 100 / 100 |
| /carta/hojicha-latte | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| /historia | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| /locales | 99 / 100 / 100 / 100 | 100 / 96 / 100 / 100 |
| /pedido | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| /no-existe (404) | 99 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |

Los 96 de accesibilidad: el texto de la intro medido a mitad del fundido (su color final tiene buen contraste y la intro es
`aria-hidden`) y, en /locales, el nombre de los pines del mapa (ver pendientes).

## QA

- `npm run qa` (Playwright Test, 4 workers): 29 tests × 6 proyectos (Chromium, Firefox, WebKit × 1440 y 390 px).
  Cada test también falla ante cualquier error o aviso de consola, request fallido o HTTP ≥ 400.
- Inventario: **QA-BOTONES.md** — 214 chequeos explícitos, 117 controles del barrido genérico y 28 links por proyecto; 0 fallas.
- Los 6 tests omitidos lo son por diseño: el de móvil no corre a 1440 px y el del cursor custom no corre a 390 px.
- Sin automatizar (3 chequeos): el swipe en WebKit 390, porque WebKit no permite crear eventos táctiles sintéticos.
  En Chromium y Firefox el swipe sí se probó.
- Preview de Vercel verificado antes de producción: rutas, recarga de /pedido, imagen OG, sitemap, manifest y flujo de pedido
  completo en Chromium 1440, WebKit 390 y Firefox 390.
- Producción verificada:
  - las 14 rutas renderizan su página correcta en los 3 motores × 2 anchos, sin errores de consola ni desborde;
  - el pedido completo hasta el botón de WhatsApp pasa en 4 combinaciones (214 chequeos, 0 fallas);
  - el botón abre `wa.me/5493510000000`, el número cargado en Vercel.

## Bugs encontrados por la QA y arreglados

1. Validación de dirección con ejemplo porteño → ejemplo de Córdoba.
2. Áreas táctiles < 44 px en móvil → ≥ 44 px.
3. Checkout: abrir el carrito durante el cambio de paso le robaba el foco al panel.
4. Checkout: si "Continuar" mostraba un error y llevaba el foco al campo, un instante después el foco saltaba al título del paso.
5. Menú móvil: con Escape, el foco se perdía en un link oculto → ahora vuelve al botón.
6. Safari: al cerrar los paneles con el mouse, el foco no volvía al botón que los abrió.
7. iOS: la ficha se podía correr de costado al cargar, porque los ingredientes animados desbordaban 178 px.
8. Rueda: con el hilo principal trabado, la inercia del trackpad podía saltear bebidas → ahora se mide con la hora real del evento.
9. Skip link en Firefox: el foco se perdía si se usaba apenas cargada la página, porque React reemplaza el `<main>` provisorio.
10. `/carta/<id inexistente>` → el router lo manda directo al 404.
11. HTML inválido: había un `<p>` dentro de un `<dl>`.
12. **Vercel:** recargar cualquier ruta interna (/pedido, /carta/…) daba 404 por `cleanUrls`. Lo detecté en el preview y
    lo arreglé antes de producción.

## Qué pasó en el deploy (para que lo sepas)

- El primer `npx vercel deploy` (lo lancé como preview) **fue a producción**: en un proyecto nuevo, Vercel manda el primer deploy
  a producción. Esa versión tenía el bug de `cleanUrls` (404 al recargar rutas internas) y estuvo publicada unos 2 minutos.
- Arreglé el bug y lo pusheé. Como el repo quedó conectado, el push publicó solo el arreglo en producción antes de que yo
  verificara el preview. Después verifiqué el preview (`remolino-mzdhbvfjm…`) y recién ahí desplegué con `npx vercel --prod`
  (`remolino-ogmjgwe4h…`). Ese es el deploy verificado de punta a punta.
- El commit de este ENTREGA.md también se publicó automáticamente (cambia solo documentación, el build es idéntico).
  Después de ese deploy volví a verificar producción: rutas en los 3 motores y el pedido hasta WhatsApp.

## Lo que decidí solo, y por qué

- **El SEO 66 del 404 no bloquea la publicación.** Lo da el `noindex` del 404, que es lo correcto para una página
  inexistente, y ya lo habías aceptado en la Fase 4. El resto de las categorías y rutas da ≥ 90.
- **Los 96 de accesibilidad no los toqué antes de publicar.** Cumplen la condición. Cambiar código después de verificar
  exigía repetir toda la QA y redesplegar. El de la intro es un falso positivo de medición.
- **Protección del preview de Vercel: no la desactivé.** Para verificar el preview usé el secreto de "Protection Bypass"
  que usa la CLI (`vercel curl`), solo para el host del preview. Lo guardé temporalmente fuera del repo y lo borré al terminar.
  Si no lo querés, se revoca en Vercel → remolino → Settings → Deployment Protection.
- **`.gitignore`:** `vercel link` agregó una línea `.env*` que habría ignorado `.env.example`. La revertí.
  `.env.local` (token OIDC de Vercel) igual queda ignorado por la regla `.env.*` que ya estaba.
- **`VITE_SITE_URL` no se cargó en Vercel.** La URL de producción quedó exactamente en `remolino.vercel.app`,
  que es el valor por defecto del build, así que no hacía falta un segundo deploy.
- **`VITE_WHATSAPP_NUMBER`** quedó cargada con el número demo (`5493510000000`) en Production, Preview y Development, como pediste.
- **La QA quedó en 4 workers.** Con 6 navegadores en paralelo la máquina se saturaba y aparecían timeouts que no eran del sitio.
  El barrido genérico tiene 15 min de margen por test; no hizo falta correr Firefox aparte, porque Firefox 390 entró en tiempo.
- **Un aviso de WebKit queda tolerado en el guardián de consola.** Es "preloaded but not used within a few seconds" y solo
  aparece con la máquina saturada. Medí que no es una doble descarga (un solo download por chunk en los 3 motores) y que sin
  carga no aparece.
- **Ajustes al test, no al sitio.** Algunas fallas eran del test: el storage en pestañas externas simuladas, `page.clock`
  congelando las animaciones, los clics en elementos `aria-disabled`, la consola de las pestañas externas, el arrastre táctil
  en Chromium y la latencia de Playwright bajo carga. Están documentadas en PLAN.md.
- **`npm run qa` levanta y frena su propio preview.** Antes reusaba un servidor externo, que se cayó a mitad de una corrida.
- **Commits:** 6 commits temáticos (base, sitio, deploy, QA, docs y el arreglo de Vercel), más este de entrega.

## Pendiente (opcional, no bloquea)

- **Pines del mapa (/locales):** el texto visible se lee "1Nueva Córdoba" y el `aria-label` dice "1 Nueva Córdoba".
  Arreglo: en `src/components/CityMap.tsx`, sacar el `aria-label` del botón y el `aria-hidden` de los dos `<span>`, con un
  `{' '}` entre ellos. Después, en `qa/funcional.spec.ts`, cambiar los selectores `.map-pin[aria-label$=…]` por
  `getByRole('button', { name: … })`. Sube /locales desktop de 96 a 100.
- **Probar a mano en un iPhone real:** el swipe del carrusel (no automatizable en WebKit), el bottom sheet con el dedo y que
  WhatsApp se abra con el mensaje.
- **Dominio propio**, si algún día se quiere: Vercel → remolino → Settings → Domains, y cargar `VITE_SITE_URL` con la URL nueva
  antes de redesplegar.
- **Ojo: repo y Vercel quedaron conectados.** `vercel link` detectó el remoto de GitHub y conectó el proyecto, con `main` como
  rama de producción. **Cada push a `main` publica en producción automáticamente** y cada otra rama genera un preview.
  Si preferís desplegar solo a mano, desconectalo en Vercel → remolino → Settings → Git.
