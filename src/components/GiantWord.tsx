import { AnimatePresence, motion, type Variants } from 'motion/react'
import { useEffect, useState } from 'react'

export interface Band {
  top: number
  height: number
  width: number
}

interface Metrics {
  /** ancho, altura de mayúscula y alto de la caja de línea, por cada 100px de font-size */
  w: number
  cap: number
  capTop: number
  lh: number
}

const cache = new Map<string, Metrics>()
const FONT = '400 100px Anton'

function measure(word: string): Metrics {
  const hit = cache.get(word)
  if (hit) return hit
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.font = FONT
  const m = ctx.measureText(word)
  const asc = m.fontBoundingBoxAscent || 120
  const desc = m.fontBoundingBoxDescent || 30
  const cap = m.actualBoundingBoxAscent || 87
  // caja de línea que contiene el glifo completo (para recortar las letras sin cortarlas)
  const lh = Math.max(100, asc + desc) / 100
  const capTop = (lh * 100 - (asc + desc)) / 2 + asc - cap
  const res = { w: m.width, cap, capTop, lh }
  if (document.fonts.check(FONT)) cache.set(word, res)
  return res
}

const word: Variants = {
  enter: {},
  center: { transition: { staggerChildren: 0.03, delayChildren: 0.18 } },
  exit: { transition: { staggerChildren: 0.03 } },
}
const letter: Variants = {
  enter: { y: '105%' },
  center: { y: '0%', transition: { duration: 0.62, ease: [0.22, 1, 0.36, 1] } },
  exit: { y: '-105%', transition: { duration: 0.38, ease: [0.55, 0, 0.75, 0.3] } },
}
const fade: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
}

export function GiantWord({ text, band, reduced }: { text: string; band: Band | null; reduced: boolean }) {
  const [, setFontsReady] = useState(0)
  useEffect(() => {
    // Safari puede dar fonts.check() = true antes de que Anton cargue y cachear
    // métricas de la fuente de respaldo: al cargar de verdad, se vuelve a medir.
    document.fonts.load(FONT).then(() => {
      cache.clear()
      setFontsReady((n) => n + 1)
    })
  }, [])

  if (!band || band.height <= 0) return null
  const m = measure(text)
  const fs = Math.max(40, Math.min((band.width / m.w) * 100, (band.height / m.cap) * 100))
  const top = band.top + (band.height - (m.cap * fs) / 100) / 2 - (m.capTop * fs) / 100

  return (
    <div className="word" aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.div
          key={text}
          className="word-inner"
          style={{ top, fontSize: fs, lineHeight: m.lh }}
          data-glyph-top={Math.round(top + (m.capTop * fs) / 100)}
          data-glyph-bottom={Math.round(top + ((m.capTop + m.cap) * fs) / 100)}
          variants={reduced ? fade : word}
          initial="enter"
          animate="center"
          exit="exit"
        >
          {text.split('').map((ch, i) => (
            <span className="word-clip" key={i}>
              <motion.span className="word-letter" variants={reduced ? undefined : letter}>
                {ch}
              </motion.span>
            </span>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
