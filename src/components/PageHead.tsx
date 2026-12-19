import { motion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'

const line: Variants = {
  hidden: {},
  show: (i: number) => ({ transition: { staggerChildren: 0.03, delayChildren: 0.15 + i * 0.12 } }),
}
const letter: Variants = {
  hidden: { y: '108%' },
  show: { y: '0%', transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}
const fade: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.45 } },
}

/** Encabezado de página: eyebrow + título gigante (letra por letra) + bajada. */
export function PageHead({
  eyebrow,
  lines,
  lead,
  children,
  size = 'xl',
}: {
  eyebrow: string
  lines: string[]
  lead?: ReactNode
  children?: ReactNode
  size?: 'xl' | 'lg'
}) {
  return (
    <header className={`page-head page-head-${size}`}>
      <p className="eyebrow">
        <span className="info-dot" aria-hidden="true" />
        {eyebrow}
      </p>
      <h1 className="page-title" aria-label={lines.join(' ')}>
        {lines.map((l, i) => (
          <motion.span
            key={i}
            className="page-title-line"
            aria-hidden="true"
            variants={line}
            custom={i}
            initial="hidden"
            animate="show"
          >
            {l.split('').map((ch, j) => (
              <span className="word-clip" key={j}>
                <motion.span className="word-letter" variants={letter}>
                  {ch === ' ' ? ' ' : ch}
                </motion.span>
              </span>
            ))}
          </motion.span>
        ))}
      </h1>
      {lead && (
        <motion.div className="page-lead" variants={fade} initial="hidden" animate="show">
          {lead}
        </motion.div>
      )}
      {children}
    </header>
  )
}
