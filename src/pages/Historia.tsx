import { motion, useInView, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { LiquidButton } from '../components/LiquidButton'
import { PageHead } from '../components/PageHead'

const CHAPTERS = [
  {
    n: '01',
    kicker: 'El té',
    title: 'Matcha de verdad, batido a mano',
    img: 'te',
    alt: 'Manos batiendo matcha con un chasen de bambú en un cuenco de cerámica',
    text: [
      'Empezamos importando matcha ceremonial de Uji en latitas chiquitas y batiéndolo vaso por vaso. Lo seguimos haciendo igual: sin polvos premezclados, sin atajos. Agua a 75 °C, chasen en zigzag y la espuma justa.',
      'La primera vez que alguien vio el verde caer sobre la leche y dijo «¡mirá ese remolino!», supimos cómo nos íbamos a llamar.',
    ],
  },
  {
    n: '02',
    kicker: 'El café',
    title: 'Espresso con paciencia',
    img: 'cafe',
    alt: 'Espresso cayendo de un portafiltro a un vaso de vidrio con crema dorada',
    text: [
      'Al año sumamos café: un blend de Brasil y Colombia que nos tuestan unos amigos en barrio General Paz, y un cold brew que reposa 18 horas. El Spanish Latte se volvió el favorito de la casa casi sin querer.',
      'Y como somos de acá, tenía que aparecer el dulce de leche. Apareció.',
    ],
  },
  {
    n: '03',
    kicker: 'El barrio',
    title: 'Barras con puerta a la calle',
    img: 'barrio',
    alt: 'Interior luminoso de un café con piso calcáreo, plantas y una barra de madera clara',
    text: [
      'En 2021 abrimos en Güemes, en una casona con piso calcáreo y una puerta de madera que pesa una tonelada, a media cuadra del Paseo de las Artes. Después vinieron Nueva Córdoba y el Cerro. Cada barra tiene su ritmo, pero el mismo ritual.',
      'Nos gusta que nos conozcan por el nombre del vaso, no por el del local.',
    ],
  },
]

const TIMELINE = [
  { year: '2019', text: 'Un carrito, un chasen y una heladera prestada en la feria del Paseo de las Artes.' },
  { year: '2020', text: 'Llegan el espresso y el cold brew de 18 horas.' },
  { year: '2021', text: 'Primera barra propia: una casona en Güemes.' },
  { year: '2023', text: 'Abrimos en Nueva Córdoba, a pasos de la Ciudad Universitaria.' },
  { year: '2025', text: 'Cerro de las Rosas y la carta de ocho vasos.' },
]

const NUMBERS = [
  { n: '3', label: 'barras en la ciudad' },
  { n: '18 h', label: 'de cold brew en frío' },
  { n: '75 °C', label: 'el agua del matcha' },
  { n: '0', label: 'polvos premezclados' },
]

function Chapter({ c, i, reduced }: { c: (typeof CHAPTERS)[number]; i: number; reduced: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-8%', '8%'])
  // el observer va en la sección: una figura recortada al 100% nunca "intersecta"
  const inView = useInView(ref, { once: true, amount: 0.25 })
  const hidden = reduced ? { opacity: 0 } : { clipPath: 'inset(100% 0% 0% 0% round 28px)' }
  const shown = reduced ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0% round 28px)' }

  return (
    <section ref={ref} className={`chapter ${i % 2 ? 'chapter-rev' : ''}`} aria-labelledby={`cap-${c.n}`}>
      <motion.figure
        className="chapter-media"
        initial={hidden}
        animate={inView ? shown : hidden}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
      >
        <motion.img
          style={{ y, scale: 1.18 }}
          src={`/img/historia-${c.img}.webp`}
          srcSet={`/img/historia-${c.img}-sm.webp 700w, /img/historia-${c.img}.webp 1200w`}
          sizes="(max-width: 820px) 92vw, 44vw"
          width={1200}
          height={1500}
          alt={c.alt}
          loading="lazy"
          decoding="async"
        />
      </motion.figure>
      <motion.div
        className="chapter-text"
        initial={{ opacity: 0, y: 30, visibility: 'hidden' }}
        whileInView={{ opacity: 1, y: 0, visibility: 'visible' }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="chapter-n" aria-hidden="true">
          {c.n}
        </p>
        <p className="eyebrow">{c.kicker}</p>
        <h2 className="chapter-title" id={`cap-${c.n}`}>
          {c.title}
        </h2>
        {c.text.map((t, k) => (
          <p key={k} className="chapter-p">
            {t}
          </p>
        ))}
      </motion.div>
    </section>
  )
}

export default function Historia({ reduced }: { reduced: boolean }) {
  return (
    <div className="page historia">
      <PageHead
        eyebrow="Nuestra historia"
        lines={['TODO EMPEZÓ', 'CON UN', 'REMOLINO.']}
        lead={
          <p>
            Remolino nació en 2019 con una idea simple: bebidas frías hechas como se debe, que se vean tan bien como
            saben. Esta es la historia corta (la larga se cuenta en la barra).
          </p>
        }
      />

      {CHAPTERS.map((c, i) => (
        <Chapter key={c.n} c={c} i={i} reduced={reduced} />
      ))}

      <section className="timeline" aria-labelledby="timeline-title">
        <h2 id="timeline-title" className="section-title">
          Paso a paso
        </h2>
        <ol>
          {TIMELINE.map((t, i) => (
            <motion.li
              key={t.year}
              initial={{ opacity: 0, y: 24, visibility: 'hidden' }}
              whileInView={{ opacity: 1, y: 0, visibility: 'visible' }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="timeline-year">{t.year}</span>
              <span className="timeline-text">{t.text}</span>
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="numbers" aria-label="Remolino en números">
        {NUMBERS.map((x) => (
          <div key={x.label} className="number">
            <span className="number-n">{x.n}</span>
            <span className="number-label">{x.label}</span>
          </div>
        ))}
      </section>

      <section className="cta-band" aria-labelledby="cta-title">
        <h2 id="cta-title" className="cta-title">
          Vení a probarlo.
        </h2>
        <div className="page-actions">
          <LiquidButton href="/locales">Ver locales</LiquidButton>
          <LiquidButton href="/carta" variant="ghost">
            Ver la carta
          </LiquidButton>
        </div>
      </section>
    </div>
  )
}
