import { AnimatePresence, motion } from 'motion/react'
import { useState, type CSSProperties } from 'react'
import { PageHead } from '../components/PageHead'
import { cupSources, formatPrice, GROUP_LABEL, MENU, type Drink, type Group } from '../data/drinks'
import { EXTRAS, SIZE_EXTRA, SIZES } from '../data/options'
import { openCustomize } from '../lib/order-ui'
import { Link } from '../lib/router'

type Filter = 'todas' | Group
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  ...(Object.keys(GROUP_LABEL) as Group[]).map((g) => ({ id: g, label: GROUP_LABEL[g] })),
]

function MenuCard({ d, n }: { d: Drink; n: number }) {
  const s = cupSources(d)
  const style = {
    '--card-bg': d.colors.bg,
    '--card-accent': d.colors.accent,
    '--card-text': d.colors.text,
    '--card-on-accent': d.colors.onAccent,
  } as CSSProperties
  return (
    <div className="menu-card-wrap" style={style}>
      <Link href={`/carta/${d.id}`} className="menu-card">
        <span className="menu-card-n" aria-hidden="true">
          {String(n).padStart(2, '0')}
        </span>
        <span className="menu-card-word" aria-hidden="true">
          {d.word}
        </span>
        <img
          className="menu-card-cup"
          src={s.sm}
          srcSet={`${s.sm} 269w, ${s.md} 466w, ${s.src} 828w`}
          sizes="(max-width: 820px) 30vw, (max-width: 1100px) 19vw, 14vw"
          width={269}
          height={520}
          alt=""
          loading={n > 4 ? 'lazy' : 'eager'}
          decoding="async"
        />
        <span className="menu-card-body">
          <span className="menu-card-cat">{d.categoryLabel}</span>
          <span className="menu-card-name">{d.name}</span>
          <span className="menu-card-desc">{d.tagline}</span>
          <span className="menu-card-foot">
            <span className="menu-card-price">
              <span className="menu-card-desde">desde </span>
              <strong>{formatPrice(d.price)}</strong>
            </span>
          </span>
        </span>
      </Link>
      <button type="button" className="menu-card-order" onClick={() => openCustomize({ drinkId: d.id })} aria-label={`Pedir ${d.name}`}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 4.5v11M4.5 10h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        Pedir
      </button>
    </div>
  )
}

export default function Carta({ reduced }: { reduced: boolean }) {
  const [filter, setFilter] = useState<Filter>('todas')
  const items = MENU.filter((d) => filter === 'todas' || d.group === filter)

  return (
    <div className="page carta">
      <PageHead
        eyebrow="La carta"
        lines={['OCHO VASOS,', 'OCHO REMOLINOS']}
        lead={
          <p>
            Todo se sirve frío, en{' '}
            {SIZES.map((z, i) => (
              <span key={z.id}>
                {i > 0 && ' o '}
                <strong>
                  {z.label.toLowerCase()} ({z.ml})
                </strong>
              </span>
            ))}
            . Elegí uno y armalo a tu gusto.
          </p>
        }
      />

      <div className="filters" role="group" aria-label="Filtrar la carta">
        {FILTERS.map((f) => {
          const active = filter === f.id
          const count = f.id === 'todas' ? MENU.length : MENU.filter((d) => d.group === f.id).length
          return (
            <button
              key={f.id}
              type="button"
              className="toggle-btn filter-btn"
              aria-pressed={active}
              onClick={() => setFilter(f.id)}
            >
              {active && (
                <motion.span
                  layoutId="filter-pill"
                  className="toggle-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="toggle-label">
                {f.label} <span className="filter-count">{count}</span>
              </span>
            </button>
          )
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {`${items.length} bebidas`}
      </p>

      <motion.ul className="menu-grid" layout={!reduced}>
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((d) => (
            <motion.li
              key={d.id}
              layout={!reduced}
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            >
              <MenuCard d={d} n={MENU.indexOf(d) + 1} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <section className="menu-extras" aria-labelledby="extras-title">
        <h2 id="extras-title" className="section-title">
          Hacelo tuyo
        </h2>
        <ul className="extras-list">
          <li>
            <span>Tamaño Grande</span>
            <span className="extras-detail">
              {SIZES[1].ml} en vez de {SIZES[0].ml}
            </span>
            <strong>+{formatPrice(SIZE_EXTRA)}</strong>
          </li>
          {Object.values(EXTRAS).map((x) => (
            <li key={x.title}>
              <span>{x.title}</span>
              <span className="extras-detail">{x.blurb}</span>
              <strong>{x.price ? `+${formatPrice(x.price)}` : 'Sin cargo'}</strong>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
