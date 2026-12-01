import { writeFileSync, mkdirSync } from 'node:fs'
import { meta } from './meta.mjs'
import { index } from './index.mjs'
import { cap1 } from './cap1.mjs'
import { cap2 } from './cap2.mjs'
import { cap3 } from './cap3.mjs'

const out = new URL('../public/stories/', import.meta.url)
mkdirSync(new URL('caso-01/', out), { recursive: true })
const w = (p, o) => writeFileSync(new URL(p, out), JSON.stringify(o, null, 1) + '\n')
w('index.json', index)
w('caso-01/meta.json', meta)
for (const [n, f] of [[1, cap1], [2, cap2], [3, cap3]]) {
  const ch = f()
  w(`caso-01/cap${n}.json`, ch)
  console.log(`cap${n}: ${Object.keys(ch.nodes).length} nodos`)
}
