# REMOLINO — matcha & café bar

> **Cada vaso, un remolino.**

Marca ficticia. Bar de matcha y café de especialidad. La experiencia digital tiene que
"saborearse": líquida, fresca, con movimiento lento y texturas que dan sed.

## Tono de voz
- Cálido, sensorial, rioplatense (voseo) con toques en inglés naturales para la escena
  café/matcha: *iced*, *latte*, *topping*, *pour*.
- Frases cortas, con verbos de textura: se mezcla, se enrosca, se derrama, se asienta.
- Nada corporativo. Ej.: "Matcha ceremonial que se enrosca en leche fría. Fresco, verde, tuyo."

## Tipografía
| Uso | Familia | Notas |
|---|---|---|
| Display (palabra gigante, contador) | **Anton** | Ultra bold condensada, mayúsculas, tracking -1% |
| UI / cuerpo | **Manrope** | 400 / 600 / 800. Labels en mayúsculas con tracking +12% |

## Paleta por bebida
| Bebida | Fondo | Acento | Texto | Palabra |
|---|---|---|---|---|
| Classic Matcha | `#C9D8A6` | `#3F6B2A` | `#1E2A14` | MATCHA |
| Strawberry Matcha | `#F4C6CC` | `#C2183A` | `#3A0D16` | BERRY |
| Spanish Latte | `#EFE3D0` | `#8A5A3B` | `#2B1A10` | LATTE |
| Mango | `#FFD98A` | `#E08A00` | `#3A2400` | MANGO |
| Hojicha Latte | `#EBCBB8` | `#9A4A2C` | `#2E140A` | HOJICHA |
| Coconut Matcha | `#DDEBDC` | `#2F7A5B` | `#133024` | COCO |
| Cold Brew Tonic | `#D3E3EC` | `#1E4A6B` | `#0F2233` | TONIC |
| Dulce de Leche Latte | `#F2D3A8` | `#A0561A` | `#3B1E08` | DULCE |

Paletas de página: Carta `#F6EFE2 / #3F6B2A / #1E2A14` · Historia = Spanish Latte · Locales = Classic Matcha.

Neutros: crema intro `#F6EFE2`, blanco leche `#FFFDF8`.
Regla de contraste: texto de cuerpo siempre en el color "Texto" sobre "Fondo" (AA garantizado);
el "Acento" se usa en botones con texto en `#FFFDF8` y en la palabra gigante.

## Logo
Wordmark **REMOLINO** en display condensada; la segunda **O** se reemplaza por una espiral
(trazo único que arranca en el centro, 1,6 vueltas y anillo exterior cerrado como una O). SVG con `stroke` animable (intro: se dibuja
la espiral → se llena de matcha).

## Fotografía
Studio product photo, vaso plástico transparente alto, frontal, a la altura de los ojos,
luz suave cenital, hielo nítido, líquido vertiéndose desde arriba formando un remolino.
Fondo eliminado (PNG/WebP transparente). Ingredientes sueltos con la misma luz.

## Movimiento
Lento y líquido en idle (flotación, satén), rápido y con rebote en interacción (~900 ms).
Curvas: `cubic-bezier(.22,1,.36,1)` para entradas, spring suave para el vaso.
