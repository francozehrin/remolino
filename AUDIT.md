# AUDIT — Remolino (Fase 1, 2026-12-19)

> **Estado tras la Fase 2:** resueltos 2, 5, 6, 7, 8, 9 (créditos y link a pedido), 10, 15, 16, 21 y 22. Tras la Fase 3: resueltos además 1, 3, 11–14, 17, 18, 19 (/carta), 23, 24 y 26. El 20 (preload de fuentes) se descartó con medición (doble descarga en WebKit). El 25 (JS/CSS sin usar) queda como mejora futura. El 4 se hace en la Fase 5.

Auditoría sin cambios en el código. Evidencia: `tsc -b`, `oxlint`, `npm run build`,
barrido Playwright de 8 rutas × 5 anchos (1440/1024/768/390/360) × 3 motores
(Chromium, Firefox, WebKit) contra `vite preview`, test del flujo de pedido
(`qa/pedido.js`, Chromium 390 delivery + WebKit 1440 retiro) y Lighthouse 13.8
(móvil y desktop) en `/`, `/carta`, `/historia`, `/pedido`.

## Estado general (lo que ya está bien)

- **TypeScript:** 0 errores. **oxlint:** 0 avisos. **Build:** sin errores ni warnings.
- **Barrido de páginas:** 120 combinaciones (8 rutas × 5 anchos × 3 motores): 0 desbordes
  horizontales, 0 errores o avisos de consola. 360 px incluido.
- **Flujo de pedido:** todos los chequeos funcionales pasan (precios, carrito, localStorage,
  validaciones, envío, WhatsApp, confirmación). Estado vacío del carrito ya existe
  ("El vaso está vacío" + "Ver la carta"). 404 con marca y botones ya existe.
- **Imágenes:** todas WebP, con variantes `-md/-sm/-thumb`, `srcset`, lazy y precarga
  del vaso del home. La más pesada pesa 271 KB (`cup-tonic.webp`): ninguna supera 400 KB.
- **Fondo WebGL:** shader propio (no hay Three.js: ahorra ~150 KB). Ya renderiza a 0,4–0,5×,
  tope 30 fps, pausa con la pestaña oculta, no se monta con movimiento reducido y se oculta si
  no hay WebGL.
- **Code splitting:** cada página (salvo el home) es un chunk aparte.
- **Fuentes:** self-hosted con `font-display: swap`.

### Lighthouse de partida

| Página | Móvil (Perf · A11y · BP · SEO) | Desktop (Perf · A11y · BP · SEO) |
|---|---|---|
| `/` | 99 · 96 · 100 · 100 | 99 · 100 · 100 · 100 |
| `/carta` | 97 · 96 · 100 · 100 | 100 · 96 · 100 · 100 |
| `/historia` | 94 · 96 · 100 · 100 | 100 · 96 · 100 · 100 |
| `/pedido` | 92 · 100 · 100 · 100 | 100 · 100 · 100 · 100 |

Ya está todo ≥ 90. Lo que resta es SEO y redes, configuración de deploy y contenido.

---

## 🔴 Crítico (bloquea publicar)

1. **No hay `vercel.json`.** Al recargar en `/pedido`, `/carta/...` o cualquier ruta que no
   sea `/`, Vercel devuelve 404. Falta el rewrite a `/index.html` y los headers de caché de `/assets`.
2. **El número de WhatsApp está hardcodeado y es falso** (`src/config.ts`: `5493510000000`).
   Al enviar un pedido, wa.me abre un chat con un número inexistente. Falta pasarlo a
   `VITE_WHATSAPP_NUMBER`, crear `.env.example` y definir qué número usa la demo.
3. **Sin Open Graph ni Twitter Card.** Al compartir el link en WhatsApp, Instagram o LinkedIn
   no aparece ninguna imagen, y para una pieza de portfolio eso es lo primero que se ve.
   Falta también la imagen 1200×630.
4. **El proyecto no es un repo git.** Hace falta inicializarlo para GitHub y Vercel (Fase 5).
5. **`.gitignore` no ignora `.env`** (solo `*.local`). Hay que agregarlo antes del primer commit.

## 🟠 Importante

### Contenido y coherencia
6. **Ciudad: el sitio está hecho en Buenos Aires y el brief nuevo pide Córdoba.** Hoy los locales
   son Palermo, San Telmo y Colegiales ("CABA"), con mapa ilustrado de Buenos Aires
   (`CityMap.tsx`), historia en Palermo y Villa Crespo, "calor porteño" en el Mango, zona horaria
   de Buenos Aires, ejemplo de teléfono `11 5555-1234` y link de Google Maps con ", Buenos Aires".
   Pasarlo a Córdoba implica reescribir locales, mapa, historia, footer y textos. **Decisión tuya (ver abajo).**
7. **Precios pendientes de confirmar** (quedó abierto en la sesión anterior): Grande = base + $ 800,
   así que los Grande bajaron entre $ 200 y $ 300 respecto de la carta original
   (ej.: Classic Matcha grande $ 6.900 → $ 6.600). Ningún precio está en 0: los "price: 0" de
   `options.ts` son endulzante y hielo, que son gratis a propósito.
8. **Faltan los créditos en el footer** ("Sitio demo — diseño y desarrollo por @francozehrin").
9. **Footer:** "@remolino.bar" y "hola@remolino.bar" son texto plano (ni link ni `mailto:`), y el
   footer no linkea a "Tu pedido".
10. **README.md es el template de Vite.** Para portfolio conviene uno propio (qué es, stack,
    decisiones, cómo correrlo, capturas).

### SEO y redes
11. Solo cambia el `<title>` por página: la **meta description es la misma en todas**.
    Falta `canonical` por ruta.
12. `lang="es"` → debería ser `lang="es-AR"`.
13. **Faltan** apple-touch-icon, `manifest.webmanifest` e íconos PNG (solo hay `favicon.svg`).
14. **Falta `sitemap.xml`**, y `robots.txt` no lo referencia.

### Accesibilidad
15. **Contraste insuficiente en los botones "Pedir" de la carta** (`.menu-card-order`): texto en
    el color de fondo de la bebida sobre su acento. Mango 1,99:1, Berry 3,95, Hojicha 4,06,
    Matcha 4,13, Coco 4,18 (mínimo AA: 4,5). Esto baja Accesibilidad a 96 en `/carta`.
16. **Contador del home "/ 04"** (`.counter-total`): 4,4:1, apenas por debajo de AA.
17. **`/historia`:** Lighthouse marca contraste 1,26:1 en textos de capítulos y línea de tiempo.
    Es casi seguro un falso positivo (mide el texto mientras sigue en `opacity: 0`, antes de la
    animación de entrada), pero hay que confirmarlo, porque baja el puntaje a 96.

### Rendimiento
18. **CLS 0,151 en `/pedido` móvil** (el umbral "bueno" es 0,1): el footer salta cuando carga la
    página. Probablemente el fallback de `Suspense` no reserva alto, así que el footer se dibuja
    arriba y después baja. Es lo que deja Performance en 92.
19. **LCP móvil 2,6 s en `/carta` y 3,1 s en `/historia`**: la imagen principal se descubre
    tarde, recién después de cargar el chunk JS de la página (Lighthouse: `lcp-discovery`).
20. **No hay preload de fuentes**: Anton (palabra gigante) y Manrope latin se piden recién al
    parsear el CSS.

### Configuración
21. **`opentype.js` sin uso**: solo se usó una vez para generar `logoPaths.ts`. Se puede sacar.
22. `design/` (2,1 MB de grillas PNG de revisión) no se sirve, pero entraría al repo. Propongo
    ignorarla o moverla fuera.

## 🟡 Detalle

23. **Sin WebGL, el fondo queda plano** (`var(--bg)`): el degradado radial lindo solo se aplica
    con movimiento reducido. Conviene usar el mismo fallback en los dos casos.
24. El shader de fondo está en el bundle principal (es chico, ~6 KB), pero se puede diferir para
    que no compita con el primer render.
25. JS sin usar ~55 KB y CSS sin usar ~11 KB por página (motion + estilos de todas las páginas en
    un solo CSS). Impacto bajo porque Performance ya está en 92–100.
26. `package.json` con `"version": "0.0.0"` → poner `1.0.0` al publicar.
27. Los números de pedido `RM-XXXX` son aleatorios de 4 dígitos (está bien para una demo; se aclara en el README).
28. **Artefacto de test, no bug:** con flags de GPU en Chromium, las capturas de Playwright leen
    el canvas y el driver avisa "GPU stall due to ReadPixels". En uso normal no pasa. En la
    Fase 4 lo voy a verificar sin capturas.
29. **Sin verificar en dispositivo real** (pendiente de antes): cerrar el bottom sheet arrastrándolo,
    el swipe en iPhone y la apertura real de WhatsApp.

---

## Decisiones que necesito antes de la Fase 2

- **A. Ciudad:** ¿paso todo a **Córdoba** (3 barras ficticias en Nueva Córdoba, Güemes y Cerro
  de las Rosas; mapa ilustrado de Córdoba; historia y textos adaptados) o **dejo Buenos Aires**
  como está?
- **B. Precios:** ¿confirmás Grande = base + $ 800, o vuelvo a los precios chico/grande originales
  por bebida?
- **C. WhatsApp de la demo:** ¿qué número cargo en `VITE_WHATSAPP_NUMBER` en Vercel (el tuyo, uno
  de prueba o dejo el falso)?
- **D. Imagen OG:** propongo armarla **sin gastar créditos**, componiendo el vaso de matcha que ya
  existe con el logo sobre la paleta verde (script local). La alternativa es generar una con
  Higgsfield (~2 créditos).
