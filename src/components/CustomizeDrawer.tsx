import { useId, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { ORDER_CONFIG } from '../config'
import { cupSources, findDrink, formatPrice, type Drink } from '../data/drinks'
import {
  DEFAULT_CONFIG,
  EXTRAS,
  houseMilkLabel,
  milkChoicesFor,
  SIZES,
  unitPrice,
  type DrinkConfig,
  type MilkId,
  type ShotId,
} from '../data/options'
import { addItem, replaceItem } from '../lib/cart'
import { bumpCart, closeCustomize, startFly, useOrderUi, type CustomizeState } from '../lib/order-ui'
import { Link, usePath } from '../lib/router'
import { AnimatedPrice } from './AnimatedPrice'
import { CloseButton, Drawer } from './Drawer'
import { LiquidButton } from './LiquidButton'
import { QtyStepper } from './QtyStepper'
import { Segmented } from './Segmented'

export const drinkVars = (d: Drink) =>
  ({
    '--bg': d.colors.bg,
    '--accent': d.colors.accent,
    '--text': d.colors.text,
    '--on-accent': d.colors.onAccent,
  }) as CSSProperties

const plus = (n: number) => `+${formatPrice(n)}`

function Body({ s, reduced, titleId }: { s: CustomizeState; reduced: boolean; titleId: string }) {
  const d = findDrink(s.drinkId)!
  const uid = useId()
  const path = usePath()
  const [cfg, setCfg] = useState<DrinkConfig>(() => s.init ?? { ...DEFAULT_CONFIG, milk: null })
  const [qty, setQty] = useState(s.qty ?? 1)
  const cupRef = useRef<HTMLImageElement>(null)
  const editing = !!s.editKey
  const set = <K extends keyof DrinkConfig>(k: K, v: DrinkConfig[K]) => setCfg((c) => ({ ...c, [k]: v }))

  const unit = unitPrice(d, cfg)
  const total = unit * qty
  const milks = milkChoicesFor(d)
  const src = cupSources(d)
  const noteMax = ORDER_CONFIG.noteMaxLength

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (editing) {
      replaceItem(s.editKey!, cfg, qty)
    } else {
      addItem(d.id, cfg, qty)
      const img = cupRef.current
      if (!reduced && img) startFly(src.sm, img.getBoundingClientRect())
      else bumpCart()
    }
    closeCustomize()
  }

  return (
    <form className="cz" onSubmit={submit} noValidate>
      <div className="cz-scroll">
        <div className="cz-hero">
          <span className="cz-word" aria-hidden="true">
            {d.word}
          </span>
          <img
            ref={cupRef}
            className="cz-cup"
            src={src.md}
            srcSet={`${src.sm} 269w, ${src.md} 466w`}
            sizes="160px"
            width={466}
            height={900}
            alt={`Vaso de ${d.name}`}
          />
          <CloseButton onClick={closeCustomize} label="Cerrar" />
        </div>

        <div className="cz-head">
          <p className="info-cat">
            <span className="info-dot" aria-hidden="true" />
            {editing ? 'Editando tu vaso' : d.categoryLabel}
          </p>
          <h2 className="cz-name" id={titleId} tabIndex={-1} data-autofocus>
            {d.name}
          </h2>
          <p className="cz-base">
            Mediano desde <strong>{formatPrice(d.price)}</strong>
            {path !== `/carta/${d.id}` && (
              <>
                {' · '}
                <Link href={`/carta/${d.id}`} className="cz-link" onClick={closeCustomize}>
                  Ver ficha completa
                </Link>
              </>
            )}
          </p>
        </div>

        <div className="cz-fields">
          <Segmented
            legend="Tamaño"
            name={`${uid}-size`}
            value={cfg.size}
            onChange={(v) => set('size', v)}
            options={SIZES.map((z) => ({ id: z.id, label: z.label, hint: z.extra ? `${z.ml} · ${plus(z.extra)}` : z.ml }))}
          />
          {milks.length > 0 && (
            <Segmented<'casa' | MilkId>
              legend={EXTRAS.milk.title}
              extra={plus(EXTRAS.milk.price)}
              name={`${uid}-milk`}
              value={cfg.milk ?? 'casa'}
              onChange={(v) => set('milk', v === 'casa' ? null : v)}
              options={[{ id: 'casa', label: houseMilkLabel(d) }, ...milks]}
            />
          )}
          <Segmented<'no' | ShotId>
            legend={EXTRAS.shot.title}
            extra={plus(EXTRAS.shot.price)}
            name={`${uid}-shot`}
            value={cfg.shot ?? 'no'}
            onChange={(v) => set('shot', v === 'no' ? null : v)}
            options={[{ id: 'no', label: 'Sin shot' }, ...EXTRAS.shot.choices]}
          />
          <Segmented
            legend={EXTRAS.sweet.title}
            extra="sin cargo"
            name={`${uid}-sweet`}
            value={cfg.sweet}
            onChange={(v) => set('sweet', v)}
            options={EXTRAS.sweet.choices}
          />
          <Segmented
            legend={EXTRAS.ice.title}
            extra="sin cargo"
            name={`${uid}-ice`}
            value={cfg.ice}
            onChange={(v) => set('ice', v)}
            options={EXTRAS.ice.choices}
          />
          <div className="field">
            <label className="seg-legend" htmlFor={`${uid}-note`}>
              Nota <span className="seg-extra">opcional</span>
            </label>
            <textarea
              id={`${uid}-note`}
              className="input cz-note"
              rows={2}
              maxLength={noteMax}
              placeholder="Ej.: sin bombilla, bien frío"
              value={cfg.note}
              onChange={(e) => set('note', e.target.value.slice(0, noteMax))}
              aria-describedby={`${uid}-note-count`}
            />
            <span className="field-count" id={`${uid}-note-count`}>
              {cfg.note.length}/{noteMax}
              <span className="sr-only"> caracteres</span>
            </span>
          </div>
        </div>
      </div>

      <div className="cz-foot">
        <QtyStepper value={qty} onChange={setQty} label={`Cantidad de ${d.name}`} />
        <LiquidButton type="submit" className="cz-add">
          {editing ? 'Guardar' : 'Agregar'} · <AnimatedPrice value={total} />
        </LiquidButton>
      </div>
    </form>
  )
}

export function CustomizeDrawer({ reduced }: { reduced: boolean }) {
  const { customize } = useOrderUi()
  // mantenemos el contenido durante la animación de salida
  const last = useRef(customize)
  if (customize) last.current = customize
  const s = customize ?? last.current
  const d = s ? findDrink(s.drinkId) : undefined
  const titleId = useId()
  return (
    <Drawer
      open={!!customize && !!d}
      onClose={closeCustomize}
      labelledBy={titleId}
      className="drawer-cz"
      style={d ? drinkVars(d) : undefined}
    >
      {s && d && <Body key={`${s.drinkId}-${s.editKey ?? ''}`} s={s} reduced={reduced} titleId={titleId} />}
    </Drawer>
  )
}
