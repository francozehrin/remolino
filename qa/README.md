# QA del sitio (Playwright)

## QA funcional completo (Playwright Test) — lo principal

```bash
npm run qa             # compila, levanta vite preview en :4173, corre qa/funcional.spec.ts y frena el server
npm run qa:inventario  # arma QA-BOTONES.md con los resultados de la última corrida
```

- 6 proyectos: Chromium, Firefox y WebKit a 1440 px y a 390 px (táctil). 29 tests × 6 = 174.
- Cada test falla si hay error o aviso en consola, error de página, request fallido o HTTP ≥ 400 del sitio.
- Cubre: barrido de todo lo clickeable por ruta, links (internos sin 404, externos con `target="_blank"` + `noopener`),
  home (flechas, teclas, rueda, swipe, miniaturas, ráfagas), header/menú/footer, carta y fichas, locales,
  panel "Hacelo tuyo" opción por opción, carrito (sumar/separar/editar/eliminar, persistencia y otra pestaña),
  checkout (validaciones, envío pago/gratis, retiro, horario, mensaje de WhatsApp decodificado, confirmación),
  teclado, móvil (44 px, sin scroll horizontal, bottom sheet con arrastre), reduced motion, sin WebGL, intro y cursor.
- Archivos: `funcional.spec.ts`, `helpers.ts` (fixture guardián de consola + registro por control), `global-setup.ts`,
  `inventario.mjs`. Resultados en `qa/results/` (ignorado por git).

## Scripts sueltos (anteriores)

Requiere `playwright` instalado fuera del proyecto (no es dependencia del sitio).
Pasá la ruta con `PW=/ruta/a/node_modules/playwright` y elegí el motor con `ENGINE=chromium|firefox|webkit`.

1. `npm run build && npx vite preview --port 4173`
2. Scripts (todos contra http://localhost:4173):
   - `pages.js <base> <outdir>` — 7 rutas × 4 anchos: desborde horizontal, consola, capturas.
   - `nav.js <base> <outdir>` — flujo de navegación completo (filtros, precio, pager, historial, mapa, intro).
   - `audit.js <ancho> <alto>` — cada link/botón/label: ¿está tapado?, clic, ¿navega o cambia estado?
   - `menu.js`, `mobile.js` — menú hamburguesa, swipe, miniaturas (3 motores).
   - `cursor.js` — precisión del cursor custom; `word.js` — tamaño de la palabra gigante por motor.
   - `pedido.js <base> <outdir> <ancho> <alto> <retiro|delivery>` — flujo de pedido completo con ~55 chequeos:
     personalizar (precios en vivo, nota ≤120), vaso volando, fusión de ítems, carrito (+/−, editar, eliminar,
     Escape, localStorage tras recargar), checkout con validaciones, envío ($ 1.500 / gratis desde $ 20.000),
     mensaje de WhatsApp (wa.me interceptado, no se abre de verdad), confirmación y carrito vacío.
     `RM=1` corre con prefers-reduced-motion.

Los scripts usan `require`: como el proyecto es `"type": "module"`, copialos a otra carpeta como `.cjs` para correrlos
(ej. `cp qa/pedido.js /tmp/x/pedido.cjs`).

Si `npx playwright install` se cuelga al extraer en macOS: descomprimir a mano el zip de
`$TMPDIR/playwright-download-*.zip` en `~/Library/Caches/ms-playwright/<motor>-<rev>/` y crear `INSTALLATION_COMPLETE`.
