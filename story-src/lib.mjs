// Pequeño DSL de autoría: genera los JSON de capítulo (nodos de estado) del motor.
export class Ch {
  constructor(id, title, prefix) { this.id = id; this.title = title; this.p = prefix; this.nodes = {}; this.n = 0; this.tails = []; this.start = null }
  _id() { return `${this.p}${++this.n}` }
  _add(node, id) {
    id = id || this._id()
    if (this.nodes[id]) throw new Error('id duplicado ' + id)
    this.nodes[id] = node
    if (!this.start) this.start = id
    for (const t of this.tails) t(id)
    this.tails = [nid => { node.next = nid }]
    return id
  }
  msg(chat, from, text, o = {}) {
    // La cadencia (escribiendo… ≈45 ms/carácter, pausas de lectura) la calcula el motor; d/t solo para forzarla.
    const n = { type: 'message', chatId: chat, senderId: from, text }
    if (o.d !== undefined) n.delayMs = o.d
    if (o.t !== undefined) n.typingMs = o.t
    if (o.img) n.imageId = o.img
    if (o.aud) n.audioId = o.aud
    return this._add(n)
  }
  sys(o) { return this._add({ type: 'systemEvent', ...o }) }
  /** Vida ambiental: mensaje tardío NO bloqueante tras afterMs (ms) */
  later(chat, from, text, afterMs = 15000) { return this._add({ type: 'ambient', chatId: chat, senderId: from, text, afterMs }) }
  chat(chatId, text) { return this._add({ type: 'unlockChat', chatId, text }) }
  gallery(imageId) { return this._add({ type: 'unlockGallery', imageId }) }
  note(noteId) { return this._add({ type: 'unlockNote', noteId }) }
  puzzle(puzzleId) { return this._add({ type: 'triggerPuzzle', puzzleId }) }
  /** options: [texto, setFlags, () => ramas...] */
  choice(chat, options) {
    const node = { type: 'choice', chatId: chat, options: [] }
    this._add(node); this.tails = []
    const merged = []
    for (const [text, flags, fn, when] of options) {
      const o = { text, setFlags: flags, when }
      if (!flags) delete o.setFlags
      if (!when) delete o.when
      node.options.push(o)
      this.tails = [nid => { o.next = nid }]
      fn && fn()
      merged.push(...this.tails)
    }
    this.tails = merged
  }
  /** Varias intervenciones seguidas del contacto del chat (máx. 2-3). */
  say(chat, ...lines) { lines.forEach(l => (typeof l === 'string' ? this.msg(chat, chat, l) : this.msg(chat, l[0], l[1], l[2] ?? {}))) }
  /** Decisión del jugador: [texto, flags, [líneas de reacción], when?]. Cada opción DEBE reaccionar. */
  ask(chat, options) {
    this.choice(chat, options.map(([text, flags, lines, when]) => {
      if (!lines || !lines.length) throw new Error('opción sin reacción: ' + text)
      return [text, flags, () => this.say(chat, ...lines), when]
    }))
  }
  /** Pausa activa: espera a que se cumpla expr (p. ej. puzle resuelto) mientras el jugador explora. */
  wait(expr, chat, hint) { return this._add({ type: 'waitFor', expr, chatId: chat, hint }) }
  cond(expr, thenFn, elseFn) {
    const node = { type: 'condition', expr }
    this._add(node); this.tails = []
    this.tails = [nid => { node.then = nid }]; thenFn && thenFn(); const a = this.tails
    this.tails = [nid => { node.else = nid }]; elseFn && elseFn(); const b = this.tails
    this.tails = [...a, ...b]
  }
  /** Ramifica por cap1+cap2: { AA, AB, BA, BB } (la última es la rama por defecto) */
  route4(fns) {
    const keys = ['AA', 'AB', 'BA', 'BB']
    const go = i => {
      const k = keys[i]
      if (i === 3) { fns[k](); return }
      this.cond(`cap1=='${k[0]}' && cap2=='${k[1]}'`, fns[k], () => go(i + 1))
    }
    go(0)
  }
  end(chapter, summary, o = {}) {
    const node = { type: 'chapterEnd', chapter, summary }
    if (o.ending) node.ending = true
    this._add(node, o.id)
    this.tails = []
  }
  json() {
    // comprobación: ningún tail abierto
    if (this.tails.length) throw new Error(`${this.id}: ramas sin cerrar (${this.tails.length})`)
    return { id: this.id, title: this.title, start: this.start, nodes: this.nodes }
  }
}
