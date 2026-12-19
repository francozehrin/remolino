import { useEffect, useRef, type RefObject } from 'react'

interface Options {
  onNext: () => void
  onPrev: () => void
  wheel: boolean
  swipeRef: RefObject<HTMLElement | null>
}

/** Teclado ←/→, rueda (con debounce e inercia de trackpad) y swipe táctil. */
export function useNavigation({ onNext, onPrev, wheel, swipeRef }: Options) {
  const cb = useRef({ onNext, onPrev })
  useEffect(() => {
    cb.current = { onNext, onPrev }
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return
      if (document.documentElement.dataset.modal) return
      const t = e.target as HTMLElement | null
      if (t?.closest('input, textarea, select, [contenteditable="true"]')) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        cb.current.onNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        cb.current.onPrev()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!wheel) return
    let acc = 0
    let lockUntil = 0
    let idle = 0
    const onWheel = (e: WheelEvent) => {
      if (document.documentElement.dataset.modal) return
      // hora real del evento (no la de procesarlo): si el hilo se traba durante la transición, la inercia
      // encolada no aparece con huecos falsos que la harían pasar por un gesto nuevo
      const now = e.timeStamp
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (now < lockUntil) {
        // mientras siga llegando inercia del trackpad, extendemos el bloqueo
        lockUntil = Math.max(lockUntil, now + 180)
        return
      }
      acc += d
      window.clearTimeout(idle)
      idle = window.setTimeout(() => (acc = 0), 200)
      if (Math.abs(acc) > 40) {
        if (acc > 0) cb.current.onNext()
        else cb.current.onPrev()
        acc = 0
        lockUntil = now + 1000
      }
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.clearTimeout(idle)
    }
  }, [wheel])

  useEffect(() => {
    const el = swipeRef.current
    if (!el) return
    let sx = 0
    let sy = 0
    let st = 0
    const start = (e: TouchEvent) => {
      sx = e.touches[0].clientX
      sy = e.touches[0].clientY
      st = performance.now()
    }
    const end = (e: TouchEvent) => {
      const t = e.changedTouches[0]
      const dx = t.clientX - sx
      const dy = t.clientY - sy
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3 && performance.now() - st < 800) {
        if (dx < 0) cb.current.onNext()
        else cb.current.onPrev()
      }
    }
    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchend', end, { passive: true })
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchend', end)
    }
  }, [swipeRef])
}
