import type { Chapter, Msg, Node, RunState, SaveFile, Settings, StoryMeta, Flags } from './types'
import { evalCond } from './conditions'
import { loadSave, writeSave, wipeSave } from './storage'
import { sfx } from './audio'

export type AppId = 'messages' | 'photos' | 'notes' | 'contacts' | 'tools' | 'settings'
export interface Banner { id: number; chatId?: string; title: string; text: string; target?: AppId }
export interface View { app: AppId | null; chatId: string | null }

const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o))

export function freshRun(meta: StoryMeta): RunState {
  const messages: Record<string, Msg[]> = {}
  let seq = 0
  for (const c of meta.chats) {
    messages[c.id] = (c.history ?? []).map(h => ({ id: 'h' + seq++, from: h.from, text: h.text, t: h.t ?? '', imageId: h.imageId, audioId: h.audioId, status: 'read' as const }))
  }
  const unread: Record<string, number> = {}
  for (const c of meta.chats) if (c.unread) unread[c.id] = c.unread
  return {
    chapter: 1, nodeId: '', flags: {}, time: meta.initial.time, battery: meta.initial.battery,
    messages, unlockedChats: meta.chats.filter(c => c.unlocked).map(c => c.id), unread,
    gallery: [...meta.initial.gallery], notes: [...meta.initial.notes], openedNotes: [], solved: [],
    availablePuzzles: [], signal: '5G', badge: {}, seq, summary: null,
  }
}

export class Engine {
  meta: StoryMeta
  save: SaveFile
  run: RunState
  chapter: Chapter | null = null
  typing: { chatId: string; from: string } | null = null
  pendingChoice: { chatId: string; options: { text: string; setFlags?: Flags; next: string; when?: string }[] } | null = null
  waiting: { chatId: string; hint?: string } | null = null
  private last: { chat: string; from: string } | null = null
  banners: Banner[] = []
  view: View = { app: null, chatId: null }
  settings: Settings
  private listeners = new Set<() => void>()
  private runId = 0
  private bannerId = 0
  private wake: (() => void) | null = null
  private chapterCache: Record<string, Chapter> = {}
  version = 0
  shake = 0
  session = 0
  base: string

  constructor(meta: StoryMeta, base: string, settings: Settings) {
    this.meta = meta; this.base = base; this.settings = settings
    this.save = loadSave(meta.id)
    this.run = this.fix(this.save.run ?? freshRun(meta))
  }
  private fix(r: RunState): RunState {
    const f = freshRun(this.meta)
    const run = { ...f, ...r }
    for (const k of Object.keys(f.messages)) run.messages[k] ??= f.messages[k]
    return run
  }

  /* ---------- store ---------- */
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  getVersion = () => this.version
  private emit() { this.version++; this.listeners.forEach(l => l()) }
  private persist() { this.save.run = this.run; writeSave(this.meta.id, this.save) }
  setSettings(s: Settings) { this.settings = s; this.emit() }

  get hasSave() { return !!this.save.run }
  get ms() { return this.settings.fast ? 0.1 : 1 }

  /* ---------- ciclo ---------- */
  async loadChapter(n: number): Promise<Chapter> {
    const ref = this.meta.chapters[n - 1]
    if (!this.chapterCache[ref.file]) {
      const r = await fetch(`${this.base}/${ref.file}`)
      if (!r.ok) throw new Error('No se pudo cargar ' + ref.file)
      this.chapterCache[ref.file] = await r.json()
    }
    return this.chapterCache[ref.file]
  }

  async start(mode: 'resume' | 'new' = 'resume') {
    this.stop()
    const tok = this.runId
    if (mode === 'new' || !this.save.run) {
      const run = freshRun(this.meta)
      const ch = await this.loadChapter(1)
      if (tok !== this.runId) return
      this.run = run; this.chapter = ch
      this.run.nodeId = ch.start
      this.persist()
    } else {
      const run = this.fix(this.save.run)
      const ch = await this.loadChapter(run.chapter)
      if (tok !== this.runId) return
      this.run = run; this.chapter = ch
    }
    this.session++
    this.emit()
    void this.loop()
  }

  stop() { this.runId++; this.typing = null; this.pendingChoice = null; this.waiting = null; this.last = null; this.wake?.(); this.wake = null }

  /** Reinicia desde el inicio del capítulo n con la ruta previa (p. ej. 'A', 'AB') */
  async restartAt(chapter: number, route: string) {
    if (chapter === 1) { await this.start('new'); return }
    const snap = this.save.snapshots[`${chapter}:${route}`]
    if (!snap) return
    this.stop()
    const tok = this.runId
    const ch = await this.loadChapter(chapter)
    if (tok !== this.runId) return
    this.run = this.fix(clone(snap)); this.chapter = ch
    this.run.summary = null
    this.session++
    this.persist(); this.emit()
    void this.loop()
  }

  resetAll() { this.stop(); wipeSave(this.meta.id); this.save = { run: null, snapshots: {}, endings: [], branches: [] } }

  private sleep(ms: number): Promise<boolean> {
    const id = this.runId
    return new Promise(res => {
      const t = window.setTimeout(() => { this.wake = null; res(id === this.runId) }, ms * this.ms)
      this.wake = () => { clearTimeout(t); res(false) }
    })
  }
  private waitFor(): Promise<boolean> {
    const id = this.runId
    return new Promise(res => { this.wake = () => { this.wake = null; res(id === this.runId) } })
  }
  private resolveWait() { const w = this.wake; this.wake = null; w?.() }

  private fmtTime() { return this.run.time }
  private push(chatId: string, m: Omit<Msg, 'id' | 't'>) {
    const msg: Msg = { id: 'm' + this.run.seq++, t: this.fmtTime(), ...m }
    ;(this.run.messages[chatId] ??= []).push(msg)
    return msg
  }
  private notify(b: Omit<Banner, 'id'>) {
    const nb = { ...b, id: ++this.bannerId }
    // un solo aviso por chat: el nuevo sustituye al anterior
    const keep = this.banners.filter(x => !(b.chatId && x.chatId === b.chatId) && !(!b.chatId && x.title === b.title))
    this.banners = [...keep, nb].slice(-2)
    this.emit()
    window.setTimeout(() => { this.banners = this.banners.filter(x => x.id !== nb.id); this.emit() }, 5200)
  }
  dismissBanner(id: number) { this.banners = this.banners.filter(b => b.id !== id); this.emit() }

  private charName(id: string) { return this.meta.characters.find(c => c.id === id)?.name ?? id }
  private chatTitle(id: string) { return this.meta.chats.find(c => c.id === id)?.title ?? id }

  private isOpen(chatId: string) { return this.view.app === 'messages' && this.view.chatId === chatId }
  /** Parpadeo de cobertura: 5G → 3G → sin servicio → 5G (Sombra interfiere la señal) */
  signalGlitch() {
    const seq: [string, number][] = [['3G', 0], ['Sin servicio', 1400], ['3G', 3600], ['5G', 4800]]
    for (const [sg, t] of seq) window.setTimeout(() => { this.run.signal = sg; this.emit() }, t * this.ms)
  }
  presenceOf(charId: string): string {
    if (this.typing?.from === charId) return 'escribiendo…'
    const unlocked = (c: string) => this.run.unlockedChats.includes(c)
    if (this.run.signal === 'Sin servicio' && ['mateo', 'elena', 'clara'].includes(charId)) return 'sin conexión'
    switch (charId) {
      case 'clara': return unlocked('clara') ? 'en línea · terminal temporal' : 'últ. vez hoy a las 03:14'
      case 'mama': return 'últ. vez hoy a las 01:10'
      case 'marta': return 'últ. vez hoy a las 05:02'
      case 'casero': return 'últ. vez hoy a las 04:30'
      case 'sombra': return this.run.chapter >= 3 ? 'en línea · rastreando' : 'en línea'
      case 'mateo': return this.run.chapter >= 3 && this.run.flags.cap1 === 'B' ? 'en línea · desconfía' : 'en línea'
      default: return 'en línea'
    }
  }
  private rnd(a: number, b: number) { return a + Math.random() * (b - a) }

  setView(v: View) {
    this.view = v
    if (v.app === 'messages' && v.chatId && this.run.unread[v.chatId]) { this.run.unread[v.chatId] = 0; this.persist() }
    if ((v.app === 'photos' || v.app === 'notes') && this.run.badge[v.app]) { this.run.badge[v.app] = 0; this.persist() }
    this.emit()
  }
  get toolsBadge() { return this.run.availablePuzzles.filter(p => !this.run.solved.includes(p)).length }

  private async loop() {
    const id = this.runId
    const alive = () => id === this.runId
    while (alive()) {
      const ch = this.chapter!
      const node: Node | undefined = ch.nodes[this.run.nodeId]
      if (!node) { console.error('Nodo inexistente', this.run.nodeId); return }
      const adv = (next?: string) => { if (next) { this.run.nodeId = next; this.persist() } }
      switch (node.type) {
        case 'message': {
          if (!this.run.unlockedChats.includes(node.chatId)) this.run.unlockedChats.push(node.chatId)
          const incoming = node.senderId !== 'me'
          // cadencia natural: pausa de lectura, más larga si cambia de chat (nunca ráfagas simultáneas)
          let delay = node.delayMs
          if (delay === undefined) {
            const l = this.last
            delay = l && l.chat === node.chatId && l.from === node.senderId ? this.rnd(600, 1100) : l && l.chat !== node.chatId ? this.rnd(1900, 2600) : this.rnd(1000, 1500)
          }
          if (!(await this.sleep(delay)) || !alive()) return
          if (incoming && !node.audioId) {
            this.typing = { chatId: node.chatId, from: node.senderId }; this.emit()
            const typing = node.typingMs ?? Math.min(3200, Math.max(900, node.text.length * 45))
            if (!(await this.sleep(typing)) || !alive()) return
            this.typing = null
          }
          this.push(node.chatId, { from: node.senderId, text: node.text, imageId: node.imageId, audioId: node.audioId, status: incoming ? undefined : 'read' })
          if (incoming) {
            this.last = { chat: node.chatId, from: node.senderId }
            sfx.message()
            if (!this.isOpen(node.chatId)) {
              this.run.unread[node.chatId] = (this.run.unread[node.chatId] ?? 0) + 1
              this.notify({ chatId: node.chatId, title: this.chatTitle(node.chatId) + (['grupo_amigos', 'redaccion'].includes(node.chatId) ? ' · ' + this.charName(node.senderId) : ''), text: node.audioId ? '🎙 Nota de voz' : node.imageId ? '📷 Imagen' : node.text, target: 'messages' })
            }
          }
          adv(node.next); this.emit(); break
        }
        case 'choice': {
          const vis = node.options.filter(o => !o.when || evalCond(o.when, this.run.flags))
          this.pendingChoice = { chatId: node.chatId, options: vis.length ? vis : node.options }
          if (!this.isOpen(node.chatId)) {
            this.run.unread[node.chatId] = (this.run.unread[node.chatId] ?? 0) + 1
            this.notify({ chatId: node.chatId, title: this.chatTitle(node.chatId), text: 'Tienes que responder…', target: 'messages' })
          }
          this.emit(); this.persist()
          if (!(await this.waitFor()) || !alive()) return
          if (!(await this.sleep(700)) || !alive()) return // ✓✓ leído → luego «escribiendo…»
          break
        }
        case 'ambient': {
          // Micro-evento de vida del teléfono: no bloquea ni interrumpe el turno del jugador
          const n = node
          const deliver = () => {
            if (!alive()) return
            if (this.pendingChoice || this.typing) { window.setTimeout(deliver, 2500); return }
            if (!this.run.unlockedChats.includes(n.chatId)) this.run.unlockedChats.push(n.chatId)
            this.push(n.chatId, { from: n.senderId, text: n.text }); sfx.message()
            if (!this.isOpen(n.chatId)) { this.run.unread[n.chatId] = (this.run.unread[n.chatId] ?? 0) + 1; this.notify({ chatId: n.chatId, title: this.chatTitle(n.chatId), text: n.text, target: 'messages' }) }
            this.persist(); this.emit()
          }
          window.setTimeout(deliver, n.afterMs * this.ms)
          adv(n.next); break
        }
        case 'waitFor': {
          while (!evalCond(node.expr, this.run.flags)) {
            this.waiting = { chatId: node.chatId, hint: node.hint }; this.emit()
            if (!(await this.waitFor()) || !alive()) return
          }
          this.waiting = null; adv(node.next); this.emit(); break
        }
        case 'condition': {
          adv(evalCond(node.expr, this.run.flags) ? node.then : node.else); break
        }
        case 'unlockChat': {
          if (!this.run.unlockedChats.includes(node.chatId)) this.run.unlockedChats.push(node.chatId)
          sfx.alert()
          this.notify({ chatId: node.chatId, title: 'Mensajes · nuevo chat', text: node.text ?? this.chatTitle(node.chatId), target: 'messages' })
          if (!(await this.sleep(1200)) || !alive()) return
          adv(node.next); this.emit(); break
        }
        case 'unlockGallery': {
          if (!this.run.gallery.includes(node.imageId)) { this.run.gallery.push(node.imageId); this.run.badge.photos = (this.run.badge.photos ?? 0) + 1 }
          sfx.message()
          this.notify({ title: 'Fotos', text: 'Nuevo documento: ' + (this.meta.images.find(i => i.id === node.imageId)?.title ?? ''), target: 'photos' })
          if (!(await this.sleep(1200)) || !alive()) return
          adv(node.next); this.emit(); break
        }
        case 'unlockNote': {
          if (!this.run.notes.includes(node.noteId)) { this.run.notes.push(node.noteId); this.run.badge.notes = (this.run.badge.notes ?? 0) + 1 }
          this.notify({ title: 'Notas', text: 'Nueva nota: ' + (this.meta.notes.find(n => n.id === node.noteId)?.title ?? ''), target: 'notes' })
          if (!(await this.sleep(1200)) || !alive()) return
          adv(node.next); this.emit(); break
        }
        case 'triggerPuzzle': {
          // Ya no bloquea: solo habilita la herramienta en la app «Herramientas»
          const pz = this.meta.puzzles.find(p => p.id === node.puzzleId)!
          if (!this.run.availablePuzzles.includes(pz.id)) {
            this.run.availablePuzzles.push(pz.id)
            if (!this.run.solved.includes(pz.id)) { sfx.alert(); this.notify({ title: 'Herramientas', text: 'Disponible: ' + pz.title, target: 'tools' }) }
          }
          if (!(await this.sleep(900)) || !alive()) return
          adv(node.next); this.emit(); break
        }
        case 'systemEvent': {
          if (!(await this.sleep(node.delayMs ?? 700)) || !alive()) return
          if (node.time) this.run.time = node.time
          if (node.battery !== undefined) {
            const old = this.run.battery; this.run.battery = node.battery
            for (const t of [20, 10, 5]) if (old > t && node.battery <= t) { this.shake++; sfx.alert(); this.notify({ title: '🔋 Batería baja', text: `Queda el ${t}%. Conecta el cargador.`, target: undefined }) }
          }
          if (node.signal) this.run.signal = node.signal
          if (node.glitch) this.signalGlitch()
          if (node.shake) this.shake++
          if (node.setFlags) Object.assign(this.run.flags, node.setFlags)
          if (node.text) this.push(node.chatId ?? 'mateo', { from: 'system', text: node.text, system: true })
          if (node.alert) { sfx.alert(); this.shake++; this.notify({ title: '⚠ Sistema', text: node.alert }) }
          adv(node.next); this.emit(); break
        }
        case 'chapterEnd': {
          const n = node.chapter
          const f = this.run.flags
          const route = [f.cap1, f.cap2, f.cap3].slice(0, n).join('')
          let ending: string | undefined
          if (node.ending) {
            ending = route
            if (!this.save.endings.includes(ending)) this.save.endings.push(ending)
          } else if (!this.save.branches.includes(`${n}:${route}`)) this.save.branches.push(`${n}:${route}`)
          this.run.summary = { chapter: n, lines: node.summary, branch: route, ending }
          if (!node.ending) {
            const snap = clone(this.run)
            snap.chapter = n + 1; snap.summary = null
            const next = await this.loadChapter(n + 1)
            snap.nodeId = next.start
            this.save.snapshots[`${n + 1}:${route}`] = snap
          }
          this.persist(); this.emit(); return
        }
      }
    }
  }

  /* ---------- acciones del jugador ---------- */
  choose(i: number) {
    const pc = this.pendingChoice; if (!pc) return
    const o = pc.options[i]
    this.pendingChoice = null; this.last = null
    const m = this.push(pc.chatId, { from: 'me', text: o.text, status: 'sent' }); sfx.send()
    window.setTimeout(() => { m.status = 'read'; this.persist(); this.emit() }, 500 * this.ms)
    if (o.setFlags) Object.assign(this.run.flags, o.setFlags)
    this.run.nodeId = o.next
    this.persist(); this.emit(); this.resolveWait()
  }

  solvePuzzle(id: string) {
    if (this.run.solved.includes(id)) return
    this.run.solved.push(id)
    const pz = this.meta.puzzles.find(p => p.id === id)!
    this.run.flags[pz.flag] = true
    for (const n of this.meta.notes) if (n.puzzleId === id && !this.run.openedNotes.includes(n.id)) this.run.openedNotes.push(n.id)
    if (pz.rewardNote && !this.run.notes.includes(pz.rewardNote)) { this.run.notes.push(pz.rewardNote); this.run.badge.notes = (this.run.badge.notes ?? 0) + 1 }
    sfx.ok()
    this.notify({ title: '🔎 Pista descubierta', text: pz.found ?? pz.title, target: pz.rewardNote ? 'notes' : 'messages', chatId: undefined })
    this.persist(); this.emit(); this.resolveWait()
  }
  openNote(id: string) { if (!this.run.openedNotes.includes(id)) { this.run.openedNotes.push(id); this.persist(); this.emit() } }

  /** Continuar tras la pantalla de resumen */
  async continueAfterSummary() {
    const s = this.run.summary; if (!s) return
    if (s.ending) { this.run.summary = null; this.persist(); this.emit(); return }
    const key = `${s.chapter + 1}:${s.branch}`
    await this.restartAt(s.chapter + 1, s.branch)
    void key
  }
  exitSummaryToHub() { this.run.summary = null; this.persist(); this.emit() }

  /* ---------- helpers para la UI ---------- */
  statusOf(charId: string): string {
    const c = this.meta.characters.find(x => x.id === charId); if (!c) return ''
    for (const s of c.statuses ?? []) { try { if (evalCond(s.when, this.run.flags)) return s.text } catch { /* */ } }
    return c.status
  }

  /* ---------- modo dev ---------- */
  devSolvePending() { const p = this.run.availablePuzzles.find(x => !this.run.solved.includes(x)); if (p) this.solvePuzzle(p) }
  devSkipChapter() {
    const n = this.run.chapter
    const k = 'cap' + n
    if (!this.run.flags[k]) this.run.flags[k] = 'A'
    if (n > 1 && !this.run.flags['cap1']) this.run.flags['cap1'] = 'A'
    if (n > 2 && !this.run.flags['cap2']) this.run.flags['cap2'] = 'A'
    const ch = this.chapter!
    const end = Object.entries(ch.nodes).find(([, v]) => v.type === 'chapterEnd' && (n < 3 || true))
    if (!end) return
    // En el cap.3 saltamos al final correspondiente a las flags
    let target = end[0]
    if (n === 3) {
      const code = `${this.run.flags.cap1}${this.run.flags.cap2}${this.run.flags.cap3}`
      target = ch.nodes['end_' + code] ? 'end_' + code : target
    }
    this.stop(); this.run.nodeId = target; this.persist(); this.emit(); void this.loop()
  }
  devSetFlag(k: string, v: string) { this.run.flags[k] = v; this.persist(); this.emit(); this.resolveWait() }
}
