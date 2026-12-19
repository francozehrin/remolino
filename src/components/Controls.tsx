import { AnimatePresence, motion } from 'motion/react'
import { forwardRef, type CSSProperties } from 'react'
import { CATEGORY_LABEL, cupSources, DRINKS, type Category, type Drink } from '../data/drinks'

const pad = (n: number) => String(n).padStart(2, '0')

interface Props {
  index: number
  drink: Drink
  dir: number
  reduced: boolean
  onPrev: () => void
  onNext: () => void
  onSelect: (i: number) => void
  onCategory: (c: Category) => void
}

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Controls = forwardRef<HTMLDivElement, Props>(function Controls(
  { index, drink, dir, reduced, onPrev, onNext, onSelect, onCategory },
  ref,
) {
  const total = DRINKS.length
  return (
    <div className="controls" ref={ref}>
      <div className="controls-main">
        <div className="toggle" role="group" aria-label="Tipo de bebida">
          {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => {
            const active = drink.category === c
            return (
              <button key={c} type="button" aria-pressed={active} className="toggle-btn" onClick={() => onCategory(c)}>
                {active && (
                  <motion.span
                    layoutId="toggle-pill"
                    className="toggle-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="toggle-label">{CATEGORY_LABEL[c]}</span>
              </button>
            )
          })}
        </div>

        <div className="counter" aria-hidden="true">
          <span className="counter-current">
            <AnimatePresence initial={false} custom={dir}>
              <motion.span
                key={index}
                className="counter-digit"
                custom={dir}
                initial={reduced ? { opacity: 0 } : { y: `${dir * 100}%`, opacity: 0 }}
                animate={{ y: '0%', opacity: 1, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.15 } }}
                exit={reduced ? { opacity: 0 } : { y: `${-dir * 100}%`, opacity: 0, transition: { duration: 0.35 } }}
              >
                {pad(index + 1)}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="counter-total">/ {pad(total)}</span>
        </div>

        <div className="progress" aria-hidden="true">
          <motion.div
            className="progress-fill"
            initial={false}
            animate={{ scaleX: (index + 1) / total }}
            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
          />
        </div>

        <div className="arrows">
          <button type="button" className="arrow-btn" onClick={onPrev} aria-label="Bebida anterior">
            <Arrow flip />
          </button>
          <button type="button" className="arrow-btn" onClick={onNext} aria-label="Bebida siguiente">
            <Arrow />
          </button>
        </div>
      </div>

      <ul className="thumbs" aria-label="Elegí una bebida">
        {DRINKS.map((d, i) => (
          <li key={d.id}>
            <button
              type="button"
              className="thumb"
              aria-label={`${d.name} (${i + 1} de ${total})`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => onSelect(i)}
              style={{ '--thumb-bg': d.colors.bg } as CSSProperties}
            >
              <img src={cupSources(d).thumb} alt="" width={114} height={220} decoding="async" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
})
