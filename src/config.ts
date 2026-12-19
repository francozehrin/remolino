/** Número de demo: no pertenece a nadie. El real va en VITE_WHATSAPP_NUMBER (ver .env.example). */
const DEMO_WHATSAPP = '5493510000000'

/** Solo dígitos: wa.me no acepta +, espacios ni guiones. */
const envNumber = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '')

/** Configuración del pedido: número de WhatsApp y montos de envío. */
export const ORDER_CONFIG = {
  /** formato internacional, sin + ni espacios (wa.me/<número>) */
  whatsappNumber: envNumber.length >= 8 ? envNumber : DEMO_WHATSAPP,
  deliveryFee: 1500,
  /** subtotal desde el que el envío es gratis */
  freeDeliveryFrom: 20000,
  noteMaxLength: 120,
  maxQty: 20,
  /** demora mínima para programar un horario, en minutos */
  scheduleLeadMin: 30,
  /** el delivery sale de esta barra (usa su horario) */
  deliveryFromLocal: 'nueva-cordoba',
} as const
