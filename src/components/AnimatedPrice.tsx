import { AnimatePresence, motion } from 'motion/react'
import { useRef } from 'react'
import { formatPrice } from '../data/drinks'

/** Precio que rueda hacia arriba cuando sube y hacia abajo cuando baja. */
export function AnimatedPrice({ value, className = '' }: { value: number; className?: string }) {
  const prev = useRef(value)
  const dir = value >= prev.current ? 1 : -1
  prev.current = value
  return (
    <span className={`aprice ${className}`}>
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.span
          key={value}
          className="aprice-n"
          custom={dir}
          variants={{
            in: (d: number) => ({ y: `${70 * d}%`, opacity: 0 }),
            on: { y: '0%', opacity: 1 },
            out: (d: number) => ({ y: `${-70 * d}%`, opacity: 0 }),
          }}
          initial="in"
          animate="on"
          exit="out"
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {formatPrice(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
