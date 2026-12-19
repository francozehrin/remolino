import fs from 'node:fs'

/** Cada corrida arranca con el inventario vacío. */
export default function globalSetup() {
  fs.mkdirSync('qa/results', { recursive: true })
  fs.writeFileSync('qa/results/rows.jsonl', '')
}
