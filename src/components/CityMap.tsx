import { motion } from 'motion/react'
import type { Local } from '../data/locales'

/** Río Suquía: cruza la ciudad de oeste a este, al norte del centro */
const RIVER = 'M0 238 C 70 214, 140 188, 215 200 C 285 212, 320 176, 395 168 C 465 160, 525 196, 600 182'
/** La Cañada: el arroyo encauzado que baja al río entre Güemes y el centro */
const CANADA = 'M336 186 C 334 260, 330 330, 322 500'
const AVENUES = [
  { d: 'M0 262 C 120 250, 250 240, 372 232', name: 'Av. Colón', main: true },
  { d: 'M372 232 C 376 320, 382 410, 392 500', name: 'Av. Vélez Sarsfield', main: true },
  { d: 'M140 296 C 260 288, 400 286, 540 296', name: 'Bv. San Juan', main: true },
  { d: 'M232 204 C 180 150, 120 90, 54 20', name: 'Av. Rafael Núñez', main: true },
  { d: 'M384 288 C 420 318, 450 344, 486 372', name: 'Av. H. Yrigoyen' },
  { d: 'M210 300 C 150 340, 80 380, 0 418', name: 'Av. Fuerza Aérea' },
  { d: 'M420 252 C 480 268, 540 290, 600 318', name: 'Av. Sabattini' },
  { d: 'M372 232 C 380 160, 390 90, 402 0', name: 'Av. Castro Barros' },
  { d: 'M0 360 C 130 380, 260 404, 400 430', name: '' },
]
const BARRIOS = [
  { name: 'CENTRO', x: 446, y: 214 },
  { name: 'ALBERDI', x: 200, y: 280 },
  { name: 'ALTA CÓRDOBA', x: 470, y: 112 },
  { name: 'GENERAL PAZ', x: 530, y: 252 },
  { name: 'URCA', x: 70, y: 168 },
  { name: 'BARRIO JARDÍN', x: 470, y: 478 },
]

/** Mapa estilizado (no a escala) de Córdoba capital con los tres locales. */
export function CityMap({
  locales,
  active,
  onSelect,
}: {
  locales: Local[]
  active: string
  onSelect: (id: string) => void
}) {
  return (
    <div className="city-map">
      <svg viewBox="0 0 600 500" role="img" aria-label="Mapa ilustrado de Córdoba con los locales de Remolino">
        <rect width="600" height="500" className="map-land" />
        {/* parques: Sarmiento, plaza San Martín, Las Heras */}
        <path className="map-park" d="M450 372 C 480 348, 540 356, 556 392 C 570 428, 530 452, 492 444 C 458 436, 428 398, 450 372 Z" />
        <circle className="map-park" cx="384" cy="222" r="11" />
        <path className="map-park" d="M300 150 C 322 140, 352 146, 350 162 C 348 174, 318 176, 304 168 Z" />
        {/* avenidas */}
        {AVENUES.map((a, i) => (
          <path key={i} d={a.d} className={`map-ave ${a.main ? 'is-main' : ''}`} />
        ))}
        {/* agua */}
        <path className="map-water map-canal" d={CANADA} />
        <path className="map-water" d={RIVER} />
        <path className="map-water-shine" d={RIVER} />
        <text className="map-river-label" x="470" y="150" transform="rotate(-6 470 150)">
          Río Suquía
        </text>
        <text className="map-canal-label" x="318" y="470" transform="rotate(-88 318 470)">
          La Cañada
        </text>
        <text className="map-park-label" x="500" y="402" textAnchor="middle">
          P. Sarmiento
        </text>
        {BARRIOS.map((b) => (
          <text key={b.name} className="map-barrio" x={b.x} y={b.y} textAnchor="middle">
            {b.name}
          </text>
        ))}
      </svg>

      {locales.map((l, i) => {
        const on = l.id === active
        return (
          <button
            key={l.id}
            type="button"
            className={`map-pin ${on ? 'is-on' : ''}`}
            style={{ left: `${l.pin.x}%`, top: `${l.pin.y}%` }}
            aria-label={`${i + 1} ${l.barrio}`}
            aria-pressed={on}
            onClick={() => onSelect(l.id)}
          >
            {on && (
              <motion.span
                className="map-pin-ring"
                aria-hidden="true"
                initial={{ scale: 0.4, opacity: 0.9 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <span className="map-pin-drop" aria-hidden="true">
              <span>{i + 1}</span>
            </span>
            <span className="map-pin-label" aria-hidden="true">
              {l.barrio}
            </span>
          </button>
        )
      })}
      <p className="map-note">Mapa ilustrativo, no a escala.</p>
    </div>
  )
}
