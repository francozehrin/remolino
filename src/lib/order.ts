import { ORDER_CONFIG } from '../config'
import { findDrink, formatPrice } from '../data/drinks'
import { LOCALES, nowInCordoba, toMin } from '../data/locales'
import { describeConfig } from '../data/options'
import { cartSubtotal, lineTotal, shippingFor, type CartItem, type Fulfilment } from './cart'

export type PayId = 'efectivo' | 'transferencia' | 'mp'
export const PAYMENTS: { id: PayId; label: string; detail: string }[] = [
  { id: 'efectivo', label: 'Efectivo', detail: 'Pagás al retirar o al recibir.' },
  { id: 'transferencia', label: 'Transferencia', detail: 'Te pasamos el alias por WhatsApp.' },
  { id: 'mp', label: 'Mercado Pago', detail: 'Te mandamos el link de pago por WhatsApp.' },
]

export interface CheckoutForm {
  mode: Fulfilment
  local: string
  name: string
  phone: string
  address: string
  when: 'asap' | 'hora'
  time: string
  pay: PayId
}

export const EMPTY_FORM: CheckoutForm = {
  mode: 'retiro',
  local: LOCALES[0].id,
  name: '',
  phone: '',
  address: '',
  when: 'asap',
  time: '',
  pay: 'efectivo',
}

export type Field = 'name' | 'phone' | 'address' | 'time'
export type Errors = Partial<Record<Field, string>>

const pad = (n: number) => String(n).padStart(2, '0')
const hhmm = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`

/** Horarios de hoy (cada 15 min) desde ahora + demora mínima hasta 15 min antes del cierre. */
export function timeSlots(f: Pick<CheckoutForm, 'mode' | 'local'>, date = new Date()) {
  const id = f.mode === 'delivery' ? ORDER_CONFIG.deliveryFromLocal : f.local
  const l = LOCALES.find((x) => x.id === id) ?? LOCALES[0]
  const { day, minutes } = nowInCordoba(date)
  const h = l.hours.find((x) => x.days.includes(day))
  if (!h) return []
  const from = Math.max(toMin(h.open), Math.ceil((minutes + ORDER_CONFIG.scheduleLeadMin) / 15) * 15)
  const out: string[] = []
  for (let m = from; m <= toMin(h.close) - 15; m += 15) out.push(hhmm(m))
  return out
}

export function validate(f: CheckoutForm, slots: string[]): Errors {
  const e: Errors = {}
  const name = f.name.trim()
  if (!name) e.name = 'Ingresá tu nombre.'
  else if (name.length < 2) e.name = 'El nombre es muy corto.'
  else if (/\d/.test(name)) e.name = 'El nombre no puede tener números.'

  const digits = f.phone.replace(/\D/g, '')
  if (!f.phone.trim()) e.phone = 'Ingresá un teléfono para avisarte cuando esté listo.'
  else if (/[^\d\s()+-]/.test(f.phone)) e.phone = 'Usá solo números (podés sumar espacios, guiones o +).'
  else if (digits.length < 8 || digits.length > 13)
    e.phone = 'Revisá el número: tiene que tener entre 8 y 13 dígitos (ej.: 351 555-1234).'

  if (f.mode === 'delivery') {
    const a = f.address.trim()
    if (!a) e.address = 'Ingresá la dirección de entrega.'
    else if (!/\d/.test(a)) e.address = 'Sumale la altura: calle y número (ej.: Obispo Trejo 1170).'
    else if (a.length < 6) e.address = 'La dirección parece incompleta.'
  }

  if (f.when === 'hora') {
    if (!f.time) e.time = 'Elegí un horario.'
    else if (!slots.includes(f.time)) e.time = 'Ese horario ya no está disponible: elegí otro.'
  }
  return e
}

export function totals(items: CartItem[], mode: Fulfilment) {
  const subtotal = cartSubtotal(items)
  const shipping = shippingFor(mode, subtotal)
  return { subtotal, shipping, total: subtotal + shipping }
}

export const newOrderNumber = () => `RM-${Math.floor(1000 + Math.random() * 9000)}`

export function whereLabel(f: CheckoutForm) {
  if (f.mode === 'delivery') return `Delivery a ${f.address.trim()}`
  const l = LOCALES.find((x) => x.id === f.local) ?? LOCALES[0]
  return `Retiro en ${l.barrio} (${l.address})`
}
export const whenLabel = (f: CheckoutForm) => (f.when === 'asap' ? 'Lo antes posible' : `A las ${f.time} h`)
export const payLabel = (f: CheckoutForm) => PAYMENTS.find((p) => p.id === f.pay)?.label ?? f.pay

/** Texto del pedido para WhatsApp (los *asteriscos* salen en negrita). */
export function buildMessage(number: string, items: CartItem[], f: CheckoutForm) {
  const t = totals(items, f.mode)
  const lines = [`¡Hola Remolino! Quiero hacer un pedido.`, `*Pedido ${number}*`, '']
  for (const i of items) {
    const d = findDrink(i.drinkId)
    if (!d) continue
    lines.push(`*${i.qty} × ${d.name}* — ${formatPrice(lineTotal(i))}`)
    lines.push(`   ${describeConfig(i)}`)
    if (i.note) lines.push(`   Nota: ${i.note}`)
  }
  lines.push(
    '',
    `Subtotal: ${formatPrice(t.subtotal)}`,
    `Envío: ${f.mode === 'retiro' ? 'retiro en el local' : t.shipping ? formatPrice(t.shipping) : 'gratis'}`,
    `*Total: ${formatPrice(t.total)}*`,
    '',
    `Entrega: ${whereLabel(f)}`,
    `Horario: ${whenLabel(f)}`,
    `Nombre: ${f.name.trim()}`,
    `Teléfono: ${f.phone.trim()}`,
    `Pago: ${payLabel(f)}`,
  )
  return lines.join('\n')
}

export const whatsappUrl = (text: string) =>
  `https://wa.me/${ORDER_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`
