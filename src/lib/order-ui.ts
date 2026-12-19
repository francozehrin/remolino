import { useSyncExternalStore } from 'react'
import type { DrinkConfig } from '../data/options'

/** Estado de la UI de pedido (panel de bebida, carrito, vaso volando). */
export interface CustomizeState {
  drinkId: string
  /** si viene de "Editar" en el carrito */
  editKey?: string
  init?: DrinkConfig
  qty?: number
}

interface State {
  customize: CustomizeState | null
  cartOpen: boolean
  fly: { id: number; src: string; from: { x: number; y: number; w: number; h: number } } | null
  /** se incrementa cuando el vaso llega al carrito (rebote del ícono) */
  bump: number
}

let state: State = { customize: null, cartOpen: false, fly: null, bump: 0 }
const listeners = new Set<() => void>()
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export const openCustomize = (c: CustomizeState) => set({ customize: c })
export const closeCustomize = () => set({ customize: null })
export const openCart = () => set({ cartOpen: true })
export const closeCart = () => set({ cartOpen: false })
export const startFly = (src: string, r: DOMRect) =>
  set({ fly: { id: performance.now(), src, from: { x: r.left, y: r.top, w: r.width, h: r.height } } })
export const endFly = () => set({ fly: null, bump: state.bump + 1 })
export const bumpCart = () => set({ bump: state.bump + 1 })

export function useOrderUi() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
    () => state,
  )
}
