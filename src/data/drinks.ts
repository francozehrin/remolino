export type Category = 'matcha' | 'cafe'
/** Agrupación de la carta (filtros) */
export type Group = 'matcha' | 'cafe' | 'frutal'

export type IngredientKey = 'leaf' | 'strawberry' | 'bean' | 'mango-cube' | 'milk' | 'coconut' | 'orange'

/** far = detrás de la palabra · mid = entre palabra y vaso · near = delante del vaso */
export type Layer = 'far' | 'mid' | 'near'

export interface Ingredient {
  src: IngredientKey
  /** posición en % del contenedor */
  x: number
  y: number
  /** tamaño en vh */
  size: number
  /** 0..1: cuánto reacciona al mouse */
  depth: number
  rotate: number
  layer: Layer
}

export interface Palette {
  bg: string
  accent: string
  text: string
  onAccent: string
}

export interface Drink {
  id: string
  /** toggle del home (Matcha = línea sin café) */
  category: Category
  group: Group
  categoryLabel: string
  name: string
  word: string
  tagline: string
  description: string
  /** texto largo para la ficha */
  story: string
  chips: string[]
  notes: string[]
  /** precio del tamaño mediano; el grande suma SIZE_EXTRA (data/options) */
  price: number
  /** leche de la casa: entera, coco (ya es vegetal) o null si no lleva leche */
  baseMilk: 'entera' | 'coco' | null
  colors: Palette
  cup: string
  ingredients: Ingredient[]
}

export const CATEGORY_LABEL: Record<Category, string> = { matcha: 'Matcha', cafe: 'Café' }
export const GROUP_LABEL: Record<Group, string> = { matcha: 'Matcha & té', cafe: 'Café', frutal: 'Frutal' }

export const ingredientSrc = (k: IngredientKey) => `/img/ing-${k}.webp`

export const cupSources = (d: Drink) => ({
  src: `/img/cup-${d.cup}.webp`,
  srcSet: `/img/cup-${d.cup}-md.webp 466w, /img/cup-${d.cup}.webp 828w`,
  md: `/img/cup-${d.cup}-md.webp`,
  sm: `/img/cup-${d.cup}-sm.webp`,
  thumb: `/img/cup-${d.cup}-thumb.webp`,
})

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)

export const MENU: Drink[] = [
  {
    id: 'classic-matcha',
    category: 'matcha',
    group: 'matcha',
    categoryLabel: 'Matcha · Iced',
    name: 'Classic Matcha',
    word: 'MATCHA',
    tagline: 'Verde que se enrosca',
    description: 'Matcha ceremonial batido a mano que se enrosca en leche fría. Fresco, cremoso, bien verde.',
    story:
      'Usamos matcha de grado ceremonial de Uji, tamizado y batido a mano con chasen en cada pedido. Lo servimos sobre leche fría para que caiga despacio y arme su remolino antes del primer sorbo.',
    chips: ['Matcha ceremonial', 'Leche', 'Hielo'],
    notes: ['Umami', 'Pasto fresco', 'Final cremoso'],
    price: 5800,
    baseMilk: 'entera',
    colors: { bg: '#C9D8A6', accent: '#3F6B2A', text: '#1E2A14', onAccent: '#FFFDF8' },
    cup: 'matcha',
    ingredients: [
      { src: 'leaf', x: 31, y: 22, size: 13, depth: 0.9, rotate: -25, layer: 'near' },
      { src: 'leaf', x: 67, y: 17, size: 8, depth: 0.3, rotate: 40, layer: 'far' },
      { src: 'milk', x: 66, y: 63, size: 16, depth: 0.7, rotate: 0, layer: 'mid' },
      { src: 'leaf', x: 37, y: 68, size: 9, depth: 0.55, rotate: 120, layer: 'mid' },
      { src: 'leaf', x: 72, y: 40, size: 11, depth: 1, rotate: -60, layer: 'near' },
    ],
  },
  {
    id: 'strawberry-matcha',
    category: 'matcha',
    group: 'matcha',
    categoryLabel: 'Matcha · Fruit',
    name: 'Strawberry Matcha',
    word: 'BERRY',
    tagline: 'Frutilla abajo, matcha arriba',
    description: 'Puré de frutilla casero, leche fría y matcha arriba. Tres capas que se mezclan al tomar.',
    story:
      'El puré lo hacemos todas las mañanas con frutillas de estación y apenas azúcar. Abajo la fruta, al medio la leche y arriba el matcha: revolvelo o tomalo por capas, como más te guste.',
    chips: ['Frutilla', 'Leche', 'Matcha'],
    notes: ['Frutal', 'Dulzor suave', 'Verde al final'],
    price: 6500,
    baseMilk: 'entera',
    colors: { bg: '#F4C6CC', accent: '#C2183A', text: '#3A0D16', onAccent: '#FFFDF8' },
    cup: 'berry',
    ingredients: [
      { src: 'strawberry', x: 30, y: 24, size: 15, depth: 0.9, rotate: -12, layer: 'near' },
      { src: 'leaf', x: 68, y: 17, size: 8, depth: 0.3, rotate: 30, layer: 'far' },
      { src: 'strawberry', x: 67, y: 62, size: 11, depth: 0.7, rotate: 18, layer: 'mid' },
      { src: 'milk', x: 36, y: 67, size: 14, depth: 0.55, rotate: 0, layer: 'mid' },
      { src: 'leaf', x: 73, y: 40, size: 9, depth: 1, rotate: -40, layer: 'near' },
    ],
  },
  {
    id: 'spanish-latte',
    category: 'cafe',
    group: 'cafe',
    categoryLabel: 'Café · Iced',
    name: 'Spanish Latte',
    word: 'LATTE',
    tagline: 'Dulce, denso, despacio',
    description: 'Espresso doble sobre leche condensada y leche fría. Dulce, intenso y con final suave.',
    story:
      'Un blend de Brasil y Colombia tostado medio, extraído doble sobre una base de leche condensada. El espresso baja en hilos oscuros y se mezcla solo: dulce sin empalagar.',
    chips: ['Espresso', 'Leche condensada', 'Leche'],
    notes: ['Caramelo', 'Cacao', 'Cuerpo denso'],
    price: 5600,
    baseMilk: 'entera',
    colors: { bg: '#EFE3D0', accent: '#8A5A3B', text: '#2B1A10', onAccent: '#FFFDF8' },
    cup: 'latte',
    ingredients: [
      { src: 'bean', x: 31, y: 22, size: 8, depth: 0.9, rotate: -20, layer: 'near' },
      { src: 'bean', x: 68, y: 16, size: 5, depth: 0.3, rotate: 40, layer: 'far' },
      { src: 'milk', x: 66, y: 63, size: 16, depth: 0.7, rotate: 0, layer: 'mid' },
      { src: 'bean', x: 37, y: 68, size: 6, depth: 0.55, rotate: 80, layer: 'mid' },
      { src: 'bean', x: 73, y: 40, size: 7, depth: 1, rotate: -35, layer: 'near' },
      { src: 'bean', x: 27, y: 46, size: 4, depth: 0.25, rotate: 10, layer: 'far' },
    ],
  },
  {
    id: 'mango',
    category: 'matcha',
    group: 'frutal',
    categoryLabel: 'Matcha bar · Frutal',
    name: 'Mango',
    word: 'MANGO',
    tagline: 'Sol en un vaso',
    description: 'Mango maduro que se arremolina en leche helada. Dorado, cremoso y sin una gota de café.',
    story:
      'Mango Tommy bien maduro, hecho puré sin colar para que conserve la textura. Lo servimos sobre leche helada y se arremolina en dorado. Ideal para las siestas de calor cordobés.',
    chips: ['Mango', 'Leche', 'Hielo'],
    notes: ['Tropical', 'Cremoso', 'Sin cafeína'],
    price: 6200,
    baseMilk: 'entera',
    colors: { bg: '#FFD98A', accent: '#E08A00', text: '#3A2400', onAccent: '#3A2400' },
    cup: 'mango',
    ingredients: [
      { src: 'mango-cube', x: 30, y: 23, size: 11, depth: 0.9, rotate: -15, layer: 'near' },
      { src: 'mango-cube', x: 69, y: 17, size: 7, depth: 0.3, rotate: 25, layer: 'far' },
      { src: 'milk', x: 66, y: 63, size: 15, depth: 0.7, rotate: 0, layer: 'mid' },
      { src: 'mango-cube', x: 37, y: 68, size: 8, depth: 0.55, rotate: 40, layer: 'mid' },
      { src: 'mango-cube', x: 73, y: 41, size: 9, depth: 1, rotate: -30, layer: 'near' },
    ],
  },
  {
    id: 'hojicha-latte',
    category: 'matcha',
    group: 'matcha',
    categoryLabel: 'Té tostado · Iced',
    name: 'Hojicha Latte',
    word: 'HOJICHA',
    tagline: 'Tostado, suave, distinto',
    description: 'Té verde tostado sobre leche fría. Notas a nuez y caramelo, poca cafeína, mucho abrazo.',
    story:
      'La hojicha es té verde japonés tostado sobre carbón: pierde amargor y gana notas a nuez y caramelo. Tiene menos cafeína que el matcha, así que va bien a cualquier hora.',
    chips: ['Hojicha', 'Leche', 'Hielo'],
    notes: ['Tostado', 'Nuez', 'Baja cafeína'],
    price: 5900,
    baseMilk: 'entera',
    colors: { bg: '#EBCBB8', accent: '#9A4A2C', text: '#2E140A', onAccent: '#FFFDF8' },
    cup: 'hojicha',
    ingredients: [
      { src: 'leaf', x: 31, y: 23, size: 12, depth: 0.9, rotate: -30, layer: 'near' },
      { src: 'leaf', x: 68, y: 16, size: 7, depth: 0.3, rotate: 50, layer: 'far' },
      { src: 'milk', x: 66, y: 63, size: 15, depth: 0.7, rotate: 0, layer: 'mid' },
      { src: 'bean', x: 37, y: 68, size: 5, depth: 0.55, rotate: 20, layer: 'mid' },
      { src: 'leaf', x: 73, y: 41, size: 10, depth: 1, rotate: -70, layer: 'near' },
    ],
  },
  {
    id: 'coconut-matcha',
    category: 'matcha',
    group: 'matcha',
    categoryLabel: 'Matcha · Plant based',
    name: 'Coconut Matcha',
    word: 'COCO',
    tagline: 'Verde pastel, playa cerca',
    description: 'Leche de coco cremosa con hilos de matcha y coco tostado arriba. 100% vegetal.',
    story:
      'Para quien no toma lácteos (o simplemente ama el coco). Batimos un matcha más suave para que no tape al coco y terminamos con escamas tostadas en el momento.',
    chips: ['Matcha', 'Leche de coco', 'Coco tostado'],
    notes: ['Coco', 'Herbal suave', 'Vegano'],
    price: 6400,
    baseMilk: 'coco',
    colors: { bg: '#DDEBDC', accent: '#2F7A5B', text: '#133024', onAccent: '#FFFDF8' },
    cup: 'coco',
    ingredients: [
      { src: 'coconut', x: 30, y: 24, size: 13, depth: 0.9, rotate: -10, layer: 'near' },
      { src: 'leaf', x: 68, y: 17, size: 7, depth: 0.3, rotate: 35, layer: 'far' },
      { src: 'coconut', x: 67, y: 62, size: 10, depth: 0.7, rotate: 160, layer: 'mid' },
      { src: 'milk', x: 36, y: 68, size: 13, depth: 0.55, rotate: 0, layer: 'mid' },
      { src: 'leaf', x: 73, y: 41, size: 9, depth: 1, rotate: -45, layer: 'near' },
    ],
  },
  {
    id: 'cold-brew-tonic',
    category: 'cafe',
    group: 'cafe',
    categoryLabel: 'Café · Sparkling',
    name: 'Cold Brew Tonic',
    word: 'TONIC',
    tagline: 'Burbujas con carácter',
    description: 'Cold brew de 18 horas sobre agua tónica y naranja. Amargo, cítrico, burbujeante.',
    story:
      'Infusionamos café de Etiopía en frío durante 18 horas y lo volcamos sobre tónica bien helada. Las burbujas levantan las notas cítricas; la rodaja de naranja hace el resto.',
    chips: ['Cold brew', 'Tónica', 'Naranja'],
    notes: ['Cítrico', 'Burbujeante', 'Sin leche'],
    price: 5900,
    baseMilk: null,
    colors: { bg: '#D3E3EC', accent: '#1E4A6B', text: '#0F2233', onAccent: '#FFFDF8' },
    cup: 'tonic',
    ingredients: [
      { src: 'orange', x: 30, y: 23, size: 12, depth: 0.9, rotate: -20, layer: 'near' },
      { src: 'bean', x: 68, y: 16, size: 5, depth: 0.3, rotate: 40, layer: 'far' },
      { src: 'orange', x: 67, y: 63, size: 10, depth: 0.7, rotate: 30, layer: 'mid' },
      { src: 'bean', x: 37, y: 68, size: 6, depth: 0.55, rotate: 80, layer: 'mid' },
      { src: 'bean', x: 73, y: 40, size: 7, depth: 1, rotate: -35, layer: 'near' },
    ],
  },
  {
    id: 'dulce-de-leche-latte',
    category: 'cafe',
    group: 'cafe',
    categoryLabel: 'Café · Iced',
    name: 'Dulce de Leche Latte',
    word: 'DULCE',
    tagline: 'El más argentino',
    description: 'Dulce de leche repostero abajo, leche fría y espresso doble. Un postre que se toma.',
    story:
      'Una cucharada generosa de dulce de leche repostero en el fondo, leche fría y espresso doble encima. Revolvé con la bombilla y encontrá el dulce en cada trago.',
    chips: ['Espresso', 'Dulce de leche', 'Leche'],
    notes: ['Dulce de leche', 'Tostado', 'Goloso'],
    price: 6100,
    baseMilk: 'entera',
    colors: { bg: '#F2D3A8', accent: '#A0561A', text: '#3B1E08', onAccent: '#FFFDF8' },
    cup: 'dulce',
    ingredients: [
      { src: 'bean', x: 31, y: 22, size: 8, depth: 0.9, rotate: -15, layer: 'near' },
      { src: 'bean', x: 68, y: 16, size: 5, depth: 0.3, rotate: 50, layer: 'far' },
      { src: 'milk', x: 66, y: 63, size: 16, depth: 0.7, rotate: 0, layer: 'mid' },
      { src: 'bean', x: 37, y: 68, size: 6, depth: 0.55, rotate: 100, layer: 'mid' },
      { src: 'bean', x: 73, y: 40, size: 7, depth: 1, rotate: -45, layer: 'near' },
    ],
  },
]

/** Carrusel del home: las 4 originales, en su orden */
export const DRINKS: Drink[] = ['classic-matcha', 'strawberry-matcha', 'spanish-latte', 'mango'].map(
  (id) => MENU.find((d) => d.id === id)!,
)

export const findDrink = (id: string) => MENU.find((d) => d.id === id)

/** Paletas de las páginas que no son una bebida */
export const PAGE_PALETTES = {
  carta: { bg: '#F6EFE2', accent: '#3F6B2A', text: '#1E2A14', onAccent: '#FFFDF8' },
  historia: { bg: '#EFE3D0', accent: '#8A5A3B', text: '#2B1A10', onAccent: '#FFFDF8' },
  locales: { bg: '#C9D8A6', accent: '#3F6B2A', text: '#1E2A14', onAccent: '#FFFDF8' },
  pedido: { bg: '#F6EFE2', accent: '#3F6B2A', text: '#1E2A14', onAccent: '#FFFDF8' },
} satisfies Record<string, Palette>
