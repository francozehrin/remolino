import { AnimatePresence, motion, useDragControls, useIsPresent, useReducedMotion } from 'motion/react'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery'

export const SHEET_QUERY = '(max-width: 820px)'
const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

/**
 * Pila de paneles abiertos: bloquea el scroll y la navegación del home mientras haya alguno,
 * y Escape/Tab se resuelven a nivel documento para el de más arriba (así funcionan aunque el
 * foco se haya ido al body).
 */
const stack: { el: HTMLElement; close: () => void }[] = []

// Safari no enfoca un botón al hacerle clic: recordamos el último control tocado para poder
// devolverle el foco al cerrar el panel aunque document.activeElement sea <body>.
let lastPressed: HTMLElement | null = null
if (typeof document !== 'undefined')
  document.addEventListener(
    'pointerdown',
    (e) => {
      lastPressed = (e.target as Element | null)?.closest?.<HTMLElement>('button, a[href], [role="button"]') ?? null
    },
    true,
  )

function onDocKey(e: KeyboardEvent) {
  const top = stack[stack.length - 1]
  if (!top) return
  if (e.key === 'Escape') {
    e.preventDefault()
    top.close()
    return
  }
  if (e.key !== 'Tab') return
  const list = [...top.el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null)
  if (!list.length) return
  const first = list[0]
  const last = list[list.length - 1]
  const a = document.activeElement
  if (!a || !top.el.contains(a)) {
    e.preventDefault()
    ;(e.shiftKey ? last : first).focus()
  } else if (e.shiftKey && (a === first || a === top.el)) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && a === last) {
    e.preventDefault()
    first.focus()
  }
}

function pushPanel(el: HTMLElement, close: () => void) {
  const entry = { el, close }
  stack.push(entry)
  const html = document.documentElement
  if (stack.length === 1) {
    const gap = window.innerWidth - html.clientWidth
    html.dataset.modal = 'true'
    html.style.overflow = 'hidden'
    if (gap > 0) html.style.paddingRight = `${gap}px`
    document.addEventListener('keydown', onDocKey)
  }
  return () => {
    stack.splice(stack.indexOf(entry), 1)
    if (stack.length === 0) {
      delete html.dataset.modal
      html.style.overflow = ''
      html.style.paddingRight = ''
      document.removeEventListener('keydown', onDocKey)
    }
  }
}

function Panel({
  onClose,
  labelledBy,
  className,
  style,
  children,
}: {
  onClose: () => void
  labelledBy: string
  className: string
  style?: CSSProperties
  children: ReactNode
}) {
  const sheet = useMediaQuery(SHEET_QUERY)
  const reduced = useReducedMotion() ?? false
  const ref = useRef<HTMLDivElement>(null)
  const drag = useDragControls()

  const present = useIsPresent()
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const a = document.activeElement as HTMLElement | null
    opener.current = a && a !== document.body ? a : lastPressed
    const el = ref.current
    const first = el?.querySelector<HTMLElement>('[data-autofocus]') ?? el
    first?.focus({ preventScroll: true })
  }, [])

  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  // Apenas empieza a cerrarse: liberamos la página y devolvemos el foco a quien abrió el panel
  // (sin esperar la animación de salida, así Escape/Tab ya funcionan en lo que quedó abajo).
  useEffect(() => {
    if (!present || !ref.current) return
    const el = ref.current
    const pop = pushPanel(el, () => closeRef.current())
    return () => {
      pop()
      const a = document.activeElement
      const o = opener.current
      if (o?.isConnected && (!a || a === document.body || el.contains(a))) o.focus({ preventScroll: true })
    }
  }, [present])

  const off = sheet ? { y: '100%' } : { x: '100%' }
  return (
    <>
      <motion.div
        className="drawer-backdrop"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0.15 : 0.3 }}
        style={{ pointerEvents: present ? undefined : 'none' }}
        onClick={onClose}
      />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`drawer ${sheet ? 'is-sheet' : 'is-side'} ${className}`}
        style={{ ...style, pointerEvents: present ? undefined : 'none' }}
        initial={reduced ? { opacity: 0 } : off}
        animate={reduced ? { opacity: 1 } : { x: 0, y: 0 }}
        exit={reduced ? { opacity: 0 } : off}
        transition={reduced ? { duration: 0.15 } : { type: 'spring', stiffness: 340, damping: 36, mass: 0.9 }}
        drag={sheet && !reduced ? 'y' : false}
        dragListener={false}
        dragControls={drag}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 600) onClose()
        }}
      >
        {sheet && (
          <div className="drawer-grab" onPointerDown={(e) => drag.start(e)} aria-hidden="true">
            <span />
          </div>
        )}
        {children}
      </motion.div>
    </>
  )
}

/** Panel lateral (desktop) o bottom sheet (mobile) con foco atrapado y Escape para cerrar. */
export function Drawer({
  open,
  ...props
}: {
  open: boolean
  onClose: () => void
  labelledBy: string
  className: string
  style?: CSSProperties
  children: ReactNode
}) {
  return <AnimatePresence>{open && <Panel {...props} />}</AnimatePresence>
}

export function CloseButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" className="drawer-close" onClick={onClick} aria-label={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    </button>
  )
}
