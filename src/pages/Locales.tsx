import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CityMap } from '../components/CityMap'
import { LiquidButton } from '../components/LiquidButton'
import { PageHead } from '../components/PageHead'
import { directionsUrl, LOCALES, openStatus } from '../data/locales'

export default function Locales({ reduced }: { reduced: boolean }) {
  const [active, setActive] = useState(LOCALES[0].id)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(t)
  }, [])

  return (
    <div className="page locales">
      <PageHead
        eyebrow="Locales"
        lines={['TRES BARRAS,', 'UN RITUAL']}
        lead={<p>Nueva Córdoba, Güemes y Cerro de las Rosas. Misma carta, mismo hielo, distinta vereda. Pasá cuando quieras.</p>}
      />

      <div className="locales-layout">
        <ul className="locales-list">
          {LOCALES.map((l, i) => {
            const st = openStatus(l, now)
            const on = l.id === active
            return (
              <motion.li
                key={l.id}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.35 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <article
                  className={`local-card ${on ? 'is-on' : ''}`}
                  aria-labelledby={`local-${l.id}`}
                  onMouseEnter={() => setActive(l.id)}
                >
                  <div className="local-top">
                    <span className="local-n" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className={`local-status ${st.open ? 'is-open' : ''}`}>{st.label}</span>
                  </div>
                  <h2 className="local-name" id={`local-${l.id}`}>
                    <button
                      type="button"
                      className="local-select"
                      aria-pressed={on}
                      onClick={() => setActive(l.id)}
                    >
                      {l.barrio}
                    </button>
                  </h2>
                  <p className="local-nick">{l.nickname}</p>
                  <p className="local-address">{l.address}, Córdoba</p>
                  <dl className="local-hours">
                    {l.hoursLabel.map((h) => (
                      <div key={h.days}>
                        <dt>{h.days}</dt>
                        <dd>{h.time}</dd>
                      </div>
                    ))}
                  </dl>
                  <ul className="chips" aria-label="Qué tiene">
                    {l.features.map((f) => (
                      <li key={f} className="chip">
                        {f}
                      </li>
                    ))}
                  </ul>
                  <LiquidButton
                    href={directionsUrl(l)}
                    external
                    variant={on ? 'solid' : 'ghost'}
                    ariaLabel={`Cómo llegar a Remolino ${l.barrio} (abre Google Maps)`}
                  >
                    Cómo llegar
                    <svg className="lbtn-arrow" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M6 14 14 6M7 6h7v7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </LiquidButton>
                </article>
              </motion.li>
            )
          })}
        </ul>

        <div className="locales-map">
          <CityMap locales={LOCALES} active={active} onSelect={setActive} />
        </div>
      </div>
    </div>
  )
}
