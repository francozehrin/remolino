export interface Hours {
  /** 0 = domingo … 6 = sábado */
  days: number[]
  open: string
  close: string
}

export interface Local {
  id: string
  barrio: string
  nickname: string
  address: string
  hours: Hours[]
  hoursLabel: { days: string; time: string }[]
  features: string[]
  /** posición del pin en % del mapa */
  pin: { x: number; y: number }
}

export const LOCALES: Local[] = [
  {
    id: 'nueva-cordoba',
    barrio: 'Nueva Córdoba',
    nickname: 'La de la facu',
    address: 'Obispo Trejo 1170',
    hours: [
      { days: [1, 2, 3, 4, 5], open: '08:00', close: '21:00' },
      { days: [6, 0], open: '10:00', close: '21:00' },
    ],
    hoursLabel: [
      { days: 'Lun a vie', time: '8 a 21 h' },
      { days: 'Sáb y dom', time: '10 a 21 h' },
    ],
    features: ['Mesas para estudiar', 'Wifi', 'Barra de matcha'],
    pin: { x: 70, y: 64 },
  },
  {
    id: 'guemes',
    barrio: 'Güemes',
    nickname: 'La primera',
    address: 'Belgrano 812',
    hours: [
      { days: [1, 2, 3, 4, 5], open: '08:00', close: '20:00' },
      { days: [6, 0], open: '10:00', close: '21:00' },
    ],
    hoursLabel: [
      { days: 'Lun a vie', time: '8 a 20 h' },
      { days: 'Sáb y dom', time: '10 a 21 h' },
    ],
    features: ['Casona con patio', 'Feria los findes', 'Pet friendly'],
    pin: { x: 45, y: 68 },
  },
  {
    id: 'cerro-de-las-rosas',
    barrio: 'Cerro de las Rosas',
    nickname: 'La express',
    address: 'Av. Rafael Núñez 4620',
    hours: [
      { days: [1, 2, 3, 4, 5], open: '07:30', close: '20:00' },
      { days: [6], open: '09:00', close: '20:00' },
    ],
    hoursLabel: [
      { days: 'Lun a vie', time: '7:30 a 20 h' },
      { days: 'Sábados', time: '9 a 20 h' },
      { days: 'Domingos', time: 'Cerrado' },
    ],
    features: ['Take away', 'Estacionamiento', 'Leches vegetales'],
    pin: { x: 26, y: 22 },
  },
]

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** Hora actual en Córdoba, sin importar la zona del visitante. */
export function nowInCordoba(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Cordoba',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

export function openStatus(l: Local, date = new Date()) {
  const { day, minutes } = nowInCordoba(date)
  const today = l.hours.find((h) => h.days.includes(day))
  if (today && minutes >= toMin(today.open) && minutes < toMin(today.close)) {
    return { open: true, label: `Abierto · cierra ${today.close.replace(/^0/, '')} h` }
  }
  if (today && minutes < toMin(today.open)) {
    return { open: false, label: `Cerrado · abre ${today.open.replace(/^0/, '')} h` }
  }
  for (let k = 1; k <= 7; k++) {
    const d = (day + k) % 7
    const h = l.hours.find((x) => x.days.includes(d))
    if (h) {
      const when = k === 1 ? 'mañana' : ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d]
      return { open: false, label: `Cerrado · abre ${when} ${h.open.replace(/^0/, '')} h` }
    }
  }
  return { open: false, label: 'Cerrado' }
}

export const directionsUrl = (l: Local) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${l.address}, ${l.barrio}, Córdoba, Argentina`)}`
