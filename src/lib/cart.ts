import { useSyncExternalStore } from 'react'
import { ORDER_CONFIG } from '../config'
import { findDrink } from '../data/drinks'
import { sameConfig, sanitizeConfig, unitPrice, type DrinkConfig } from '../data/options'

export interface CartItem extends DrinkConfig {
  key: string
  drinkId: string
  qty: number
}

const KEY = 'remolino:carrito'
const listeners = new Set<() => void>()
const clampQty = (n: number) => Math.min(ORDER_CONFIG.maxQty, Math.max(1, Math.round(n) || 1))
const newKey = () => `i${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

function load(): CartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(raw)) return []
    return raw.flatMap((r) => {
      const d = r && typeof r.drinkId === 'string' ? findDrink(r.drinkId) : undefined
      if (!d) return []
      return [{ ...sanitizeConfig(d, r), key: typeof r.key === 'string' ? r.key : newKey(), drinkId: d.id, qty: clampQty(r.qty) }]
    })
  } catch {
    return []
  }
}

// después de clampQty/newKey: load() los usa
let items: CartItem[] = load()

function commit(next: CartItem[]) {
  items = next
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    /* modo privado o sin espacio: el carrito sigue en memoria */
  }
  listeners.forEach((l) => l())
}

if (typeof window !== 'undefined') {
  // otra pestaña cambió el carrito
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    items = load()
    listeners.forEach((l) => l())
  })
}

/** Suma al carrito: misma bebida + mismas opciones → suma cantidad; si no, ítem aparte. */
export function addItem(drinkId: string, config: DrinkConfig, qty: number) {
  const c = { ...config, note: config.note.trim() }
  const same = items.find((i) => i.drinkId === drinkId && sameConfig(i, c))
  if (same) commit(items.map((i) => (i === same ? { ...i, qty: clampQty(i.qty + qty) } : i)))
  else commit([...items, { ...c, key: newKey(), drinkId, qty: clampQty(qty) }])
}

/** Guarda la edición de un ítem; si quedó igual a otro, se fusionan. */
export function replaceItem(key: string, config: DrinkConfig, qty: number) {
  const cur = items.find((i) => i.key === key)
  if (!cur) return
  const c = { ...config, note: config.note.trim() }
  const twin = items.find((i) => i.key !== key && i.drinkId === cur.drinkId && sameConfig(i, c))
  if (twin)
    commit(items.filter((i) => i.key !== key).map((i) => (i === twin ? { ...i, qty: clampQty(i.qty + qty) } : i)))
  else commit(items.map((i) => (i.key === key ? { ...i, ...c, qty: clampQty(qty) } : i)))
}

export const setQty = (key: string, qty: number) =>
  commit(items.map((i) => (i.key === key ? { ...i, qty: clampQty(qty) } : i)))
export const removeItem = (key: string) => commit(items.filter((i) => i.key !== key))
export const clearCart = () => commit([])
export const getItem = (key: string) => items.find((i) => i.key === key)

export function useCart() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => items,
    () => items,
  )
}

export const lineTotal = (i: CartItem) => {
  const d = findDrink(i.drinkId)
  return d ? unitPrice(d, i) * i.qty : 0
}
export const cartCount = (list: CartItem[]) => list.reduce((n, i) => n + i.qty, 0)
export const cartSubtotal = (list: CartItem[]) => list.reduce((n, i) => n + lineTotal(i), 0)

export type Fulfilment = 'retiro' | 'delivery'
export function shippingFor(mode: Fulfilment, subtotal: number) {
  if (mode === 'retiro' || subtotal >= ORDER_CONFIG.freeDeliveryFrom) return 0
  return ORDER_CONFIG.deliveryFee
}
