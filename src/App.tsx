import { MotionConfig, useReducedMotion } from 'motion/react'
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CartDrawer } from './components/CartDrawer'
import { Cursor } from './components/Cursor'
import { CustomizeDrawer } from './components/CustomizeDrawer'
import { FlyingCup } from './components/FlyingCup'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Intro } from './components/Intro'
import { LiquidWave } from './components/LiquidWave'
import { DRINKS, findDrink, PAGE_PALETTES, type Palette } from './data/drinks'
import { useMediaQuery } from './hooks/useMediaQuery'
import { matchRoute, usePath, type Route } from './lib/router'
import { closeCart, closeCustomize, useOrderUi } from './lib/order-ui'
import { bindPointer, setSceneIdle } from './lib/scene'
import { applyMeta } from './lib/seo'
import Home from './pages/Home'

const loaders = {
  carta: () => import('./pages/Carta'),
  bebida: () => import('./pages/Bebida'),
  historia: () => import('./pages/Historia'),
  locales: () => import('./pages/Locales'),
  pedido: () => import('./pages/Pedido'),
}
const Carta = lazy(loaders.carta)
const Bebida = lazy(loaders.bebida)
const Historia = lazy(loaders.historia)
const Locales = lazy(loaders.locales)
const Pedido = lazy(loaders.pedido)
const NotFound = lazy(() => import('./pages/NotFound'))
// El shader de fondo no es necesario para el primer render: va en su propio chunk
const Background = lazy(() => import('./components/Background').then((m) => ({ default: m.Background })))

const INTRO_KEY = 'remolino:intro-visto'
/** momento de la ola en el que cubre la pantalla y se cambia la página */
const SWAP_MS = 420

function introAlreadySeen() {
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1'
  } catch {
    return true
  }
}

function paletteFor(route: Route, homeIndex: number): Palette {
  switch (route.name) {
    case 'home':
      return DRINKS[homeIndex].colors
    case 'bebida':
      return findDrink(route.id)?.colors ?? PAGE_PALETTES.carta
    case 'historia':
      return PAGE_PALETTES.historia
    case 'locales':
      return PAGE_PALETTES.locales
    case 'pedido':
      return PAGE_PALETTES.pedido
    default:
      return PAGE_PALETTES.carta
  }
}


export default function App() {
  const reduced = useReducedMotion() ?? false
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const path = usePath()

  const [shownPath, setShownPath] = useState(path)
  const [homeIndex, setHomeIndex] = useState(0)
  const [wave, setWave] = useState<{ key: number; color: string; accent: string } | null>(null)
  const [showIntro, setShowIntro] = useState(() => !introAlreadySeen())
  const firstPaint = useRef(true)
  const { fly } = useOrderUi()

  const target = useMemo(() => matchRoute(path), [path])
  const shown = useMemo(() => matchRoute(shownPath), [shownPath])
  // El fondo WebGL va hacia la paleta destino apenas empieza la ola; la UI cambia al swap.
  const bgPalette = paletteFor(target, homeIndex)
  const uiPalette = paletteFor(shown, homeIndex)

  const playWave = useCallback((color: string, accent: string) => {
    setWave({ key: performance.now(), color, accent })
  }, [])

  useEffect(() => {
    bindPointer()
  }, [])

  // Transición entre páginas: ola del color nuevo → swap cuando cubre la pantalla
  useEffect(() => {
    if (path === shownPath) return
    const route = matchRoute(path)
    if (route.name in loaders) loaders[route.name as keyof typeof loaders]()
    firstPaint.current = false
    const swap = () => {
      setShownPath(path)
      window.scrollTo(0, 0)
    }
    if (reduced) {
      swap()
      return
    }
    const pal = paletteFor(route, homeIndex)
    playWave(pal.bg, pal.accent)
    const t = window.setTimeout(swap, SWAP_MS)
    return () => window.clearTimeout(t)
    // homeIndex no dispara transición a propósito
  }, [path, reduced, playWave])

  // Al cambiar de página se cierran los paneles de pedido
  useEffect(() => {
    closeCart()
    closeCustomize()
  }, [path])

  // Variables CSS de la paleta visible
  useLayoutEffect(() => {
    const r = document.documentElement.style
    r.setProperty('--bg', uiPalette.bg)
    r.setProperty('--accent', uiPalette.accent)
    r.setProperty('--text', uiPalette.text)
    r.setProperty('--on-accent', uiPalette.onAccent)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', uiPalette.bg)
  }, [uiPalette])

  // Título, escena del shader y foco al cambiar de página
  useEffect(() => {
    applyMeta(shown, shownPath)
    document.documentElement.dataset.route = shown.name
    if (shown.name !== 'home' && shown.name !== 'bebida') setSceneIdle()
    if (!firstPaint.current) document.getElementById('contenido')?.focus({ preventScroll: true })
  }, [shown, shownPath])

  // Suspense alterna dos <main id="contenido"> (el provisorio y el real). Si el provisorio tenía el foco (p. ej. el skip
  // link apenas cargada la página), al reemplazarlo el foco caería a <body>: el real lo recupera al montarse.
  const placeholderFocused = useRef(false)
  const mainRef = useCallback((el: HTMLElement | null) => {
    if (!el || !placeholderFocused.current) return
    placeholderFocused.current = false
    const a = document.activeElement
    if (!a || a === document.body) el.focus({ preventScroll: true })
  }, [])

  const endIntro = useCallback(() => setShowIntro(false), [])
  useEffect(() => {
    if (!showIntro) return
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* modo privado */
    }
  }, [showIntro])

  let page
  switch (shown.name) {
    case 'home':
      page = (
        <Home
          index={homeIndex}
          onIndex={setHomeIndex}
          reduced={reduced}
          playWave={playWave}
          firstPaint={firstPaint.current}
        />
      )
      break
    case 'carta':
      page = <Carta reduced={reduced} />
      break
    case 'bebida':
      page = <Bebida key={shown.id} id={shown.id} reduced={reduced} />
      break
    case 'historia':
      page = <Historia reduced={reduced} />
      break
    case 'locales':
      page = <Locales reduced={reduced} />
      break
    case 'pedido':
      page = <Pedido />
      break
    default:
      page = <NotFound />
  }

  const isHome = shown.name === 'home'

  return (
    <MotionConfig reducedMotion="user">
      <a
        className="skip-link"
        href="#contenido"
        onClick={(e) => {
          // enfocamos a mano: Firefox no siempre mueve el foco al navegar al ancla (y así no ensuciamos la URL)
          const main = document.getElementById('contenido')
          if (!main) return
          e.preventDefault()
          main.focus({ preventScroll: true })
          main.scrollIntoView({ block: 'start' })
        }}
      >
        Saltar al contenido
      </a>
      {!reduced && (
        <Suspense fallback={null}>
          <Background colors={bgPalette} />
        </Suspense>
      )}
      {wave && <LiquidWave key={wave.key} color={wave.color} accent={wave.accent} onDone={() => setWave(null)} />}

      <div className="header-wrap">
        <Header path={shownPath} />
      </div>

      <div className={`app ${isHome ? 'app-home' : 'app-page'} ${reduced ? 'is-reduced' : ''}`}>
        {/* el footer entra junto con la página: si no, se dibuja bajo el placeholder y salta (CLS) */}
        <Suspense
          fallback={
            <main id="contenido" className="main" tabIndex={-1} onFocus={() => (placeholderFocused.current = true)}>
              <div className="page-loading" />
            </main>
          }
        >
          <main id="contenido" className="main" tabIndex={-1} ref={mainRef}>
            {page}
          </main>
          {!isHome && <Footer />}
        </Suspense>
      </div>

      <CartDrawer />
      <CustomizeDrawer reduced={reduced} />
      {fly && <FlyingCup key={fly.id} src={fly.src} from={fly.from} />}

      {!reduced && finePointer && <Cursor />}
      {showIntro && !reduced && <Intro onDone={endIntro} />}
    </MotionConfig>
  )
}
