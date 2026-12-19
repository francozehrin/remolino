import { defineConfig } from '@playwright/test'

/** En Chromium, GL por GPU: el headless liviano usa GL por software y avisa "GPU stall due to ReadPixels". */
const GPU = ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist']
const desktop = { width: 1440, height: 900 }
const mobile = { width: 390, height: 844 }

/**
 * QA funcional: `npm run qa` (compila, levanta `vite preview` y corre qa/funcional.spec.ts).
 * Resultados por control en qa/results/rows.jsonl → `node qa/inventario.mjs` arma QA-BOTONES.md.
 */
export default defineConfig({
  testDir: './qa',
  testMatch: /.*\.spec\.ts$/,
  outputDir: './qa/results/artifacts',
  globalSetup: './qa/global-setup.ts',
  fullyParallel: true,
  workers: 4, // con 6 navegadores a la vez (WebGL) la máquina se satura y aparecen timeouts que no son del sitio
  retries: 0,
  timeout: 180_000,
  expect: { timeout: 6_000 },
  reporter: [['list'], ['json', { outputFile: 'qa/results/report.json' }]],
  use: {
    baseURL: 'http://localhost:4173',
    actionTimeout: 10_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false, // cada corrida compila y levanta su propio preview (y lo frena al terminar)
    timeout: 120_000,
  },
  projects: [
    { name: 'chromium-1440', use: { browserName: 'chromium', viewport: desktop, launchOptions: { args: GPU } } },
    { name: 'firefox-1440', use: { browserName: 'firefox', viewport: desktop } },
    { name: 'webkit-1440', use: { browserName: 'webkit', viewport: desktop } },
    {
      name: 'chromium-390',
      use: { browserName: 'chromium', viewport: mobile, hasTouch: true, isMobile: true, launchOptions: { args: GPU } },
    },
    // Firefox no soporta isMobile en Playwright: viewport angosto + touch
    { name: 'firefox-390', use: { browserName: 'firefox', viewport: mobile, hasTouch: true } },
    { name: 'webkit-390', use: { browserName: 'webkit', viewport: mobile, hasTouch: true, isMobile: true } },
  ],
})
