# Remolino — matcha & café bar

> Cada vaso, un remolino.

Sitio demo de un bar ficticio de matcha y café de especialidad en Córdoba, Argentina.
Es una pieza de portfolio: la marca, las barras, los precios y los pedidos son inventados.

**Diseño y desarrollo:** [@francozehrin](https://instagram.com/francozehrin)

## Qué tiene

- **Home** con carrusel de 4 bebidas: palabra gigante, vaso que entra con rebote, ingredientes
  con parallax, ola líquida entre bebidas y fondo WebGL de satén que cambia de paleta.
- **Carta** con 8 vasos, filtros (Matcha & té / Café / Frutal) y ficha por bebida.
- **Nuestra historia**, con capítulos que se revelan al hacer scroll y una línea de tiempo.
- **Locales**: 3 barras ficticias (Nueva Córdoba, Güemes y Cerro de las Rosas), mapa ilustrado
  propio y estado abierto/cerrado calculado en hora de Córdoba.
- **Flujo de pedido completo**:
  1. Personalizar la bebida: tamaño, leche vegetal, shot, endulzante, hielo, nota y cantidad.
  2. Carrito persistente (localStorage, sincronizado entre pestañas).
  3. Checkout en `/pedido`, con retiro o delivery y validaciones.
  4. Envío del pedido armado por WhatsApp.
  5. Confirmación.

## Stack

- Vite + React 19 + TypeScript.
- [motion](https://motion.dev) para las animaciones.
- Router propio de ~60 líneas sobre la History API (sin dependencias).
- Fondo con un fragment shader WebGL escrito a mano (sin Three.js): resolución reducida,
  tope de 30 fps y pausa cuando la pestaña está oculta.
- Fuentes self-hosted: Anton (display) y Manrope (UI).
- Imágenes de producto generadas con IA y servidas en WebP con `srcset`.

## Decisiones

- **Una sola fuente de precios y opciones** (`src/data/options.ts`): la usan la carta, el panel,
  el carrito y el mensaje de WhatsApp. El precio base es el Mediano (350 ml); el Grande (500 ml)
  suma $ 800.
- **Accesibilidad:** navegación con teclado, foco visible, diálogos con foco atrapado y Escape,
  errores de formulario anunciados, y `prefers-reduced-motion` respetado (sin WebGL, sin intro,
  transiciones por fundido).
- **Code splitting por página**: el home carga solo lo suyo.

## Correrlo

```bash
npm install
cp .env.example .env   # número de WhatsApp de la demo
npm run dev            # http://localhost:5173
npm run build && npm run preview
```

| Variable | Para qué |
|---|---|
| `VITE_WHATSAPP_NUMBER` | Número que recibe los pedidos (formato internacional, solo dígitos). El de `.env.example` es ficticio. |
| `VITE_SITE_URL` | URL pública sin barra final: canonical, Open Graph, `sitemap.xml` y `robots.txt`. |

La imagen para redes (`public/og-image.jpg`, 1200×630) y los íconos PNG salen de los assets existentes con
`PW=/ruta/a/node_modules/playwright node scripts/brand-assets.cjs`.

Deploy: `vercel.json` reescribe todas las rutas a `index.html` (SPA) y cachea `/assets` un año (archivos con hash).

## QA

En `qa/` hay scripts de Playwright para recorrer rutas y anchos, auditar cada control, probar
el flujo de pedido completo y revisar el cursor y la tipografía en Chromium, Firefox y WebKit.
Ver [`qa/README.md`](qa/README.md).

## Aviso

Remolino no existe. El pedido no se envía a ningún local real y los datos de las barras son
ficticios.
