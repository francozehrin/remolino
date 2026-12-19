import fs from 'node:fs'
import { test as base, expect, type BrowserContext, type Page, type TestInfo } from '@playwright/test'

export { expect }

/** Fila del inventario de controles (QA-BOTONES.md). */
export interface Row {
  project: string
  route: string
  element: string
  expected: string
  status: 'ok' | 'fail' | 'skip'
  note: string
}

/**
 * Único aviso tolerado: WebKit avisa "preloaded ... but not used within a few seconds" cuando la máquina está tan cargada
 * (6 navegadores con WebGL en paralelo) que un chunk precargado tarda en evaluarse. Medido: sin carga no aparece y cada
 * chunk se descarga una sola vez en los 3 motores (no es una doble descarga como la de las fuentes).
 */
const TOLERATED = /was preloaded using link preload but not used within a few seconds/
const ABORTED = /ERR_ABORTED|NS_BINDING_ABORTED|cancelled|Load request cancelled|NS_ERROR_ABORT/i
/** Externos: se interceptan para poder hacer clic sin salir a internet. */
const EXTERNAL = /^https:\/\/(wa\.me|(www\.)?instagram\.com|www\.google\.com\/maps)\//

export const DRINKS_HOME = ['Classic Matcha', 'Strawberry Matcha', 'Spanish Latte', 'Mango']
export const isMobile = (info: TestInfo) => info.project.name.endsWith('-390')
export const engine = (info: TestInfo) => info.project.name.split('-')[0] as 'chromium' | 'firefox' | 'webkit'

/** Texto de precio normalizado: "$ 82.000" (sin espacios duros). */
export const norm = (s: string | null | undefined) => (s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
export const money = (n: number) => '$ ' + n.toLocaleString('es-AR')
export const digits = (s: string | null | undefined) => Number((s ?? '').replace(/[^\d]/g, ''))

type Fixtures = {
  /** false = no marca la intro como vista (solo el test de la intro) */
  skipIntro: boolean
  /** carrito inicial en localStorage */
  seedCart: unknown[] | null
  problems: string[]
  qa: QA
}

export class QA {
  rows: Row[] = []
  constructor(
    private info: TestInfo,
    private page: Page,
  ) {}

  /** Ejecuta un chequeo, lo registra en el inventario y sigue aunque falle (el test falla al final). */
  async item(route: string, element: string, expected: string, fn: () => Promise<unknown>) {
    let status: Row['status'] = 'ok'
    let note = ''
    try {
      const r = await fn()
      if (typeof r === 'string' && r.startsWith('SKIP:')) {
        status = 'skip'
        note = r.slice(5).trim()
      }
    } catch (e) {
      status = 'fail'
      note = String((e as Error).message ?? e).split('\n').filter(Boolean).slice(0, 3).join(' ').slice(0, 220)
    }
    this.rows.push({ project: this.info.project.name, route, element, expected, status, note })
    return status === 'ok'
  }

  failures() {
    return this.rows.filter((r) => r.status === 'fail').map((r) => `${r.route} · ${r.element}: ${r.note}`)
  }

  /** Espera a que termine la ola de transición entre páginas. */
  settle(ms = 900) {
    return this.page.waitForTimeout(ms)
  }
}

function watch(p: Page, problems: string[]) {
  const where = () => {
    try {
      return new URL(p.url()).pathname
    } catch {
      return p.url()
    }
  }
  // la consola de las pestañas externas simuladas (WebKit avisa "quirks" de Instagram/Maps) no es del sitio
  const ours = () => p.url().startsWith('http://localhost')
  p.on('console', (m) => {
    if (!ours() || TOLERATED.test(m.text())) return
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`[consola ${m.type()} ${where()}] ${m.text().slice(0, 200)}`)
  })
  p.on('pageerror', (e) => problems.push(`[pageerror ${where()}] ${e.message.slice(0, 200)}`))
  p.on('requestfailed', (r) => {
    const err = r.failure()?.errorText ?? ''
    if (!ABORTED.test(err)) problems.push(`[request fallido] ${r.url()} — ${err}`)
  })
  p.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith('http://localhost')) problems.push(`[HTTP ${r.status()}] ${r.url()}`)
  })
}

export const test = base.extend<Fixtures>({
  skipIntro: [true, { option: true }],
  seedCart: [null, { option: true }],
  // oxlint-disable-next-line no-empty-pattern -- Playwright exige desestructurar el primer argumento del fixture
  problems: async ({}, use) => use([]),
  context: async ({ context, skipIntro, seedCart, problems }, use) => {
    // solo en el sitio: en about:blank y en las pestañas externas simuladas el storage está bloqueado
    if (skipIntro) await context.addInitScript(() => location.hostname === 'localhost' && sessionStorage.setItem('remolino:intro-visto', '1'))
    if (seedCart)
      await context.addInitScript(
        (cart) => location.hostname === 'localhost' && localStorage.getItem('remolino:carrito') === null && localStorage.setItem('remolino:carrito', cart),
        JSON.stringify(seedCart),
      )
    await context.route(EXTERNAL, (r) =>
      r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>externo</title>' }),
    )
    context.on('page', (p) => watch(p, problems))
    await use(context)
  },
  qa: async ({ page, problems }, use, info) => {
    const qa = new QA(info, page)
    await use(qa)
    fs.appendFileSync('qa/results/rows.jsonl', qa.rows.map((r) => JSON.stringify(r)).join('\n') + (qa.rows.length ? '\n' : ''))
    expect(qa.failures(), 'chequeos del inventario').toEqual([])
    expect(problems, 'consola sin errores ni avisos y sin requests fallidos').toEqual([])
  },
})

/** Abre una página nueva (otra pestaña) con el mismo guardián de consola. */
export async function newTab(context: BrowserContext, url: string) {
  const p = await context.newPage()
  await p.goto(url, { waitUntil: 'networkidle' })
  return p
}

/** Tab "como Safari": en WebKit, Tab solo recorre campos; Alt+Tab incluye links y botones. */
export const tabKey = (info: TestInfo) => (engine(info) === 'webkit' ? 'Alt+Tab' : 'Tab')
