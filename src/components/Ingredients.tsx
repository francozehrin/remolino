import { AnimatePresence, motion, useSpring, useTransform, type MotionValue } from 'motion/react'
import type { CSSProperties } from 'react'
import { ingredientSrc, type Drink, type Ingredient, type Layer } from '../data/drinks'
import { pointer } from '../lib/scene'

const PARALLAX = 46 // px máximos para depth = 1

function Item({
  ing,
  i,
  sx,
  sy,
  reduced,
}: {
  ing: Ingredient
  i: number
  sx: MotionValue<number>
  sy: MotionValue<number>
  reduced: boolean
}) {
  const x = useTransform(sx, (v) => (reduced ? 0 : v * ing.depth * PARALLAX))
  const y = useTransform(sy, (v) => (reduced ? 0 : v * ing.depth * PARALLAX * 0.7))

  // dirección de dispersión: desde el centro del escenario hacia afuera
  const dx = ing.x - 50
  const dy = ing.y - 50
  const len = Math.hypot(dx, dy) || 1
  const out = { x: (dx / len) * 260, y: (dy / len) * 220 }

  const style = {
    left: `${ing.x}%`,
    top: `${ing.y}%`,
    '--s': ing.size,
    '--r': `${ing.rotate}deg`,
    '--dur': `${5.5 + ((i * 1.7) % 3)}s`,
    '--delay': `${-i * 1.3}s`,
    filter: ing.layer === 'far' ? 'blur(2.5px)' : undefined,
  } as CSSProperties

  return (
    <motion.div className="ing" style={{ ...style, x, y }}>
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5, x: out.x, y: out.y }}
        animate={
          reduced
            ? { opacity: 1, transition: { duration: 0.35 } }
            : {
                opacity: 1,
                scale: 1,
                x: 0,
                y: 0,
                transition: { type: 'spring', stiffness: 90, damping: 16, delay: 0.38 + i * 0.05 },
              }
        }
        exit={
          reduced
            ? { opacity: 0, transition: { duration: 0.2 } }
            : {
                opacity: 0,
                scale: 0.6,
                x: out.x * 1.3,
                y: out.y * 1.3,
                transition: { duration: 0.45, ease: [0.55, 0, 0.75, 0.3] },
              }
        }
      >
        <div className="ing-center">
          <img className="ing-img" src={ingredientSrc(ing.src)} alt="" draggable={false} decoding="async" />
        </div>
      </motion.div>
    </motion.div>
  )
}

export function Ingredients({ drink, layer, reduced }: { drink: Drink; layer: Layer; reduced: boolean }) {
  const sx = useSpring(pointer.nx, { stiffness: 50, damping: 16 })
  const sy = useSpring(pointer.ny, { stiffness: 50, damping: 16 })
  const items = drink.ingredients.map((ing, i) => ({ ing, i })).filter(({ ing }) => ing.layer === layer)

  return (
    <div className={`ings ings-${layer}`} aria-hidden="true">
      <AnimatePresence>
        {items.map(({ ing, i }) => (
          <Item key={`${drink.id}-${i}`} ing={ing} i={i} sx={sx} sy={sy} reduced={reduced} />
        ))}
      </AnimatePresence>
    </div>
  )
}
