import { motion } from 'motion/react'

const TOP = 'M0 60 C 180 10, 360 10, 540 50 S 900 110, 1080 60 S 1300 0, 1440 40 V 120 H 0 Z'
const BOTTOM = 'M0 60 C 200 110, 420 100, 620 60 S 1000 0, 1200 50 S 1380 90, 1440 70 V 0 H 0 Z'

/** Ola del color nuevo que barre la pantalla de abajo hacia arriba (~900 ms). */
export function LiquidWave({ color, accent, onDone }: { color: string; accent: string; onDone: () => void }) {
  const h = typeof window !== 'undefined' ? window.innerHeight : 900
  return (
    <motion.div
      className="wave"
      aria-hidden="true"
      initial={{ y: h }}
      animate={{ y: -h * 1.4 }}
      transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
      onAnimationComplete={onDone}
    >
      <svg className="wave-edge wave-edge-accent" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d={TOP} fill={accent} />
      </svg>
      <svg className="wave-edge" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d={TOP} fill={color} />
      </svg>
      <div className="wave-body" style={{ background: color }} />
      <svg className="wave-edge" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d={BOTTOM} fill={color} />
      </svg>
    </motion.div>
  )
}
