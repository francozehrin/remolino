import { motion } from 'motion/react'
import { endFly } from '../lib/order-ui'

/** El vaso sale del panel y cae en arco dentro del ícono del carrito. */
export function FlyingCup({ src, from }: { src: string; from: { x: number; y: number; w: number; h: number } }) {
  const t = document.querySelector('[data-cart-target]')?.getBoundingClientRect()
  const cx = from.x + from.w / 2
  const cy = from.y + from.h / 2
  const dx = t ? t.left + t.width / 2 - cx : 0
  const dy = t ? t.top + t.height / 2 - cy : -cy
  const end = t ? Math.min(0.2, (t.height * 1.1) / from.h) : 0.1
  return (
    <motion.img
      className="fly-cup"
      src={src}
      alt=""
      aria-hidden="true"
      style={{ left: from.x, top: from.y, width: from.w, height: from.h }}
      initial={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }}
      animate={{
        x: [0, dx * 0.35, dx],
        y: [0, Math.min(dy, 0) - 90, dy],
        scale: [1, 0.62, end],
        rotate: [0, -14, -28],
        opacity: [1, 1, 0.85],
      }}
      transition={{ duration: 0.85, times: [0, 0.4, 1], ease: [0.45, 0, 0.25, 1] }}
      onAnimationComplete={endFly}
    />
  )
}
