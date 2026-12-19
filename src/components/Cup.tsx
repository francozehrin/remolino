import { AnimatePresence, motion, useSpring, useTransform, type Variants } from 'motion/react'
import { forwardRef } from 'react'
import { cupSources, type Drink } from '../data/drinks'
import { pointer } from '../lib/scene'

const variants: Variants = {
  enter: (dir: number) => ({ y: '45%', opacity: 0, rotate: 5 * dir, scale: 0.92 }),
  center: {
    y: '0%',
    opacity: 1,
    rotate: 0,
    scale: 1,
    transition: {
      y: { type: 'spring', stiffness: 150, damping: 15, mass: 0.9, delay: 0.3 },
      scale: { type: 'spring', stiffness: 150, damping: 15, delay: 0.3 },
      rotate: { type: 'spring', stiffness: 120, damping: 14, delay: 0.3 },
      opacity: { duration: 0.25, delay: 0.3 },
    },
  },
  exit: (dir: number) => ({
    y: '-75%',
    opacity: 0,
    rotate: -9 * dir,
    transition: { duration: 0.5, ease: [0.55, 0, 0.75, 0.3] },
  }),
}

const fade: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.35 } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
}

const MAX_TILT = 6

interface Props {
  drink: Drink
  dir: number
  reduced: boolean
  first: boolean
}

export const Cup = forwardRef<HTMLDivElement, Props>(function Cup({ drink, dir, reduced, first }, ref) {
  const sx = useSpring(pointer.nx, { stiffness: 60, damping: 18 })
  const sy = useSpring(pointer.ny, { stiffness: 60, damping: 18 })
  const rotateY = useTransform(sx, (v) => (reduced ? 0 : v * MAX_TILT))
  const rotateX = useTransform(sy, (v) => (reduced ? 0 : -v * MAX_TILT))
  const s = cupSources(drink)

  return (
    <div className="cup-anchor" ref={ref}>
      <div className="cup-shadow" aria-hidden="true" />
      <motion.div className="cup-tilt" style={{ rotateX, rotateY }}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.img
            key={drink.id}
            className="cup-img"
            src={s.src}
            srcSet={s.srcSet}
            sizes="(max-width: 820px) 31vh, 44vh"
            width={828}
            height={1600}
            alt={`Vaso de ${drink.name}`}
            draggable={false}
            decoding={first ? 'sync' : 'async'}
            fetchPriority={first ? 'high' : 'auto'}
            custom={dir}
            variants={reduced ? fade : variants}
            initial="enter"
            animate="center"
            exit="exit"
          />
        </AnimatePresence>
      </motion.div>
    </div>
  )
})
