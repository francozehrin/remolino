# PLAN — Remolino (solo home)

## Fase 1 · Identidad
- [x] BRAND.md
- [x] Logo SVG (wordmark + O espiral animable) → public/logo.svg, src/components/logoPaths.ts

## Fase 2 · Imágenes (Higgsfield)
- Modelo: **GPT Image 2.6** (`gpt_image_2_6`, default para product shots), fondo
  transparente nativo (mejor para el plástico translúcido que un recorte posterior);
  `remove_background` solo como fallback si alguna sale con fondo.
- Vasos: 4 × 2:3, 2k, calidad high → 2 créditos c/u = 8
- Ingredientes: 5 × 1:1, 1k → ~1–1,25 c/u ≈ 6
- Reserva para regenerar vasos que no matcheen: ~4–6
- **Total estimado ≈ 18–20 créditos** (saldo actual: 83)
- Generar el vaso 1, usarlo como referencia de ángulo/estilo para los otros 3.
- Grilla de revisión → OK del usuario → convertir a WebP en /public/img.

## Fase 3 · Scaffold
- Vite + React + TS, `motion`, `three` (solo para un quad con shader propio).
- Tokens CSS por bebida (variables), fuentes Anton + Manrope (self-hosted, preload).

## Fase 4 · Layout
- Header, palabra gigante, vaso, ingredientes, panel izq, panel der (toggle, contador,
  progreso, flechas, miniaturas). Responsive 1440 / 1024 / 768 / 390.
- Zonas reservadas con grid para que la palabra nunca pise el texto izquierdo.

## Fase 5 · Interacción
- Navegación: flechas, ←/→, swipe, rueda con debounce, miniaturas.
- Transición 900 ms: vaso sale ↑ con rotación, ola líquida ↓→↑, vaso entra con rebote,
  letras con stagger 30 ms, ingredientes se dispersan/vuelven.
- Parallax de ingredientes, tilt 3D del vaso (≤6°), botones con relleno líquido,
  cursor custom, intro una vez por sesión.

## Fase 6 · Fondo WebGL
- Fragment shader: satén líquido (fbm), inclinación al mouse, lerp de paleta, haz de luz,
  glow, viñeta, ondas bajo el vaso. Render a 0,5×, tope 30 fps, pausa en `visibilitychange`.

## Fase 7 · Calidad y entrega
- prefers-reduced-motion, lazy/preload de imágenes, aria-labels, foco visible, AA.
- Verificación en navegador (4 anchos, consola, navegación, intro), Lighthouse.
- `npm run dev` + URL local.

## Estado (2026-12-09)
- [x] Fases 1–7 completas. Imágenes: 9 generadas (14,25 créditos), ninguna regenerada.
- Decisión: fondo con shader WebGL propio (sin Three.js) → ~150 KB menos de JS.
- Decisión: toggle Matcha/Café → "Matcha" agrupa la línea sin café (Classic, Berry, Mango); "Café" = Spanish Latte.
- Lighthouse desktop (build prod): Performance 93 · Accesibilidad 100 · Best practices 100 · SEO 100 esperado (robots.txt agregado).

## Fase 8 · Carta, Historia, Locales (2026-12-09) — completa
- Router propio (History API) con transición de ola entre páginas; páginas con code-splitting.
- /carta (8 vasos, filtros), /carta/:id (ficha con tamaño/leche y precio), /historia, /locales (mapa SVG propio + abierto/cerrado en hora de Buenos Aires), 404.
- Imágenes: 4 vasos + 3 escenas + 2 ingredientes, 2 vasos regenerados → 20,5 créditos (saldo 48,25).
- Lighthouse desktop (prod): Performance 97–98 en las 5 páginas; Accesibilidad 100 (96 en Historia y fichas por medir durante animaciones); Best practices 100; SEO 100.

## QA multi-navegador (2026-12-09)
- Chromium, Firefox y WebKit (Safari): 7 rutas × 4 anchos (1440/1024/768/390) sin desbordes ni errores de consola; flujo de navegación completo (filtros, ficha con precio, pager, atrás/adelante, mapa, intro) idéntico en los tres.
- Móvil 390: menú (abrir, Escape, navegar), miniaturas y swipe OK en Chromium/Firefox. Swipe en WebKit no verificable con Playwright (no permite crear eventos táctiles); probar en un iPhone real.
- Bug corregido (solo Safari): la palabra gigante salía ~27 % más chica porque `document.fonts.check()` daba true antes de cargar Anton y se cacheaban métricas de la fuente de respaldo. `GiantWord` ahora vacía la caché cuando la fuente termina de cargar.
- Cursor custom corregido: estaba desplazado (el scale de motion pisaba el `translate(-50%,-50%)` del CSS → 7 px de error, 32 px sobre botones) y seguía al mouse con resorte (hasta ~240 px de retraso). Ahora sigue al puntero sin retraso, se centra con x/y de motion, actualiza el hover al hacer scroll y al cambiar de página, ignora touch/lápiz y queda por encima de la intro.
- Bug corregido: en /carta/:id el link "Anterior" no respondía en desktop/tablet. `.drink-visual` es sticky y su contenedor era toda la grilla (incluido el pager), así que al hacer scroll bajaba y lo tapaba. Ahora vaso + info van en `.drink-main` y el pager queda fuera.
- Auditoría de controles: script que recorre todos los links/botones/labels de las 7 rutas, verifica que no estén tapados, hace clic y comprueba destino o cambio de estado. 3 motores × 1440/768/390 → 932 clics, 0 problemas. Menú móvil, skip link (Tab), rueda y flechas verificados aparte.

## Fase 9 · Flujo de pedido (2026-12-09)
- Panel "Hacelo tuyo" (drawer a la derecha; bottom sheet en ≤820 px, se cierra arrastrando la manija): tamaño, leche vegetal, shot, endulzante, hielo, nota (≤120), cantidad y botón "Agregar · $ total" con el número que rueda. Se abre desde "Ver bebida" (home), "Pedir" (tarjetas de la carta) y "Pedir" (ficha). Al agregar, el vaso vuela en arco al ícono del carrito.
- Opciones y precios en una sola fuente: `src/data/options.ts` (la usan la carta, el panel, el carrito y el mensaje). Config del pedido en `src/config.ts` (número de WhatsApp, envío, tope de nota y cantidad).
- **Cambio de precios:** la carta tenía precio chico/grande por bebida (diferencia de $ 1.000–1.100). Ahora hay un precio base (Mediano, 350 ml = el viejo "chico") y Grande suma $ 800 fijo, como pide el brief. Ej.: Classic Matcha grande pasó de $ 6.900 a $ 6.600.
- Leche vegetal: el Coconut Matcha ya lleva coco (no se cobra; avena/almendra sí +$ 700). El Cold Brew Tonic no lleva leche → no muestra la opción.
- Carrito (`src/lib/cart.ts`, store propio con localStorage y sync entre pestañas): misma bebida + mismas opciones + misma nota → suma cantidad; si no, ítem aparte. Editar reabre el panel; si la edición lo deja igual a otro ítem, se fusionan.
- /pedido: 4 pasos en una página (entrega con elección de barra / delivery $ 1.500 gratis desde $ 20.000 → datos con validación en castellano y horarios reales de la barra → pago visual → resumen). WhatsApp: `wa.me/<número>?text=…` con ítems, opciones, notas, datos y total. Confirmación con número RM-XXXX, vaso girando sobre una espiral y carrito vacío.
- Accesibilidad: diálogos con aria-modal, foco atrapado y devuelto, Escape (pila de paneles a nivel documento), errores con aria-invalid/aria-describedby, live region en cantidades. Movimiento reducido: sin vaso volando, paneles con fundido corto, espiral quieta.
- Bugs encontrados en QA y corregidos: (1) el carrito no se recuperaba tras recargar — `load()` corría antes de declarar `clampQty` (TDZ) y el catch devolvía vacío; (2) al bajar la cantidad a 1, el "−" se deshabilitaba y el foco se caía del panel → Escape no cerraba; ahora `aria-disabled` + Escape/Tab a nivel documento; (3) con movimiento reducido el panel tardaba ~800 ms en irse (resorte) → fundido de 150 ms; (4) en mobile el resumen del checkout no tenía "Editar".
- QA (build de producción): `qa/pedido.js` → 3 motores × 1440/390 × retiro/delivery = 12 corridas de 52–55 chequeos, todas OK, + movimiento reducido en los 3 motores. Precios verificados: 5.800 → grande 6.600 → +avena +espresso ×2 = 16.400; carrito 3×8.200 + 5.600 + 5.800 = 36.000; editar/−/eliminar → 21.000; delivery 14.600 + 1.500 = 16.100 y gratis con 21.000. Barrido 8 rutas × 4 anchos sin desbordes ni errores de consola; auditoría de controles 0 tapados (los 4 "no hace nada" de /pedido eran artefactos del script: labels que enfocan, select nativo y `<summary>`; verificados a mano y el script ahora registra foco/open/value).
- Sin verificar: arrastrar el bottom sheet para cerrarlo y el swipe en un iPhone real; WhatsApp real (en el test se intercepta wa.me).

## Cierre · Fase 2: terminar y pulir (2026-12-19)
- **Córdoba:** barras en Nueva Córdoba (Obispo Trejo 1170), Güemes (Belgrano 812) y Cerro de las Rosas (Av. Rafael Núñez 4620); mapa ilustrado nuevo (río Suquía, La Cañada, Parque Sarmiento, Av. Colón / Vélez Sarsfield / Bv. San Juan / Rafael Núñez); historia (Paseo de las Artes, tostador en General Paz); hora de Córdoba; teléfono de ejemplo 351; Mango sin "porteño"; delivery sale de Nueva Córdoba.
- **Precios:** confirmado Grande = Mediano + $ 800; la carta lo muestra en "Hacelo tuyo".
- **WhatsApp:** `VITE_WHATSAPP_NUMBER` (+ `.env.example`, tipado en `src/vite-env.d.ts`); si falta o es inválido, usa el número de demo. Confirmación con "Sitio demo — el pedido no se envía a un local real".
- **Footer:** créditos con link a instagram.com/francozehrin, link a "Tu pedido", subrayado animado en links.
- **Carrito vacío:** "Tu carrito está vacío" + CTA a la carta.
- **Contraste AA:** botones "Pedir" de la carta pasan a texto/fondo de la bebida (en hover: acento con su color de texto propio); contador "/ 04" a 0,85 de opacidad. Lighthouse Accesibilidad 100 en home, carta y locales.
- **Microinteracciones:** `:active` scale en carrito y cerrar panel (como las flechas), lift en "Pedir" y en el pager.
- **Bug corregido (medido en los 3 motores):** tras "Continuar" en /pedido el título del paso siguiente quedaba entre −30 y −140 px (fuera de pantalla) en vez de a 110 px: el destino del scroll se medía a los 80 ms con el paso anterior todavía cerrándose. Ahora espera a que termine el cierre y el título deje de moverse; `overflow-anchor: none` en el checkout. Queda en 110 px en Chromium/Firefox/WebKit, 1440 y 390, con y sin movimiento reducido.
- Repo: fuera `opentype.js`; `.gitignore` con `.env`, `design/`, `.vercel`; README propio.
- QA: 15 corridas de `qa/pedido.js` OK (3 motores × 1440/390 × retiro/delivery + movimiento reducido), consola limpia; barrido 8 rutas × 5 anchos × 3 motores sin desbordes ni errores; auditoría de controles sin problemas reales (1 clic que no navegó en WebKit 1440, intermitente, no reproducido en 15 intentos dirigidos + 3 auditorías más).
- Artefacto de test: "GPU stall due to ReadPixels" solo aparece con el Chromium headless liviano (GL por software); `qa/pedido.js` ahora lanza Chromium con GPU como `pages.js`.

## Cierre · Fase 3: técnica (2026-12-19)
- **SEO:** `lang="es-AR"`; título, descripción, canonical, og:url/title/description por ruta (`src/lib/seo.ts`, también en navegación SPA); `noindex` solo en el 404. `/pedido` queda indexable (con noindex Lighthouse SEO daba 66) pero fuera del sitemap. `sitemap.xml` (13 URLs) y `robots.txt` generados en el build con `VITE_SITE_URL`.
- **Redes:** Open Graph + Twitter Card con `og-image.jpg` 1200×630 (61 KB) compuesta del vaso de matcha y el logo; `scripts/brand-assets.cjs` la regenera junto con apple-touch-icon, icon-192/512 y maskable. `manifest.webmanifest` con la paleta.
- **Vercel:** `vercel.json` con rewrite SPA, `Cache-Control` 1 año inmutable en `/assets`, 1 semana en `/img`, y headers de seguridad básicos.
- **Rendimiento:** footer dentro del mismo Suspense que la página → CLS de /pedido móvil 0,151 → 0. Precarga de la imagen LCP también en /carta. Shader de fondo en chunk aparte (5,6 KB). Sin WebGL: `html.no-webgl` con el degradado estático.
- **Fuentes:** sin preload, a propósito. Medido: con `crossorigin` WebKit descarga cada fuente 2 veces; sin `crossorigin`, Chromium y Firefox. Sin preload: 1 descarga en los 3. `font-display: swap` ya estaba.
- **Accesibilidad:** el texto de Historia que todavía no se reveló lleva `visibility: hidden` además de opacidad 0 (Lighthouse lo medía como contraste 1,26:1; era invisible, no ilegible) → Accesibilidad 100.
- `package.json` 1.0.0.
- QA: barrido 8 rutas × 5 anchos × 3 motores sin desbordes ni avisos; 6 flujos de pedido OK; meta por ruta y assets (manifest, OG, íconos, sitemap, robots) verificados; fallback sin WebGL verificado.

## Cierre · Fase 4: control de calidad (2026-12-19)
- `rm -rf dist && npm run build`: 0 errores, 0 warnings (tsc + vite); oxlint 0. Ningún archivo de dist > 400 KB. `npm run preview` OK; recarga directa en /pedido, /carta/:id y rutas inexistentes responde 200.
- Barrido 8 rutas × 1440/1024/768/390/360 × Chromium/Firefox/WebKit: 120 combinaciones sin desbordes ni errores/avisos de consola.
- Flujo de pedido (`qa/pedido.js`): 15 corridas OK (3 motores × 1440/390 × retiro/delivery + movimiento reducido), 52–55 chequeos c/u, consola limpia.
- Teclado (3 motores): skip link primero, foco visible en todo lo recorrido, panel "Hacelo tuyo" y carrito abren con Enter, foco atrapado, Escape cierra y devuelve el foco.
- Auditoría de controles: 9 corridas (3 motores × 1440/768/390), 1.215 controles, 0 problemas reales (el "select no hace nada" es el artefacto conocido del select nativo). El clic intermitente de WebKit de la Fase 2 no volvió a aparecer.
- Lighthouse 13.8 (móvil · desktop), Perf/A11y/BP/SEO: home 100/100/100/100 · 99/100/100/100; carta 98 · 100; ficha 96 · 100; historia 93 · 100; locales 98 · 100; pedido 98 · 100 (A11y, BP y SEO 100 en todas). 404: SEO 66 por `noindex` intencional.
- Detalle corregido: "Mapa ilustrativo, no a escala" pisaba La Cañada a 360 px → pastilla con fondo.

## QA funcional completo (2026-12-19)

`npm run qa` → qa/funcional.spec.ts (Playwright Test 1.66), 29 tests × 6 proyectos (Chromium/Firefox/WebKit × 1440/390) = 174.
Guardián en cada test: errores/avisos de consola, pageerror, requests fallidos y HTTP ≥ 400 del sitio. Inventario por
control → `npm run qa:inventario` → QA-BOTONES.md.

Bugs reales encontrados y arreglados:
- Validación de dirección con ejemplo porteño ("Honduras 4820") → "Obispo Trejo 1170".
- Áreas táctiles < 44 px en móvil (logo, filtros, Pedir, opciones, +/−, links de footer y migas) → bloque táctil en order.css.
- Checkout: si abrías el carrito ("Editar") mientras terminaba el cambio de paso, goTo() le robaba el foco al panel y lo
  mandaba detrás del modal → goTo no toca scroll ni foco si hay un panel abierto o si ya se pidió otro paso.
- Menú móvil: Escape lo cerraba pero el foco quedaba en un link oculto (se perdía) → vuelve al botón del menú.
- Paneles en Safari: al cerrar con el mouse el foco no volvía al botón que los abrió (Safari no enfoca botones al hacer clic)
  → Drawer recuerda el último control presionado como respaldo.
- Ficha en iOS (WebKit 390): los ingredientes que entran volando desbordaban 178 px → scroll horizontal al cargar →
  `.drink-page { overflow-x: clip }` (clip, no hidden, para no romper el sticky del vaso).
- Rueda: el bloqueo de inercia medía con performance.now() al procesar el evento; con el hilo trabado, la inercia encolada
  parecía un gesto nuevo y salteaba bebidas → usa e.timeStamp (hora real del evento).
- `/carta/<id inexistente>`: Bebida importaba NotFound y WebKit avisaba de precarga sin uso → el router manda los ids
  desconocidos al 404 y Bebida ya no importa NotFound.
- HTML inválido: el aviso "Sumá $ X más…" era un <p> dentro de un <dl> → fuera del <dl>.

Artefactos del test (no del sitio), corregidos en el spec: storage en pestañas externas simuladas, page.clock congelando
las animaciones (→ se corre solo Date), aria-disabled sin force, consola de pestañas externas (WebKit "quirks"), ráfagas y
rueda dependientes de la latencia de Playwright con 6 navegadores en paralelo, arrastre táctil en Chromium móvil (→ CDP),
resumen de móvil dentro del desplegable "Ver pedido", clic durante el scroll suave del paso.
Tolerado y medido: aviso de WebKit "preloaded but not used within a few seconds" solo bajo carga extrema (sin carga no
aparece; una sola descarga por chunk en los 3 motores).
`npm run qa` ahora compila y levanta su propio preview y lo frena al terminar (antes reusaba uno que se cayó a mitad).

## Fase 5 · Publicación (2026-12-19)

QA final limpia (168 ✓ · 0 ✗ · 6 omitidos por diseño, 4 workers), build y lint sin errores, Lighthouse ≥ 90 (salvo el SEO
del 404, con noindex a propósito). Repo público https://github.com/francozehrin/remolino. Vercel: proyecto "remolino"
(preset Vite), VITE_WHATSAPP_NUMBER en los 3 entornos, producción https://remolino.vercel.app.
- El preview reveló que `cleanUrls` rompía el rewrite de SPA (404 al recargar /pedido): se sacó.
- El primer deploy de un proyecto nuevo va a producción en Vercel: la versión con ese bug estuvo ~2 min publicada.
- `vercel link` conectó el repo: cada push a main publica en producción.
- Producción verificada: 14 rutas × 3 motores × 2 anchos, pedido completo hasta WhatsApp (214 chequeos), Lighthouse.
Detalle completo y pendientes en ENTREGA.md.
