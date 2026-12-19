/**
 * Única fuente de las opciones de personalización: la usan la sección
 * "Hacelo tuyo" de la carta, el panel de pedido, el carrito y el mensaje.
 */
import { ORDER_CONFIG } from '../config'
import type { Drink } from './drinks'

export type SizeId = 'mediano' | 'grande'
export type MilkId = 'avena' | 'almendra' | 'coco'
export type ShotId = 'espresso' | 'matcha'
export type SweetId = 'sin' | 'miel' | 'vainilla' | 'caramelo'
export type IceId = 'normal' | 'poco' | 'sin'

export const SIZE_EXTRA = 800
export const SIZES: { id: SizeId; label: string; ml: string; extra: number }[] = [
  { id: 'mediano', label: 'Mediano', ml: '350 ml', extra: 0 },
  { id: 'grande', label: 'Grande', ml: '500 ml', extra: SIZE_EXTRA },
]

interface Choice<T extends string> {
  id: T
  label: string
  /** texto corto para el resumen del ítem ("Shot espresso") */
  short: string
}

interface Extra<T extends string> {
  title: string
  /** bajada para la carta */
  blurb: string
  price: number
  choices: Choice<T>[]
}

export const EXTRAS = {
  milk: {
    title: 'Leche vegetal',
    blurb: 'Avena, almendra o coco',
    price: 700,
    choices: [
      { id: 'avena', label: 'Avena', short: 'Avena' },
      { id: 'almendra', label: 'Almendra', short: 'Almendra' },
      { id: 'coco', label: 'Coco', short: 'Coco' },
    ],
  } satisfies Extra<MilkId>,
  shot: {
    title: 'Shot extra',
    blurb: 'Espresso o matcha',
    price: 900,
    choices: [
      { id: 'espresso', label: 'Espresso', short: 'Shot espresso' },
      { id: 'matcha', label: 'Matcha', short: 'Shot matcha' },
    ],
  } satisfies Extra<ShotId>,
  sweet: {
    title: 'Endulzá a gusto',
    blurb: 'Miel, vainilla o caramelo',
    price: 0,
    choices: [
      { id: 'miel', label: 'Miel', short: 'Miel' },
      { id: 'vainilla', label: 'Vainilla', short: 'Vainilla' },
      { id: 'caramelo', label: 'Caramelo', short: 'Caramelo' },
      { id: 'sin', label: 'Sin endulzar', short: 'Sin endulzar' },
    ],
  } satisfies Extra<SweetId>,
  ice: {
    title: 'Hielo',
    blurb: 'Poco o sin hielo: más bebida, mismo precio',
    price: 0,
    choices: [
      { id: 'normal', label: 'Normal', short: 'Hielo normal' },
      { id: 'poco', label: 'Poco hielo', short: 'Poco hielo' },
      { id: 'sin', label: 'Sin hielo', short: 'Sin hielo' },
    ],
  } satisfies Extra<IceId>,
}

/** Lo que el cliente eligió para un vaso */
export interface DrinkConfig {
  size: SizeId
  /** null = la leche de la casa (o la bebida no lleva leche) */
  milk: MilkId | null
  shot: ShotId | null
  sweet: SweetId
  ice: IceId
  note: string
}

export const DEFAULT_CONFIG: DrinkConfig = { size: 'mediano', milk: null, shot: null, sweet: 'sin', ice: 'normal', note: '' }

/** Leches vegetales que se pueden pedir para esta bebida (la de la casa no se cobra). */
export function milkChoicesFor(d: Drink) {
  if (d.baseMilk === null) return []
  return EXTRAS.milk.choices.filter((c) => c.id !== d.baseMilk)
}

export const houseMilkLabel = (d: Drink) => (d.baseMilk === 'coco' ? 'Coco (de la casa)' : 'Clásica')

export function unitPrice(d: Drink, c: DrinkConfig) {
  const size = SIZES.find((s) => s.id === c.size)?.extra ?? 0
  const milk = c.milk && d.baseMilk !== null && c.milk !== d.baseMilk ? EXTRAS.milk.price : 0
  const shot = c.shot ? EXTRAS.shot.price : 0
  return d.price + size + milk + shot
}

const short = <T extends string>(e: Extra<T>, id: T) => e.choices.find((c) => c.id === id)?.short ?? id

/** "Grande · Avena · Shot espresso · Poco hielo" — omite lo que queda por defecto. */
export function describeConfig(c: DrinkConfig) {
  const parts = [SIZES.find((s) => s.id === c.size)?.label ?? c.size]
  if (c.milk) parts.push(short(EXTRAS.milk, c.milk))
  if (c.shot) parts.push(short(EXTRAS.shot, c.shot))
  if (c.sweet !== 'sin') parts.push(short(EXTRAS.sweet, c.sweet))
  if (c.ice !== 'normal') parts.push(short(EXTRAS.ice, c.ice))
  return parts.join(' · ')
}

export const sameConfig = (a: DrinkConfig, b: DrinkConfig) =>
  a.size === b.size &&
  a.milk === b.milk &&
  a.shot === b.shot &&
  a.sweet === b.sweet &&
  a.ice === b.ice &&
  a.note.trim() === b.note.trim()

const isOneOf = <T extends string>(v: unknown, ids: readonly T[]): v is T => ids.includes(v as T)

/** Valida lo que venga de localStorage y lo normaliza para esta bebida. */
export function sanitizeConfig(d: Drink, raw: Partial<Record<keyof DrinkConfig, unknown>>): DrinkConfig {
  const milkIds = milkChoicesFor(d).map((c) => c.id)
  return {
    size: isOneOf(raw.size, SIZES.map((s) => s.id)) ? raw.size : 'mediano',
    milk: isOneOf(raw.milk, milkIds) ? raw.milk : null,
    shot: isOneOf(raw.shot, EXTRAS.shot.choices.map((c) => c.id)) ? raw.shot : null,
    sweet: isOneOf(raw.sweet, EXTRAS.sweet.choices.map((c) => c.id)) ? raw.sweet : 'sin',
    ice: isOneOf(raw.ice, EXTRAS.ice.choices.map((c) => c.id)) ? raw.ice : 'normal',
    note: typeof raw.note === 'string' ? raw.note.slice(0, ORDER_CONFIG.noteMaxLength) : '',
  }
}
