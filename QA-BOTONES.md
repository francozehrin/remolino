# QA de botones y controles — Remolino

Generado por `node qa/inventario.mjs` a partir de la última corrida de `npm run qa`
(qa/funcional.spec.ts, Playwright Test, contra `npm run build` + `npm run preview`).

- Proyectos: chromium-1440 · firefox-1440 · webkit-1440 · chromium-390 · firefox-390 · webkit-390
- Cada test además falla si aparece **cualquier** error o aviso en consola, un error de página, un request fallido o una respuesta HTTP ≥ 400.
- ✅ pasó en todos los proyectos donde aplica · ❌ falló · ⚠️ no se pudo automatizar (ver nota).

## Controles y comportamientos (chequeos explícitos)

| Ruta | Elemento | Qué debería hacer | Resultado | Nota |
|---|---|---|:-:|---|
| header | logo "Remolino, inicio" | navega al inicio | ✅ | 3 motores × 1440/390 |
| header | botón "Pedí ahora" | navega a la carta | ✅ | 3 motores × 1440/390 |
| header | carrito vacío | abre el carrito con "Tu carrito está vacío" | ✅ | 3 motores × 1440/390 |
| header | menú hamburguesa | oculto en desktop | ✅ | probado en los 3 motores a 1440 px |
| menú móvil | botón "Abrir menú" | abre el menú (aria-expanded) y muestra los links | ✅ | probado en los 3 motores a 390 px |
| menú móvil | botón "Cerrar menú" | cierra el menú | ✅ | probado en los 3 motores a 390 px |
| menú móvil | Escape con el foco en un link del menú | cierra el menú y el foco vuelve al botón | ✅ | probado en los 3 motores a 390 px |
| footer | crédito "@francozehrin" | abre instagram.com/francozehrin en pestaña nueva (noopener) | ✅ | 3 motores × 1440/390 |
| footer | @remolino.bar / hola@remolino.bar | texto (marca ficticia: sin link a cuentas reales) | ✅ | 3 motores × 1440/390 |
| / | flecha siguiente ×6 en ráfaga | avanza una sola bebida (bloqueo de 750 ms) | ✅ | 3 motores × 1440/390 |
| / | flecha siguiente ×15 cada 100 ms | el texto, la miniatura actual y el contador quedan sincronizados | ✅ | 3 motores × 1440/390 |
| / | miniaturas ×4 en ráfaga | termina en una bebida válida y sincronizada | ✅ | 3 motores × 1440/390 |
| / | flecha "Bebida siguiente" | pasa a la bebida 2 (Strawberry Matcha) | ✅ | 3 motores × 1440/390 |
| / | flecha "Bebida anterior" | vuelve a Classic Matcha | ✅ | 3 motores × 1440/390 |
| / | flecha anterior en la primera | da la vuelta a Mango (4 de 4) | ✅ | 3 motores × 1440/390 |
| / | miniatura "Spanish Latte" | muestra Spanish Latte y la marca como actual | ✅ | 3 motores × 1440/390 |
| / | miniatura "Strawberry Matcha" | muestra Strawberry Matcha y la marca como actual | ✅ | 3 motores × 1440/390 |
| / | miniatura "Classic Matcha" | muestra Classic Matcha y la marca como actual | ✅ | 3 motores × 1440/390 |
| / | miniatura "Mango" | muestra Mango y la marca como actual | ✅ | 3 motores × 1440/390 |
| / | toggle "Café" | salta a Spanish Latte y queda activo | ✅ | 3 motores × 1440/390 |
| / | toggle "Matcha" | vuelve a Classic Matcha y queda activo | ✅ | 3 motores × 1440/390 |
| / | tecla → | pasa a la bebida siguiente | ✅ | 3 motores × 1440/390 |
| / | tecla ← | vuelve a la anterior | ✅ | 3 motores × 1440/390 |
| / | botón "Ver bebida" | abre el panel "Hacelo tuyo" con la bebida visible | ✅ | 3 motores × 1440/390 |
| / | panel › "Cerrar" | cierra el panel | ✅ | 3 motores × 1440/390 |
| / | tecla → con el panel abierto | no mueve el carrusel de atrás | ✅ | 3 motores × 1440/390 |
| / | rueda: un paso hacia abajo | pasa exactamente a la bebida siguiente | ✅ | probado en los 3 motores a 1440 px |
| / | rueda: inercia de trackpad (20 eventos chicos) | no saltea bebidas | ✅ | probado en los 3 motores a 1440 px |
| / | rueda: otro paso después de soltar | pasa a la siguiente (Spanish Latte) | ✅ | probado en los 3 motores a 1440 px |
| / | rueda: hacia arriba | vuelve una (Strawberry Matcha) | ✅ | probado en los 3 motores a 1440 px |
| / | swipe a la izquierda | pasa a la bebida siguiente | ✅ | probado en chromium-390, firefox-390 · no automatizable en webkit-390: este motor no permite crear eventos táctiles sintéticos (TypeError: Illegal constructor) — probar a mano |
| / | swipe a la derecha | vuelve a la anterior | ✅ | probado en chromium-390, firefox-390 · no automatizable en webkit-390: sin eventos táctiles sintéticos en este motor — probar a mano |
| / | swipe vertical | no cambia de bebida (es scroll) | ✅ | probado en chromium-390, firefox-390 · no automatizable en webkit-390: sin eventos táctiles sintéticos en este motor — probar a mano |
| / | controles táctiles | todos miden al menos 44 × 44 px | ✅ | probado en los 3 motores a 390 px |
| / | ancho de página | sin scroll horizontal | ✅ | probado en los 3 motores a 390 px |
| /carta/no-existe | ruta /carta/<id inexistente> | muestra el 404 con la marca | ✅ | 3 motores × 1440/390 |
| /carta | filtro "Matcha & té" | muestra 4 vasos y queda activo | ✅ | 3 motores × 1440/390 |
| /carta | filtro "Café" | muestra 3 vasos y queda activo | ✅ | 3 motores × 1440/390 |
| /carta | filtro "Frutal" | muestra 1 vasos y queda activo | ✅ | 3 motores × 1440/390 |
| /carta | filtro "Todas" | muestra 8 vasos y queda activo | ✅ | 3 motores × 1440/390 |
| /carta | botón "Pedir Classic Matcha" | abre el panel de Classic Matcha con su precio base | ✅ | 3 motores × 1440/390 |
| /carta | botón "Pedir Strawberry Matcha" | abre el panel de Strawberry Matcha con su precio base | ✅ | 3 motores × 1440/390 |
| /carta | botón "Pedir Spanish Latte" | abre el panel de Spanish Latte con su precio base | ✅ | 3 motores × 1440/390 |
| /carta | botón "Pedir Mango" | abre el panel de Mango con su precio base | ✅ | 3 motores × 1440/390 |
| /carta | botón "Pedir Hojicha Latte" | abre el panel de Hojicha Latte con su precio base | ✅ | 3 motores × 1440/390 |
| /carta | botón "Pedir Coconut Matcha" | abre el panel de Coconut Matcha con su precio base | ✅ | 3 motores × 1440/390 |
| /carta | botón "Pedir Cold Brew Tonic" | abre el panel de Cold Brew Tonic con su precio base | ✅ | 3 motores × 1440/390 |
| /carta | botón "Pedir Dulce de Leche Latte" | abre el panel de Dulce de Leche Latte con su precio base | ✅ | 3 motores × 1440/390 |
| /carta | tarjeta "Classic Matcha" | navega a /carta/classic-matcha | ✅ | 3 motores × 1440/390 |
| /carta | tarjeta "Strawberry Matcha" | navega a /carta/strawberry-matcha | ✅ | 3 motores × 1440/390 |
| /carta | tarjeta "Spanish Latte" | navega a /carta/spanish-latte | ✅ | 3 motores × 1440/390 |
| /carta | tarjeta "Mango" | navega a /carta/mango | ✅ | 3 motores × 1440/390 |
| /carta | tarjeta "Hojicha Latte" | navega a /carta/hojicha-latte | ✅ | 3 motores × 1440/390 |
| /carta | tarjeta "Coconut Matcha" | navega a /carta/coconut-matcha | ✅ | 3 motores × 1440/390 |
| /carta | tarjeta "Cold Brew Tonic" | navega a /carta/cold-brew-tonic | ✅ | 3 motores × 1440/390 |
| /carta | tarjeta "Dulce de Leche Latte" | navega a /carta/dulce-de-leche-latte | ✅ | 3 motores × 1440/390 |
| /carta/classic-matcha | botón "Pedir Classic Matcha" | abre el panel sin el link "Ver ficha completa" | ✅ | 3 motores × 1440/390 |
| /carta/classic-matcha | pager "anterior" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/classic-matcha | pager "siguiente" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/strawberry-matcha | botón "Pedir Strawberry Matcha" | abre el panel sin el link "Ver ficha completa" | ✅ | 3 motores × 1440/390 |
| /carta/strawberry-matcha | pager "anterior" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/strawberry-matcha | pager "siguiente" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/spanish-latte | botón "Pedir Spanish Latte" | abre el panel sin el link "Ver ficha completa" | ✅ | 3 motores × 1440/390 |
| /carta/spanish-latte | pager "anterior" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/spanish-latte | pager "siguiente" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/mango | botón "Pedir Mango" | abre el panel sin el link "Ver ficha completa" | ✅ | 3 motores × 1440/390 |
| /carta/mango | pager "anterior" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/mango | pager "siguiente" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/hojicha-latte | botón "Pedir Hojicha Latte" | abre el panel sin el link "Ver ficha completa" | ✅ | 3 motores × 1440/390 |
| /carta/hojicha-latte | pager "anterior" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/hojicha-latte | pager "siguiente" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/coconut-matcha | botón "Pedir Coconut Matcha" | abre el panel sin el link "Ver ficha completa" | ✅ | 3 motores × 1440/390 |
| /carta/coconut-matcha | pager "anterior" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/coconut-matcha | pager "siguiente" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/cold-brew-tonic | botón "Pedir Cold Brew Tonic" | abre el panel sin el link "Ver ficha completa" | ✅ | 3 motores × 1440/390 |
| /carta/cold-brew-tonic | pager "anterior" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/cold-brew-tonic | pager "siguiente" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/dulce-de-leche-latte | botón "Pedir Dulce de Leche Latte" | abre el panel sin el link "Ver ficha completa" | ✅ | 3 motores × 1440/390 |
| /carta/dulce-de-leche-latte | pager "anterior" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/dulce-de-leche-latte | pager "siguiente" | navega a la bebida vecina | ✅ | 3 motores × 1440/390 |
| /carta/mango | migas "Carta" | vuelve a la carta | ✅ | 3 motores × 1440/390 |
| /carta | controles táctiles | todos miden al menos 44 × 44 px | ✅ | probado en los 3 motores a 390 px |
| /carta | ancho de página | sin scroll horizontal | ✅ | probado en los 3 motores a 390 px |
| /carta/mango | controles táctiles | todos miden al menos 44 × 44 px | ✅ | probado en los 3 motores a 390 px |
| /carta/mango | ancho de página | sin scroll horizontal | ✅ | probado en los 3 motores a 390 px |
| /historia | botón "Ver locales" | navega a /locales | ✅ | 3 motores × 1440/390 |
| /historia | botón "Ver la carta" | navega a /carta | ✅ | 3 motores × 1440/390 |
| /historia | controles táctiles | todos miden al menos 44 × 44 px | ✅ | probado en los 3 motores a 390 px |
| /historia | ancho de página | sin scroll horizontal | ✅ | probado en los 3 motores a 390 px |
| /locales | nombre "Güemes" (botón) | marca la barra y su pin como activos | ✅ | 3 motores × 1440/390 |
| /locales | nombre "Cerro de las Rosas" (botón) | marca la barra y su pin como activos | ✅ | 3 motores × 1440/390 |
| /locales | nombre "Nueva Córdoba" (botón) | marca la barra y su pin como activos | ✅ | 3 motores × 1440/390 |
| /locales | pin del mapa "Cerro de las Rosas" | marca la barra correspondiente | ✅ | 3 motores × 1440/390 |
| /locales | pin del mapa "Güemes" | marca la barra correspondiente | ✅ | 3 motores × 1440/390 |
| /locales | pin del mapa "Nueva Córdoba" | marca la barra correspondiente | ✅ | 3 motores × 1440/390 |
| /locales | "Cómo llegar" a Nueva Córdoba | abre Google Maps con la dirección en Córdoba (pestaña nueva, noopener) | ✅ | 3 motores × 1440/390 |
| /locales | "Cómo llegar" a Güemes | abre Google Maps con la dirección en Córdoba (pestaña nueva, noopener) | ✅ | 3 motores × 1440/390 |
| /locales | "Cómo llegar" a Cerro de las Rosas | abre Google Maps con la dirección en Córdoba (pestaña nueva, noopener) | ✅ | 3 motores × 1440/390 |
| /locales | controles táctiles | todos miden al menos 44 × 44 px | ✅ | probado en los 3 motores a 390 px |
| /locales | ancho de página | sin scroll horizontal | ✅ | probado en los 3 motores a 390 px |
| panel | precio sin opciones | Mediano $ 5.800 | ✅ | 3 motores × 1440/390 |
| panel | opción "Grande" | queda marcada y el total pasa a $ 6.600 | ✅ | 3 motores × 1440/390 |
| panel | opción "Mediano" | queda marcada y el total pasa a $ 5.800 | ✅ | 3 motores × 1440/390 |
| panel | opción "Avena" | queda marcada y el total pasa a $ 7.300 | ✅ | 3 motores × 1440/390 |
| panel | opción "Almendra" | queda marcada y el total pasa a $ 7.300 | ✅ | 3 motores × 1440/390 |
| panel | opción "Coco" | queda marcada y el total pasa a $ 7.300 | ✅ | 3 motores × 1440/390 |
| panel | opción "Clásica" | queda marcada y el total pasa a $ 6.600 | ✅ | 3 motores × 1440/390 |
| panel | opción "Matcha" | queda marcada y el total pasa a $ 8.200 | ✅ | 3 motores × 1440/390 |
| panel | opción "Sin shot" | queda marcada y el total pasa a $ 7.300 | ✅ | 3 motores × 1440/390 |
| panel | opción "Espresso" | queda marcada y el total pasa a $ 8.200 | ✅ | 3 motores × 1440/390 |
| panel | opción "Vainilla" | queda marcada y el total pasa a $ 8.200 | ✅ | 3 motores × 1440/390 |
| panel | opción "Caramelo" | queda marcada y el total pasa a $ 8.200 | ✅ | 3 motores × 1440/390 |
| panel | opción "Sin endulzar" | queda marcada y el total pasa a $ 8.200 | ✅ | 3 motores × 1440/390 |
| panel | opción "Miel" | queda marcada y el total pasa a $ 8.200 | ✅ | 3 motores × 1440/390 |
| panel | opción "Sin hielo" | queda marcada y el total pasa a $ 8.200 | ✅ | 3 motores × 1440/390 |
| panel | opción "Normal" | queda marcada y el total pasa a $ 8.200 | ✅ | 3 motores × 1440/390 |
| panel | opción "Poco hielo" | queda marcada y el total pasa a $ 8.200 | ✅ | 3 motores × 1440/390 |
| panel | nota | acepta texto, cuenta caracteres y corta en 120 | ✅ | 3 motores × 1440/390 |
| panel | botón "−" en cantidad 1 | no baja de 1 (aria-disabled) | ✅ | 3 motores × 1440/390 |
| panel | botón "+" ×9 | cantidad 10 y total 10 × $ 8.200 = $ 82.000 | ✅ | 3 motores × 1440/390 |
| panel | botón "−" | baja a 9 ($ 73.800) | ✅ | 3 motores × 1440/390 |
| panel | clic en el fondo oscuro | cierra el panel sin agregar | ✅ | 3 motores × 1440/390 |
| panel | Cold Brew Tonic | no ofrece leche vegetal (no lleva leche) | ✅ | 3 motores × 1440/390 |
| panel | Coconut Matcha | la leche de coco es la de la casa: no se cobra ni se ofrece como extra | ✅ | 3 motores × 1440/390 |
| panel | "Agregar" sin opciones | agrega 1 Classic Matcha Mediano ($ 5.800) y el contador muestra 1 | ✅ | 3 motores × 1440/390 |
| panel | bottom sheet | se abre desde abajo y ocupa el ancho | ✅ | probado en los 3 motores a 390 px |
| panel | controles del bottom sheet | todos miden al menos 44 × 44 px | ✅ | probado en los 3 motores a 390 px |
| panel | arrastrar la manija hacia abajo | cierra el bottom sheet | ✅ | probado en los 3 motores a 390 px |
| panel | arrastre corto de la manija | el sheet vuelve a su lugar (no se cierra) | ✅ | probado en los 3 motores a 390 px |
| carrito | estado vacío › "Ver la carta" | cierra el carrito y va a la carta | ✅ | 3 motores × 1440/390 |
| carrito | "Cerrar carrito" | cierra el panel y devuelve el foco al botón del carrito | ✅ | 3 motores × 1440/390 |
| carrito | clic en el fondo oscuro | cierra el carrito | ✅ | 3 motores × 1440/390 |
| carrito | recargar la página | el carrito sigue ahí (Mango Grande) | ✅ | 3 motores × 1440/390 |
| carrito | otra pestaña | ve el mismo carrito | ✅ | 3 motores × 1440/390 |
| carrito | agregar en una pestaña | la otra se actualiza sola | ✅ | 3 motores × 1440/390 |
| carrito | vaciar en la otra pestaña | la primera se actualiza sola | ✅ | 3 motores × 1440/390 |
| carrito | misma bebida con las mismas opciones | se suma al ítem existente (1 fila, cantidad 2) | ✅ | 3 motores × 1440/390 |
| carrito | misma bebida con otras opciones (todas) | va como ítem aparte | ✅ | 3 motores × 1440/390 |
| carrito | "+" en un ítem | suma uno y actualiza subtotal | ✅ | 3 motores × 1440/390 |
| carrito | "−" en un ítem | resta uno y actualiza subtotal | ✅ | 3 motores × 1440/390 |
| carrito | "Editar" un ítem | abre el panel con todo lo elegido (opciones, nota y cantidad) | ✅ | 3 motores × 1440/390 |
| carrito | "Guardar" tras editar | aplica el cambio en el mismo ítem | ✅ | 3 motores × 1440/390 |
| carrito | editar hasta igualar a otro ítem | se fusionan en uno | ✅ | 3 motores × 1440/390 |
| carrito | "Finalizar pedido" | cierra el carrito y va a /pedido | ✅ | 3 motores × 1440/390 |
| carrito | "Eliminar" el último ítem | muestra "Tu carrito está vacío" con botón a la carta | ✅ | 3 motores × 1440/390 |
| carrito | controles del carrito en móvil | todos miden al menos 44 × 44 px | ✅ | probado en los 3 motores a 390 px |
| /pedido | checkout con el carrito vaciado | pasa al estado "El vaso está vacío" sin errores | ✅ | 3 motores × 1440/390 |
| /pedido | entrar con el carrito vacío | muestra "El vaso está vacío" sin errores | ✅ | 3 motores × 1440/390 |
| /pedido | botón "Ver la carta" | navega a la carta | ✅ | 3 motores × 1440/390 |
| /pedido | paso 1 › "Retiro en local" | viene elegido, sin cargo de envío | ✅ | 3 motores × 1440/390 |
| /pedido | paso 1 › barra "Güemes" | queda elegida | ✅ | 3 motores × 1440/390 |
| /pedido | paso 1 › "Continuar" | abre el paso 2 | ✅ | 3 motores × 1440/390 |
| /pedido | paso 2 › "Continuar" con campos vacíos | muestra errores de nombre y teléfono, y enfoca el primero | ✅ | 3 motores × 1440/390 |
| /pedido | paso 2 › teléfono con letras | error "Usá solo números" | ✅ | 3 motores × 1440/390 |
| /pedido | paso 2 › teléfono corto | error "entre 8 y 13 dígitos" | ✅ | 3 motores × 1440/390 |
| /pedido | paso 2 › "Elegir hora" | muestra el selector con horarios desde las 11:30 | ✅ | 3 motores × 1440/390 |
| /pedido | paso 2 › "Continuar" sin hora | error "Elegí un horario" | ✅ | 3 motores × 1440/390 |
| /pedido | paso 2 › selector de hora | acepta 12:00 y pasa al paso 3 | ✅ | 3 motores × 1440/390 |
| /pedido | paso 3 › "Mercado Pago" | queda elegido | ✅ | 3 motores × 1440/390 |
| /pedido | paso 3 › "Efectivo" | queda elegido | ✅ | 3 motores × 1440/390 |
| /pedido | paso 3 › "Transferencia" | queda elegido | ✅ | 3 motores × 1440/390 |
| /pedido | paso 3 › "Ver resumen" | abre el resumen con los datos | ✅ | 3 motores × 1440/390 |
| /pedido | "Cambiar" en un paso hecho | vuelve a abrir ese paso | ✅ | 3 motores × 1440/390 |
| /pedido | resumen › "Editar" | abre el carrito | ✅ | 3 motores × 1440/390 |
| /pedido | botón "Enviar pedido por WhatsApp" | abre wa.me con el número configurado en pestaña nueva | ✅ | 3 motores × 1440/390 |
| /pedido | paso 1 › "Delivery" con $ 5.600 | cobra envío $ 1.500 (total $ 7.100) | ✅ | 3 motores × 1440/390 |
| /pedido | paso 2 › sin dirección | error "Ingresá la dirección de entrega" | ✅ | 3 motores × 1440/390 |
| /pedido | paso 2 › dirección sin número | pide la altura con un ejemplo de Córdoba | ✅ | 3 motores × 1440/390 |
| /pedido | paso 2 › "Lo antes posible" | viene elegido y no pide hora | ✅ | 3 motores × 1440/390 |
| /pedido | subtotal ≥ $ 20.000 (4 Spanish Latte) | el envío pasa a "Gratis" y el total es el subtotal | ✅ | 3 motores × 1440/390 |
| /pedido | móvil › "Ver pedido" (desplegable) | muestra y oculta el resumen | ✅ | probado en los 3 motores a 390 px |
| /pedido | controles táctiles | todos miden al menos 44 × 44 px | ✅ | probado en los 3 motores a 390 px |
| /pedido | ancho de página | sin scroll horizontal | ✅ | probado en los 3 motores a 390 px |
| WhatsApp | mensaje decodificado | cada ítem con opciones, nota, datos y total correcto ($ 88.200) | ✅ | 3 motores × 1440/390 |
| WhatsApp | mensaje con envío pago | Envío $ 1.500, total $ 7.100, dirección y "Lo antes posible" | ✅ | 3 motores × 1440/390 |
| WhatsApp | mensaje con envío gratis | Envío: gratis y total $ 22.400 | ✅ | 3 motores × 1440/390 |
| confirmación | pantalla de confirmación | saluda por el nombre, muestra el aviso de demo y vacía el carrito | ✅ | 3 motores × 1440/390 |
| confirmación | botón "Volver al inicio" | navega al inicio | ✅ | 3 motores × 1440/390 |
| /no-existe | botón "Volver al inicio" | navega a / | ✅ | 3 motores × 1440/390 |
| /no-existe | botón "Ver la carta" | navega a /carta | ✅ | 3 motores × 1440/390 |
| /no-existe | página 404 | muestra la marca, noindex y título propio | ✅ | 3 motores × 1440/390 |
| /no-existe | controles táctiles | todos miden al menos 44 × 44 px | ✅ | probado en los 3 motores a 390 px |
| /no-existe | ancho de página | sin scroll horizontal | ✅ | probado en los 3 motores a 390 px |
| teclado | tabindex positivos | ninguno (el orden de Tab sigue el del documento) | ✅ | 3 motores × 1440/390 |
| teclado | primeros Tab en el inicio | skip link → logo → navegación → carrito → Pedí ahora | ✅ | 3 motores × 1440/390 |
| teclado | recorrido completo de /historia con Tab | todo lo enfocado es visible, tiene foco visible y se llega al footer (no queda atrapado) | ✅ | 3 motores × 1440/390 |
| teclado | Enter en el link "Carta" del footer | navega a la carta | ✅ | 3 motores × 1440/390 |
| teclado | Espacio en el filtro "Café" | activa el filtro | ✅ | 3 motores × 1440/390 |
| teclado | Enter en "Pedir Spanish Latte" | abre el panel, el foco entra y queda atrapado | ✅ | 3 motores × 1440/390 |
| teclado | Espacio en una opción del panel | la marca | ✅ | 3 motores × 1440/390 |
| teclado | Escape en el panel | lo cierra y el foco vuelve a "Pedir Spanish Latte" | ✅ | 3 motores × 1440/390 |
| teclado | Tab después de cerrar el panel | sigue desde el botón que lo abrió (no queda atrapado) | ✅ | 3 motores × 1440/390 |
| teclado | Enter en el carrito y Escape | abre, recibe el foco, cierra y lo devuelve al botón | ✅ | 3 motores × 1440/390 |
| teclado | skip link + Enter | lleva el foco al contenido | ✅ | 3 motores × 1440/390 |
| intro | primera visita | aparece la intro | ✅ | 3 motores × 1440/390 |
| intro | clic durante la intro | la saltea en menos de 1 s y el sitio queda usable | ✅ | 3 motores × 1440/390 |
| intro | recargar en la misma sesión | no vuelve a aparecer | ✅ | 3 motores × 1440/390 |
| intro | tecla durante la intro | la saltea | ✅ | 3 motores × 1440/390 |
| intro | intro completa sin tocar nada | termina sola en menos de 5 s y deja el home usable | ✅ | 3 motores × 1440/390 |
| cursor | cursor custom | se muestra con puntero fino (mouse) | ✅ | probado en los 3 motores a 1440 px |
| cursor | posición | el centro del círculo coincide con el mouse (±2 px) | ✅ | probado en los 3 motores a 1440 px |
| cursor | sobre un botón | crece (is-hover) | ✅ | probado en los 3 motores a 1440 px |
| cursor | sobre texto | vuelve a ser chico | ✅ | probado en los 3 motores a 1440 px |
| cursor | el clic cae donde se ve | clic en un filtro con el cursor custom lo activa | ✅ | probado en los 3 motores a 1440 px |
| reduced | fondo WebGL | no se monta (fondo estático) | ✅ | 3 motores × 1440/390 |
| reduced | flecha siguiente | cambia de bebida | ✅ | 3 motores × 1440/390 |
| reduced | navegar a la carta | cambia de página | ✅ | 3 motores × 1440/390 |
| reduced | agregar al carrito | el contador muestra 1 | ✅ | 3 motores × 1440/390 |
| reduced | checkout hasta WhatsApp | llega a la confirmación | ✅ | 3 motores × 1440/390 |
| sin WebGL | fondo | canvas oculto y degradado estático (html.no-webgl) | ✅ | 3 motores × 1440/390 |
| sin WebGL | flecha siguiente | cambia de bebida | ✅ | 3 motores × 1440/390 |
| sin WebGL | navegar a la carta | cambia de página | ✅ | 3 motores × 1440/390 |
| sin WebGL | agregar al carrito | el contador muestra 1 | ✅ | 3 motores × 1440/390 |
| sin WebGL | checkout hasta WhatsApp | llega a la confirmación | ✅ | 3 motores × 1440/390 |

## Barrido genérico: todo lo clickeable de cada ruta

Para cada `a[href]`, `button`, `label`, `select`, `summary` y `[tabindex]` visible: se verifica que no esté tapado
(el punto central recibe el clic), se hace clic de verdad y se comprueba el efecto (navega, cambia de estado, abre un panel
o un popup externo con `target="_blank"` y `rel="noopener"`).

| Ruta | Controles distintos | Resultado | Fallas |
|---|--:|:-:|---|
| / | 16 | ✅ | — |
| /carta/hojicha-latte | 13 | ✅ | — |
| /carta | 30 | ✅ | — |
| /historia | 12 | ✅ | — |
| /locales | 19 | ✅ | — |
| /pedido | 15 | ✅ | — |
| /no-existe | 12 | ✅ | — |

## Links

28 links distintos (internos, anclas y externos) de las 13 rutas: internos responden 200 y no muestran el 404;
externos (Instagram, Google Maps, WhatsApp) con URL https válida, `target="_blank"` y `rel` con `noopener`.
Resultado: ✅ todos OK.

## Totales de la corrida

- 2082 chequeos registrados (214 explícitos distintos + 117 controles del barrido + 28 links, cada uno por proyecto).
- 0 fallidos · 3 no automatizables.
