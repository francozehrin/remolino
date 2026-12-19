import { motionValue } from 'motion/react'

/** Puntero normalizado -1..1 (y hacia abajo) y en píxeles. */
export const pointer = {
  nx: motionValue(0),
  ny: motionValue(0),
  x: motionValue(-200),
  y: motionValue(-200),
}

let bound = false
export function bindPointer() {
  if (bound || typeof window === 'undefined') return
  bound = true
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.nx.set((e.clientX / window.innerWidth) * 2 - 1)
      pointer.ny.set((e.clientY / window.innerHeight) * 2 - 1)
      pointer.x.set(e.clientX)
      pointer.y.set(e.clientY)
    },
    { passive: true },
  )
}

export type RGB = [number, number, number]

export const hexToRgb = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/**
 * Estado compartido con el shader de fondo (se lee en cada frame, sin re-render).
 * Coordenadas en "espacio p" del shader: x ∈ [-aspect/2, aspect/2], y ∈ [-0.5, 0.5] (y hacia arriba).
 */
export const scene = {
  colors: { bg: hexToRgb('#C9D8A6'), accent: hexToRgb('#3F6B2A'), text: hexToRgb('#1E2A14') },
  cupBase: [0, -0.42] as [number, number],
  glow: [0, 0] as [number, number],
  glowR: 0.35,
}

export function setSceneFromCupRect(r: DOMRect) {
  const W = window.innerWidth
  const H = window.innerHeight
  const asp = W / H
  const toP = (x: number, y: number): [number, number] => [(x / W - 0.5) * asp, 0.5 - y / H]
  const cx = r.left + r.width / 2
  scene.cupBase = toP(cx, r.bottom - r.height * 0.035)
  scene.glow = toP(cx, r.top + r.height * 0.55)
  scene.glowR = (r.height / H) * 0.42
}

/** Páginas sin vaso: el glow queda arriba y suave, las ondas fuera de pantalla. */
export function setSceneIdle() {
  scene.cupBase = [0, -3]
  scene.glow = [0, 0.15]
  scene.glowR = 0.6
}
