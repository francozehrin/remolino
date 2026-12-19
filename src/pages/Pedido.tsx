import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { AnimatedPrice } from '../components/AnimatedPrice'
import { drinkVars } from '../components/CustomizeDrawer'
import { LiquidButton } from '../components/LiquidButton'
import { PageHead } from '../components/PageHead'
import { ORDER_CONFIG } from '../config'
import { cupSources, findDrink, formatPrice } from '../data/drinks'
import { LOCALES, openStatus } from '../data/locales'
import { describeConfig } from '../data/options'
import { cartCount, clearCart, lineTotal, useCart, type CartItem } from '../lib/cart'
import {
  buildMessage,
  EMPTY_FORM,
  newOrderNumber,
  payLabel,
  PAYMENTS,
  timeSlots,
  totals,
  validate,
  whatsappUrl,
  whenLabel,
  whereLabel,
  type CheckoutForm,
  type Errors,
  type Field,
} from '../lib/order'
import { openCart } from '../lib/order-ui'

const FORM_KEY = 'remolino:checkout'
const STEP_FIELDS: Record<number, Field[]> = {
  1: [],
  2: ['name', 'phone', 'address', 'time'],
  3: [],
}

function loadForm(): CheckoutForm {
  try {
    const raw = JSON.parse(sessionStorage.getItem(FORM_KEY) ?? 'null')
    if (raw && typeof raw === 'object') return { ...EMPTY_FORM, ...raw, time: '' }
  } catch {
    /* sin storage */
  }
  return EMPTY_FORM
}

/* ───────── piezas ───────── */

function Step({
  n,
  title,
  current,
  done,
  summary,
  onEdit,
  children,
}: {
  n: number
  title: string
  current: boolean
  done: boolean
  summary?: ReactNode
  onEdit: () => void
  children: ReactNode
}) {
  return (
    <section className={`step ${current ? 'is-current' : ''} ${done ? 'is-done' : ''}`} aria-labelledby={`paso-${n}`}>
      <header className="step-head">
        <span className="step-n" aria-hidden="true">
          {done && !current ? (
            <svg viewBox="0 0 20 20">
              <path
                d="M4.5 10.5l3.5 3.5 7.5-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            n
          )}
        </span>
        <h2 className="step-title" id={`paso-${n}`} tabIndex={-1}>
          <span className="sr-only">Paso {n}: </span>
          {title}
        </h2>
        {done && !current && (
          <button
            type="button"
            className="text-btn step-edit"
            onClick={onEdit}
            aria-label={`Cambiar ${title.toLowerCase()}`}
          >
            Cambiar
          </button>
        )}
      </header>
      {done && !current && summary && <div className="step-summary">{summary}</div>}
      <AnimatePresence initial={false}>
        {current && (
          <motion.div
            className="step-body-wrap"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: STEP_OPEN_MS / 1000,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="step-body">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function Choice({
  name,
  checked,
  onChange,
  title,
  detail,
  aside,
  disabled,
}: {
  name: string
  checked: boolean
  onChange: () => void
  title: string
  detail?: ReactNode
  aside?: ReactNode
  disabled?: boolean
}) {
  return (
    <label className={`choice ${checked ? 'is-on' : ''} ${disabled ? 'is-disabled' : ''}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} disabled={disabled} />
      <span className="choice-dot" aria-hidden="true" />
      <span className="choice-text">
        <span className="choice-title">{title}</span>
        {detail && <span className="choice-detail">{detail}</span>}
      </span>
      {aside && <span className="choice-aside">{aside}</span>}
    </label>
  )
}

function TextField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  ...rest
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  onBlur: () => void
  error?: string
  hint?: string
  type?: string
  autoComplete?: string
  inputMode?: 'tel' | 'text'
  placeholder?: string
}) {
  const desc = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={desc}
        {...rest}
      />
      {hint && !error && (
        <span className="field-hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {error && (
        <span className="field-error" id={`${id}-err`} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

function ItemsList({ items, compact }: { items: CartItem[]; compact?: boolean }) {
  return (
    <ul className={`sum-items ${compact ? 'is-compact' : ''}`}>
      {items.map((i) => {
        const d = findDrink(i.drinkId)
        if (!d) return null
        return (
          <li key={i.key}>
            <span className="cart-thumb" style={{ '--thumb-bg': d.colors.bg } as CSSProperties}>
              <img src={cupSources(d).thumb} alt="" width={57} height={110} />
            </span>
            <span className="sum-item-text">
              <span className="sum-item-name">
                {i.qty} × {d.name}
              </span>
              <span className="sum-item-opts">{describeConfig(i)}</span>
              {!compact && i.note && <span className="cart-note">“{i.note}”</span>}
            </span>
            <span className="sum-item-price">{formatPrice(lineTotal(i))}</span>
          </li>
        )
      })}
    </ul>
  )
}

function Totals({ items, form }: { items: CartItem[]; form: CheckoutForm }) {
  const t = totals(items, form.mode)
  const missing = ORDER_CONFIG.freeDeliveryFrom - t.subtotal
  return (
    <>
      <dl className="sum-totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatPrice(t.subtotal)}</dd>
        </div>
        <div>
          <dt>Envío</dt>
          <dd>{form.mode === 'retiro' ? 'Retirás vos' : t.shipping ? formatPrice(t.shipping) : 'Gratis'}</dd>
        </div>
        <div className="sum-total">
          <dt>Total</dt>
          <dd>
            <AnimatedPrice value={t.total} />
          </dd>
        </div>
      </dl>
      {/* fuera del <dl>: un <dl> solo admite grupos dt/dd */}
      {form.mode === 'delivery' && missing > 0 && (
        <p className="sum-hint">Sumá {formatPrice(missing)} más y el envío es gratis.</p>
      )}
    </>
  )
}

/** duración de abrir/cerrar un paso del checkout */
const STEP_OPEN_MS = 450

/* ───────── confirmación ───────── */

/** Espiral de Arquímedes centrada en (200, 200) */
function spiral(turns: number, phase: number) {
  const pts: string[] = []
  const max = turns * Math.PI * 2
  for (let a = 0; a <= max; a += 0.12) {
    const r = 18 + (a / max) * 172
    pts.push(`${(200 + r * Math.cos(a + phase)).toFixed(1)} ${(200 + r * Math.sin(a + phase)).toFixed(1)}`)
  }
  return `M${pts.join(' L')}`
}

interface Done {
  number: string
  drinkId: string
  url: string
  name: string
}

function Confirmation({ done }: { done: Done }) {
  const d = findDrink(done.drinkId) ?? findDrink('classic-matcha')!
  const s = cupSources(d)
  const paths = useMemo(() => [spiral(3.2, 0), spiral(3.2, Math.PI)], [])
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return (
    <section className="confirm" style={drinkVars(d)} aria-labelledby="confirm-title">
      <div className="confirm-visual" aria-hidden="true">
        <svg className="confirm-swirl" viewBox="0 0 400 400">
          {paths.map((p, i) => (
            <motion.path
              key={i}
              d={p}
              fill="none"
              stroke={i ? 'var(--text)' : 'var(--accent)'}
              strokeWidth={i ? 2 : 3}
              strokeLinecap="round"
              opacity={i ? 0.25 : 0.55}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{
                duration: 1.6,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.1 + i * 0.15,
              }}
            />
          ))}
        </svg>
        <motion.img
          className="confirm-cup"
          src={s.md}
          srcSet={`${s.sm} 269w, ${s.md} 466w`}
          sizes="200px"
          width={466}
          height={900}
          alt=""
          initial={{ scale: 0.4, rotate: -200, opacity: 0, y: 30 }}
          animate={{ scale: 1, rotate: 0, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 12, mass: 1 }}
        />
      </div>
      <div className="confirm-text">
        <p className="eyebrow">
          <span className="info-dot" aria-hidden="true" />
          Pedido {done.number}
        </p>
        <h1 className="confirm-title" id="confirm-title" tabIndex={-1} ref={ref}>
          ¡Gracias, {done.name}!
        </h1>
        <p className="confirm-lead">
          Te abrimos WhatsApp con el detalle. Mandá el mensaje y te confirmamos por ahí cuando arranquemos tu remolino.
        </p>
        <p className="confirm-small">
          ¿No se abrió?{' '}
          <a href={done.url} target="_blank" rel="noopener noreferrer">
            Abrir WhatsApp de nuevo
          </a>
        </p>
        <div className="page-actions">
          <LiquidButton href="/">Volver al inicio</LiquidButton>
        </div>
        <p className="confirm-demo">Sitio demo — el pedido no se envía a un local real.</p>
      </div>
    </section>
  )
}

/* ───────── página ───────── */

export default function Pedido() {
  const items = useCart()
  const uid = useId()
  const [form, setForm] = useState<CheckoutForm>(loadForm)
  const [step, setStep] = useState(1)
  const [reached, setReached] = useState(1)
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [done, setDone] = useState<Done | null>(null)
  const [number] = useState(newOrderNumber)
  const [slots, setSlots] = useState(() => timeSlots(form))

  useEffect(() => {
    try {
      sessionStorage.setItem(FORM_KEY, JSON.stringify(form))
    } catch {
      /* sin storage */
    }
  }, [form])

  // los horarios dependen del local y del reloj: se recalculan cada minuto
  useEffect(() => {
    const upd = () => setSlots(timeSlots(form))
    upd()
    const t = window.setInterval(upd, 60_000)
    return () => window.clearInterval(t)
  }, [form.mode, form.local])

  const errors: Errors = validate(form, slots)
  const shown = (f: Field) => (touched[f] ? errors[f] : undefined)
  const set = <K extends keyof CheckoutForm>(k: K, v: CheckoutForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const touch = (f: Field) => setTouched((t) => ({ ...t, [f]: true }))

  const goToken = useRef(0)
  const goTo = (n: number) => {
    const token = ++goToken.current
    const focusAtStart = document.activeElement
    setStep(n)
    setReached((r) => Math.max(r, n))
    // El paso anterior se cierra con una animación de alto: si medimos antes de que termine, el destino
    // queda corrido justo lo que faltaba cerrar. Esperamos a que el título deje de moverse y recién ahí scrolleamos.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const STEP_ANIM_MS = STEP_OPEN_MS
    const started = performance.now()
    let lastTop = Number.NaN
    let still = 0
    const settle = () => {
      const h = document.getElementById(`paso-${n}`)
      // si mientras tanto se pidió otro paso o se abrió un panel (carrito), no movemos ni el scroll ni el foco:
      // el panel tiene el foco y, al cerrarse, lo devuelve a quien lo abrió
      if (!h || token !== goToken.current || document.documentElement.dataset.modal) return
      // ni si la persona ya movió el foco (p. ej. tocó "Continuar" y el error la llevó a un campo)
      const a = document.activeElement
      if (a !== focusAtStart && a !== document.body) return
      const top = h.getBoundingClientRect().top
      still = Math.abs(top - lastTop) < 0.5 ? still + 1 : 0
      lastTop = top
      const elapsed = performance.now() - started
      // la animación puede tardar un frame en arrancar: no damos por quieto nada antes de lo que dura el cierre
      if ((elapsed < STEP_ANIM_MS || still < 3) && elapsed < STEP_ANIM_MS + 600) {
        requestAnimationFrame(settle)
        return
      }
      window.scrollTo({
        top: top + window.scrollY - 110,
        behavior: reduced ? 'auto' : 'smooth',
      })
      h.focus({ preventScroll: true })
    }
    requestAnimationFrame(settle)
  }

  const next = (n: number) => {
    const fields = STEP_FIELDS[n].filter((f) => errors[f])
    if (fields.length) {
      setTouched((t) => ({
        ...t,
        ...Object.fromEntries(STEP_FIELDS[n].map((f) => [f, true])),
      }))
      document.getElementById(`${uid}-${fields[0]}`)?.focus()
      return
    }
    goTo(n + 1)
  }

  if (done) return <div className="page pedido">{<Confirmation done={done} />}</div>

  if (items.length === 0)
    return (
      <div className="page pedido">
        <PageHead
          eyebrow="Tu pedido"
          lines={['EL VASO', 'ESTÁ VACÍO']}
          size="lg"
          lead={<p>Todavía no agregaste ninguna bebida. Elegí una de la carta y armala a tu gusto.</p>}
        >
          <div className="page-actions">
            <LiquidButton href="/carta">Ver la carta</LiquidButton>
          </div>
        </PageHead>
      </div>
    )

  const t = totals(items, form.mode)
  const message = buildMessage(number, items, form)
  const url = whatsappUrl(message)
  const count = cartCount(items)

  const send = (e: MouseEvent) => {
    const bad = (Object.keys(errors) as Field[])[0]
    if (bad) {
      e.preventDefault()
      setTouched({ name: true, phone: true, address: true, time: true })
      goTo(2)
      return
    }
    // dejamos que el enlace abra WhatsApp y mostramos la confirmación
    setDone({
      number,
      drinkId: items[0].drinkId,
      url,
      name: form.name.trim().split(/\s+/)[0],
    })
    clearCart()
    try {
      sessionStorage.removeItem(FORM_KEY)
    } catch {
      /* sin storage */
    }
    window.scrollTo(0, 0)
  }

  const summary = (
    <>
      <div className="sum-head">
        <h2 className="sum-title">
          Tu pedido <span className="cart-title-n">{count}</span>
        </h2>
        <button type="button" className="text-btn" onClick={openCart}>
          Editar
        </button>
      </div>
      <ItemsList items={items} compact />
      <Totals items={items} form={form} />
    </>
  )

  return (
    <div className="page pedido">
      <PageHead eyebrow="Finalizá tu pedido" lines={['ÚLTIMO SORBO']} size="lg" />

      <div className="checkout">
        <details className="checkout-mini">
          <summary>
            <span>
              Ver pedido <span className="cart-title-n">{count}</span>
            </span>
            <strong>{formatPrice(t.total)}</strong>
          </summary>
          <div className="checkout-mini-body">{summary}</div>
        </details>

        <div className="steps">
          <Step
            n={1}
            title="Entrega"
            current={step === 1}
            done={reached > 1}
            onEdit={() => goTo(1)}
            summary={whereLabel(form)}
          >
            <fieldset className="choices">
              <legend className="sr-only">¿Cómo lo querés?</legend>
              <Choice
                name={`${uid}-mode`}
                checked={form.mode === 'retiro'}
                onChange={() => set('mode', 'retiro')}
                title="Retiro en local"
                detail="Listo en unos 15 minutos."
                aside="Sin cargo"
              />
              <Choice
                name={`${uid}-mode`}
                checked={form.mode === 'delivery'}
                onChange={() => set('mode', 'delivery')}
                title="Delivery"
                detail={`Gratis desde ${formatPrice(ORDER_CONFIG.freeDeliveryFrom)}. Llega en 30–45 min.`}
                aside={
                  t.subtotal >= ORDER_CONFIG.freeDeliveryFrom ? 'Gratis' : `+${formatPrice(ORDER_CONFIG.deliveryFee)}`
                }
              />
            </fieldset>
            <AnimatePresence initial={false}>
              {form.mode === 'retiro' && (
                <motion.fieldset
                  className="choices choices-locales"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <legend className="field-label">¿En qué barra lo retirás?</legend>
                  {LOCALES.map((l) => (
                    <Choice
                      key={l.id}
                      name={`${uid}-local`}
                      checked={form.local === l.id}
                      onChange={() => set('local', l.id)}
                      title={`${l.barrio} · ${l.address}`}
                      detail={openStatus(l).label}
                    />
                  ))}
                </motion.fieldset>
              )}
            </AnimatePresence>
            <div className="step-actions">
              <LiquidButton onClick={() => next(1)}>Continuar</LiquidButton>
            </div>
          </Step>

          <Step
            n={2}
            title="Tus datos"
            current={step === 2}
            done={reached > 2}
            onEdit={() => goTo(2)}
            summary={`${form.name.trim()} · ${form.phone.trim()} · ${whenLabel(form)}`}
          >
            <div className="fields">
              <TextField
                id={`${uid}-name`}
                label="Nombre"
                autoComplete="name"
                value={form.name}
                onChange={(v) => set('name', v)}
                onBlur={() => touch('name')}
                error={shown('name')}
              />
              <TextField
                id={`${uid}-phone`}
                label="Teléfono"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="351 555-1234"
                hint="Te escribimos por WhatsApp cuando esté listo."
                value={form.phone}
                onChange={(v) => set('phone', v)}
                onBlur={() => touch('phone')}
                error={shown('phone')}
              />
              {form.mode === 'delivery' && (
                <TextField
                  id={`${uid}-address`}
                  label="Dirección"
                  autoComplete="street-address"
                  placeholder="Calle, número, piso y depto"
                  value={form.address}
                  onChange={(v) => set('address', v)}
                  onBlur={() => touch('address')}
                  error={shown('address')}
                />
              )}
              <fieldset className="choices choices-row">
                <legend className="field-label">Horario</legend>
                <Choice
                  name={`${uid}-when`}
                  checked={form.when === 'asap'}
                  onChange={() => set('when', 'asap')}
                  title="Lo antes posible"
                />
                <Choice
                  name={`${uid}-when`}
                  checked={form.when === 'hora'}
                  onChange={() => set('when', 'hora')}
                  title="Elegir hora"
                  detail={slots.length ? undefined : 'Por hoy no quedan horarios'}
                  disabled={!slots.length}
                />
              </fieldset>
              {form.when === 'hora' && (
                <div className={`field ${shown('time') ? 'has-error' : ''}`}>
                  <label className="field-label" htmlFor={`${uid}-time`}>
                    Hora de {form.mode === 'delivery' ? 'entrega' : 'retiro'}
                  </label>
                  <select
                    id={`${uid}-time`}
                    className="input"
                    value={form.time}
                    onChange={(e) => {
                      set('time', e.target.value)
                      touch('time')
                    }}
                    onBlur={() => touch('time')}
                    aria-invalid={shown('time') ? true : undefined}
                    aria-describedby={shown('time') ? `${uid}-time-err` : undefined}
                  >
                    <option value="">Elegí un horario</option>
                    {slots.map((s) => (
                      <option key={s} value={s}>
                        {s} h
                      </option>
                    ))}
                  </select>
                  {shown('time') && (
                    <span className="field-error" id={`${uid}-time-err`} role="alert">
                      {shown('time')}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="step-actions">
              <LiquidButton onClick={() => next(2)}>Continuar</LiquidButton>
            </div>
          </Step>

          <Step
            n={3}
            title="Pago"
            current={step === 3}
            done={reached > 3}
            onEdit={() => goTo(3)}
            summary={payLabel(form)}
          >
            <fieldset className="choices">
              <legend className="sr-only">¿Cómo pagás?</legend>
              {PAYMENTS.map((p) => (
                <Choice
                  key={p.id}
                  name={`${uid}-pay`}
                  checked={form.pay === p.id}
                  onChange={() => set('pay', p.id)}
                  title={p.label}
                  detail={p.detail}
                />
              ))}
            </fieldset>
            <p className="demo-note">Es un demo: no se cobra nada ni se procesa ningún pago real.</p>
            <div className="step-actions">
              <LiquidButton onClick={() => next(3)}>Ver resumen</LiquidButton>
            </div>
          </Step>

          <Step n={4} title="Resumen" current={step === 4} done={false} onEdit={() => goTo(4)}>
            <ItemsList items={items} />
            <dl className="sum-data">
              <div>
                <dt>Entrega</dt>
                <dd>{whereLabel(form)}</dd>
              </div>
              <div>
                <dt>Horario</dt>
                <dd>{whenLabel(form)}</dd>
              </div>
              <div>
                <dt>Nombre</dt>
                <dd>{form.name.trim()}</dd>
              </div>
              <div>
                <dt>Teléfono</dt>
                <dd>{form.phone.trim()}</dd>
              </div>
              <div>
                <dt>Pago</dt>
                <dd>{payLabel(form)}</dd>
              </div>
            </dl>
            <Totals items={items} form={form} />
            <div className="step-actions">
              <LiquidButton href={url} external onClick={send} className="wa-btn">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="wa-icon">
                  <path
                    fill="currentColor"
                    d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.6-.3z"
                  />
                </svg>
                Enviar pedido por WhatsApp
              </LiquidButton>
            </div>
            <p className="demo-note">Se abre WhatsApp con el mensaje listo: solo tenés que enviarlo.</p>
          </Step>
        </div>

        <aside className="checkout-aside" aria-label="Resumen del pedido">
          {summary}
        </aside>
      </div>
    </div>
  )
}
