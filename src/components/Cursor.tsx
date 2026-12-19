import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { pointer } from '../lib/scene'

const CLICKABLE =
  'a[href], button:not(:disabled), [role="button"], label, select, input:not([type="hidden"]), textarea, summary'

/**
 * Cursor custom: círculo que crece sobre elementos clickeables. Solo con puntero fino.
 * Sigue al puntero sin resorte (el cursor del sistema está oculto, así que cualquier
 * retraso hace que el clic caiga en otro lugar del que se ve) y se centra con x/y de
 * motion, que conviven con el scale animado en el mismo transform.
 */
export function Cursor() {
  const [hover, setHover] = useState(false)
  const [visible, setVisible] = useState(false)
  const [down, setDown] = useState(false)

  useEffect(() => {
    document.documentElement.classList.add('has-cursor')
    let lx = -1
    let ly = -1
    const timers: number[] = []

    const test = (el: Element | null) => setHover(!!el?.closest?.(CLICKABLE))
    // vuelve a mirar qué hay debajo del puntero (scroll, cambio de página, contenido que aparece)
    const recheck = () => {
      if (lx < 0) return
      test(document.elementFromPoint(lx, ly))
    }
    const later = () => {
      timers.forEach(clearTimeout)
      timers.length = 0
      for (const ms of [60, 450, 1100]) timers.push(window.setTimeout(recheck, ms))
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return setVisible(false)
      lx = e.clientX
      ly = e.clientY
      setVisible(true)
      test(e.target as Element | null)
    }
    const out = (e: MouseEvent) => {
      if (!e.relatedTarget) setVisible(false)
    }
    const press = (e: PointerEvent) => e.pointerType === 'mouse' && setDown(true)
    const release = () => {
      setDown(false)
      later()
    }
    const hide = () => setVisible(false)

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', release)
    window.addEventListener('scroll', recheck, { passive: true, capture: true })
    window.addEventListener('popstate', later)
    window.addEventListener('keyup', later)
    window.addEventListener('blur', hide)
    document.addEventListener('mouseout', out)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      timers.forEach(clearTimeout)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('scroll', recheck, { capture: true })
      window.removeEventListener('popstate', later)
      window.removeEventListener('keyup', later)
      window.removeEventListener('blur', hide)
      document.removeEventListener('mouseout', out)
    }
  }, [])

  const size = hover ? 56 : 14
  return (
    <motion.div
      className={`cursor ${hover ? 'is-hover' : ''}`}
      style={{ x: pointer.x, y: pointer.y }}
      aria-hidden="true"
    >
      <motion.div
        className="cursor-dot"
        style={{ x: '-50%', y: '-50%' }}
        animate={{ width: size, height: size, opacity: visible ? 1 : 0, scale: down ? 0.82 : 1 }}
        transition={{
          type: 'spring',
          stiffness: 520,
          damping: 32,
          opacity: { duration: 0.15 },
        }}
      />
    </motion.div>
  )
}
