import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Controls } from '../components/Controls'
import { Cup } from '../components/Cup'
import { GiantWord, type Band } from '../components/GiantWord'
import { InfoPanel } from '../components/InfoPanel'
import { Ingredients } from '../components/Ingredients'
import { cupSources, DRINKS, type Category } from '../data/drinks'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useNavigation } from '../hooks/useNavigation'
import { setSceneFromCupRect } from '../lib/scene'

const LOCK_MS = 750
const MOBILE = '(max-width: 820px)'

function preload(i: number) {
  const d = DRINKS[(i + DRINKS.length) % DRINKS.length]
  const s = cupSources(d)
  const img = new Image()
  img.sizes = window.matchMedia(MOBILE).matches ? '31vh' : '44vh'
  img.srcset = s.srcSet
  img.src = s.src
}

interface Props {
  index: number
  onIndex: (i: number) => void
  reduced: boolean
  playWave: (color: string, accent: string) => void
  firstPaint: boolean
}

export default function Home({ index, onIndex, reduced, playWave, firstPaint }: Props) {
  const isMobile = useMediaQuery(MOBILE)
  const [dir, setDir] = useState(1)
  const [band, setBand] = useState<Band | null>(null)
  const [hasNavigated, setHasNavigated] = useState(false)

  const indexRef = useRef(index)
  const lockRef = useRef(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const infoRef = useRef<HTMLElement>(null)
  const controlsRef = useRef<HTMLDivElement>(null)
  const cupRef = useRef<HTMLDivElement>(null)

  const drink = DRINKS[index]

  const go = useCallback(
    (target: number, d: number) => {
      const now = performance.now()
      const next = (target + DRINKS.length) % DRINKS.length
      if (next === indexRef.current || now < lockRef.current) return
      lockRef.current = now + LOCK_MS
      indexRef.current = next
      setDir(d)
      onIndex(next)
      setHasNavigated(true)
      if (!reduced) playWave(DRINKS[next].colors.bg, DRINKS[next].colors.accent)
    },
    [onIndex, playWave, reduced],
  )
  const onNext = useCallback(() => go(indexRef.current + 1, 1), [go])
  const onPrev = useCallback(() => go(indexRef.current - 1, -1), [go])
  const onSelect = useCallback((i: number) => go(i, i > indexRef.current ? 1 : -1), [go])
  const onCategory = useCallback(
    (c: Category) => {
      if (DRINKS[indexRef.current].category === c) return
      const i = DRINKS.findIndex((d) => d.category === c)
      go(i, i > indexRef.current ? 1 : -1)
    },
    [go],
  )

  useNavigation({ onNext, onPrev, wheel: !isMobile, swipeRef: stageRef })

  useEffect(() => {
    const id = window.setTimeout(() => {
      preload(index + 1)
      preload(index - 1)
    }, 600)
    return () => window.clearTimeout(id)
  }, [index])

  // Banda libre para la palabra gigante + posición del vaso para el shader
  useLayoutEffect(() => {
    const measure = () => {
      const stage = stageRef.current
      if (!stage) return
      const s = stage.getBoundingClientRect()
      if (window.matchMedia(MOBILE).matches) {
        setBand({ top: s.height * 0.03, height: s.height * 0.3, width: s.width - 24 })
      } else {
        const header = document.querySelector('.header')!.getBoundingClientRect()
        const i = infoRef.current!.getBoundingClientRect()
        const c = controlsRef.current!.getBoundingClientRect()
        const top = header.bottom - s.top + 4
        const bottom = Math.min(i.top, c.top) - s.top - 20
        setBand({ top, height: bottom - top, width: s.width - Math.max(32, s.width * 0.03) })
      }
      if (cupRef.current) setSceneFromCupRect(cupRef.current.getBoundingClientRect())
    }
    measure()
    const ro = new ResizeObserver(measure)
    for (const el of [stageRef.current, infoRef.current, controlsRef.current]) if (el) ro.observe(el)
    window.addEventListener('resize', measure)
    const onScroll = () => cupRef.current && setSceneFromCupRect(cupRef.current.getBoundingClientRect())
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
    }
  }, [isMobile])

  return (
    <div className="home">
      <div className="stage" ref={stageRef}>
        <Ingredients drink={drink} layer="far" reduced={reduced} />
        <GiantWord text={drink.word} band={band} reduced={reduced} />
        <Ingredients drink={drink} layer="mid" reduced={reduced} />
        <Cup ref={cupRef} drink={drink} dir={dir} reduced={reduced} first={firstPaint && !hasNavigated} />
        <Ingredients drink={drink} layer="near" reduced={reduced} />
      </div>
      <InfoPanel ref={infoRef} drink={drink} reduced={reduced} />
      <Controls
        ref={controlsRef}
        index={index}
        drink={drink}
        dir={dir}
        reduced={reduced}
        onPrev={onPrev}
        onNext={onNext}
        onSelect={onSelect}
        onCategory={onCategory}
      />
      <p className="sr-only" aria-live="polite">
        {hasNavigated ? `${drink.name}, bebida ${index + 1} de ${DRINKS.length}` : ''}
      </p>
    </div>
  )
}
