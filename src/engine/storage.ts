import type { SaveFile, Settings } from './types'

const k = (id: string) => `foundphone.save.${id}.v2`
const SK = 'foundphone.settings.v1'

export function loadSave(id: string): SaveFile {
  try {
    const raw = localStorage.getItem(k(id))
    if (raw) return JSON.parse(raw) as SaveFile
  } catch { /* ignore */ }
  return { run: null, snapshots: {}, endings: [], branches: [] }
}
export function writeSave(id: string, s: SaveFile) {
  try { localStorage.setItem(k(id), JSON.stringify(s)) } catch { /* ignore */ }
}
export function wipeSave(id: string) { try { localStorage.removeItem(k(id)) } catch { /* ignore */ } }

const defaults: Settings = { dev: false, fast: false, inspector: false, sound: true }
export function loadSettings(): Settings {
  try { const r = localStorage.getItem(SK); if (r) return { ...defaults, ...JSON.parse(r) } } catch { /* ignore */ }
  return { ...defaults }
}
export function saveSettings(s: Settings) { try { localStorage.setItem(SK, JSON.stringify(s)) } catch { /* ignore */ } }
