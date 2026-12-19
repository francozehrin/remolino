import { ORDER_CONFIG } from '../config'

/** Selector de cantidad − n +. aria-disabled (no disabled) para que el foco no se caiga al llegar al tope. */
export function QtyStepper({
  value,
  onChange,
  label,
  size = 'md',
}: {
  value: number
  onChange: (n: number) => void
  /** para lectores: "Cantidad de Classic Matcha" */
  label: string
  size?: 'md' | 'sm'
}) {
  const max = ORDER_CONFIG.maxQty
  return (
    <div className={`qty qty-${size}`} role="group" aria-label={label}>
      <button
        type="button"
        className="qty-btn"
        aria-label="Restar uno"
        aria-disabled={value <= 1}
        onClick={() => value > 1 && onChange(value - 1)}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 10h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <output className="qty-n" aria-live="polite" aria-label={`${value} unidades`}>
        {value}
      </output>
      <button
        type="button"
        className="qty-btn"
        aria-label="Sumar uno"
        aria-disabled={value >= max}
        onClick={() => value < max && onChange(value + 1)}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 10h10M10 5v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
