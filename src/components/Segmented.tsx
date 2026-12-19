import { motion } from 'motion/react'

/** Grupo de radios con píldora animada (tamaño, leche, extras…). */
export function Segmented<T extends string>({
  legend,
  options,
  value,
  onChange,
  name,
  extra,
}: {
  legend: string
  options: { id: T; label: string; hint?: string }[]
  value: T
  onChange: (v: T) => void
  name: string
  /** texto chico al lado del título ("+$ 700", "sin cargo") */
  extra?: string
}) {
  return (
    <fieldset className="seg">
      <legend className="seg-legend">
        {legend}
        {extra && <span className="seg-extra">{extra}</span>}
      </legend>
      <div className="seg-options">
        {options.map((o) => (
          <label key={o.id} className={`seg-opt ${value === o.id ? 'is-on' : ''}`}>
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
            {value === o.id && (
              <motion.span
                layoutId={`${name}-pill`}
                className="toggle-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span className="toggle-label">
              {o.label}
              {o.hint && <span className="seg-hint">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
