import { AnimatePresence, motion, type Variants } from 'motion/react'
import { forwardRef } from 'react'
import type { Drink } from '../data/drinks'
import { openCustomize } from '../lib/order-ui'
import { LiquidButton } from './LiquidButton'

const group: Variants = {
  enter: {},
  center: { transition: { staggerChildren: 0.05, delayChildren: 0.28 } },
  exit: { transition: { staggerChildren: 0.02, staggerDirection: -1 } },
}
const item: Variants = {
  enter: { opacity: 0, y: 16 },
  center: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
}
const itemReduced: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
}

export const InfoPanel = forwardRef<HTMLElement, { drink: Drink; reduced: boolean }>(function InfoPanel(
  { drink, reduced },
  ref,
) {
  const v = reduced ? itemReduced : item
  return (
    <section className="info" id="bebida" aria-labelledby="drink-name" tabIndex={-1} ref={ref}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={drink.id} variants={group} initial="enter" animate="center" exit="exit">
          <motion.p className="info-cat" variants={v}>
            <span className="info-dot" aria-hidden="true" />
            {drink.categoryLabel}
          </motion.p>
          <motion.h1 className="info-name" id="drink-name" variants={v}>
            {drink.name}
          </motion.h1>
          <motion.p className="info-tagline" variants={v}>
            {drink.tagline}
          </motion.p>
          <motion.p className="info-desc" variants={v}>
            {drink.description}
          </motion.p>
          <motion.ul className="chips" variants={v} aria-label="Ingredientes">
            {drink.chips.map((c) => (
              <li key={c} className="chip">
                {c}
              </li>
            ))}
          </motion.ul>
          <motion.div variants={v}>
            <LiquidButton
              variant="solid"
              ariaLabel={`Ver bebida: ${drink.name}`}
              onClick={() => openCustomize({ drinkId: drink.id })}
            >
              Ver bebida
              <svg className="lbtn-arrow" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </LiquidButton>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
})
