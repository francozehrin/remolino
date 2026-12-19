import type { MouseEvent, ReactNode } from 'react'
import { Link } from '../lib/router'

const WAVE =
  'M0 10 C 30 2, 60 2, 90 10 S 150 18, 180 10 S 240 2, 270 10 S 330 18, 360 10 V 40 H 0 Z'

function Inner({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="lbtn-fill" aria-hidden="true">
        <svg viewBox="0 0 360 40" preserveAspectRatio="none">
          <path d={WAVE} />
        </svg>
      </span>
      <span className="lbtn-label">{children}</span>
    </>
  )
}

/** Botón con relleno líquido en hover/focus. Rutas internas navegan sin recargar. */
export function LiquidButton({
  href,
  children,
  variant = 'solid',
  className = '',
  ariaLabel,
  external,
  onClick,
  type,
}: {
  href?: string
  children: ReactNode
  variant?: 'solid' | 'ghost'
  className?: string
  ariaLabel?: string
  external?: boolean
  onClick?: (e: MouseEvent<HTMLElement>) => void
  type?: 'button' | 'submit'
}) {
  const cls = `lbtn lbtn-${variant} ${className}`
  if (!href)
    return (
      <button type={type ?? 'button'} className={cls} aria-label={ariaLabel} onClick={onClick}>
        <Inner>{children}</Inner>
      </button>
    )
  if (external)
    return (
      <a href={href} className={cls} aria-label={ariaLabel} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        <Inner>{children}</Inner>
      </a>
    )
  return (
    <Link href={href} className={cls} aria-label={ariaLabel} onClick={onClick}>
      <Inner>{children}</Inner>
    </Link>
  )
}
