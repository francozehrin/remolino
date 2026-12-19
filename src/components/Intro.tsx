import { useAnimate } from 'motion/react'
import { useEffect, useRef } from 'react'
import { LOGO_LETTERS, LOGO_SPIRAL, LOGO_STROKE, LOGO_VIEWBOX } from './logoPaths'

const MATCHA_BG = '#C9D8A6'
const MATCHA_ACCENT = '#3F6B2A'
const MATCHA_TEXT = '#1E2A14'
const WAVE = 'M0 60 C 180 10, 360 10, 540 50 S 900 110, 1080 60 S 1300 0, 1440 40 V 120 H 0 Z'

/**
 * Intro (una vez por sesión): pantalla crema, la espiral del logo se dibuja,
 * aparecen las letras, todo se llena de matcha y se revela el home.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const [scope, animate] = useAnimate()
  const spiralRef = useRef<SVGPathElement>(null)
  const done = useRef(false)

  useEffect(() => {
    const finish = () => {
      if (done.current) return
      done.current = true
      onDone()
    }
    const path = spiralRef.current!
    const len = path.getTotalLength()
    path.style.strokeDasharray = `${len}`
    path.style.strokeDashoffset = `${len}`

    let cancelled = false
    const run = async () => {
      await animate(path, { strokeDashoffset: [len, 0] }, { duration: 1.05, ease: [0.65, 0, 0.35, 1], delay: 0.2 })
      if (cancelled) return
      await animate('.intro-letters', { opacity: [0, 1], x: [-14, 0] }, { duration: 0.45, ease: [0.22, 1, 0.36, 1] })
      if (cancelled) return
      const h = window.innerHeight
      await animate('.intro-fill', { y: [h * 1.15, 0] }, { duration: 0.85, ease: [0.65, 0, 0.35, 1], delay: 0.15 })
      if (cancelled) return
      await animate(scope.current, { opacity: 0 }, { duration: 0.45, ease: 'easeOut' })
      finish()
    }
    run()

    const skip = () => {
      cancelled = true
      animate(scope.current, { opacity: 0 }, { duration: 0.25 }).then(finish)
    }
    window.addEventListener('keydown', skip, { once: true })
    window.addEventListener('pointerdown', skip, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [animate, onDone, scope])

  return (
    <div className="intro" ref={scope} aria-hidden="true">
      <svg className="intro-logo" viewBox={LOGO_VIEWBOX}>
        <path className="intro-letters" d={LOGO_LETTERS} fill={MATCHA_TEXT} style={{ opacity: 0 }} />
        <path
          ref={spiralRef}
          d={LOGO_SPIRAL}
          fill="none"
          stroke={MATCHA_ACCENT}
          strokeWidth={LOGO_STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="intro-fill" style={{ transform: 'translateY(120vh)' }}>
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d={WAVE} fill={MATCHA_BG} />
        </svg>
        <div style={{ background: MATCHA_BG }} />
      </div>
      <p className="intro-tagline">Cada vaso, un remolino.</p>
    </div>
  )
}
