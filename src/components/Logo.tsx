import { LOGO_LETTERS, LOGO_SPIRAL, LOGO_STROKE, LOGO_VIEWBOX } from './logoPaths'

export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} role="img" aria-label="Remolino">
      <path d={LOGO_LETTERS} fill="currentColor" />
      <path
        d={LOGO_SPIRAL}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={LOGO_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
