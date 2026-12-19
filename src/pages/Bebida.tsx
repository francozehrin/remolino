import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Cup } from '../components/Cup'
import { GiantWord, type Band } from '../components/GiantWord'
import { Ingredients } from '../components/Ingredients'
import { LiquidButton } from '../components/LiquidButton'
import { cupSources, findDrink, formatPrice, GROUP_LABEL, MENU } from '../data/drinks'
import { EXTRAS, SIZE_EXTRA } from '../data/options'
import { openCustomize } from '../lib/order-ui'
import { Link } from '../lib/router'
import { setSceneFromCupRect } from '../lib/scene'

export default function Bebida({ id, reduced }: { id: string; reduced: boolean }) {
  const d = findDrink(id)
  const uid = useId()
  const [band, setBand] = useState<Band | null>(null)
  const visualRef = useRef<HTMLDivElement>(null)
  const cupRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = visualRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      setBand({ top: r.height * 0.1, height: r.height * 0.3, width: r.width - 16 })
      if (cupRef.current) setSceneFromCupRect(cupRef.current.getBoundingClientRect())
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const onScroll = () => cupRef.current && setSceneFromCupRect(cupRef.current.getBoundingClientRect())
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
    }
  }, [])

  if (!d) return null // el router ya manda los ids desconocidos al 404

  const i = MENU.indexOf(d)
  const prev = MENU[(i - 1 + MENU.length) % MENU.length]
  const next = MENU[(i + 1) % MENU.length]

  return (
    <article className="page drink-page" aria-labelledby={`${uid}-name`}>
      <div className="drink-main">
        <div className="drink-visual" ref={visualRef}>
          <Ingredients drink={d} layer="far" reduced={reduced} />
          <GiantWord text={d.word} band={band} reduced={reduced} />
          <Ingredients drink={d} layer="mid" reduced={reduced} />
          <Cup ref={cupRef} drink={d} dir={1} reduced={reduced} first={false} />
          <Ingredients drink={d} layer="near" reduced={reduced} />
        </div>

        <div className="drink-info">
          <nav aria-label="Ruta" className="crumbs">
            <ol>
              <li>
                <Link href="/carta">Carta</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>{GROUP_LABEL[d.group]}</li>
            </ol>
          </nav>

          <p className="info-cat">
            <span className="info-dot" aria-hidden="true" />
            {d.categoryLabel}
          </p>
          <h1 className="drink-name" id={`${uid}-name`}>
            {d.name}
          </h1>
          <p className="info-tagline">{d.tagline}</p>
          <p className="drink-story">{d.story}</p>

          <dl className="drink-facts">
            <div>
              <dt>Lleva</dt>
              <dd>{d.chips.join(' · ')}</dd>
            </div>
            <div>
              <dt>Notas</dt>
              <dd>{d.notes.join(' · ')}</dd>
            </div>
          </dl>

          <div className="drink-buy">
            <p className="drink-price">
              <span className="drink-price-from">Mediano desde</span>
              {formatPrice(d.price)}
            </p>
            <LiquidButton onClick={() => openCustomize({ drinkId: d.id })} ariaLabel={`Pedir ${d.name}`}>
              Pedir
              <svg className="lbtn-arrow" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </LiquidButton>
          </div>
          <p className="drink-extras">
            Grande +{formatPrice(SIZE_EXTRA)}
            {d.baseMilk && ` · ${EXTRAS.milk.title.toLowerCase()} +${formatPrice(EXTRAS.milk.price)}`} · shot extra +
            {formatPrice(EXTRAS.shot.price)} · endulzá y elegí el hielo sin cargo.
          </p>
        </div>
      </div>

      <nav className="drink-pager" aria-label="Otras bebidas">
        {[
          { d: prev, label: 'Anterior' },
          { d: next, label: 'Siguiente' },
        ].map(({ d: o, label }) => (
          <Link key={label} href={`/carta/${o.id}`} className={`pager-link pager-${label.toLowerCase()}`}>
            <img src={cupSources(o).thumb} alt="" width={57} height={110} loading="lazy" />
            <span>
              <span className="pager-label">{label}</span>
              <span className="pager-name">{o.name}</span>
            </span>
          </Link>
        ))}
      </nav>
    </article>
  )
}
