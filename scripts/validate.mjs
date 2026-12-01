// Validador de integridad del Caso 01: referencias, assets, alcanzabilidad de las 8 rutas y coherencia de puzles.
import { readFileSync } from 'node:fs'
const root = new URL('../public/stories/caso-01/', import.meta.url)
const rd = f => JSON.parse(readFileSync(new URL(f, root), 'utf8'))
const meta = rd('meta.json')
const chapters = [1, 2, 3].map(n => rd(`cap${n}.json`))
const errors = []; const warn = []
const err = m => { if (!errors.includes(m)) errors.push(m) }

const ids = {
  chat: new Set(meta.chats.map(c => c.id)), image: new Set(meta.images.map(i => i.id)), audio: new Set(meta.audios.map(a => a.id)),
  puzzle: new Set(meta.puzzles.map(p => p.id)), note: new Set(meta.notes.map(n => n.id)), char: new Set([...meta.characters.map(c => c.id), 'me', 'system']),
}
const chk = (kind, id, where) => { if (id !== undefined && !ids[kind].has(id)) err(`${where}: ${kind} inexistente «${id}»`) }

// ---- 1/2: referencias de nodos y de assets
chapters.forEach((ch, ci) => {
  const w = n => `cap${ci + 1}.${n}`
  if (!ch.nodes[ch.start]) err(`cap${ci + 1}: start inexistente`)
  for (const [id, n] of Object.entries(ch.nodes)) {
    const need = ref => { if (!ref) err(`${w(id)}: referencia vacía (callejón sin salida)`); else if (!ch.nodes[ref]) err(`${w(id)}: nextNodeId roto → ${ref}`) }
    switch (n.type) {
      case 'message': need(n.next); chk('chat', n.chatId, w(id)); chk('char', n.senderId, w(id)); chk('image', n.imageId, w(id)); chk('audio', n.audioId, w(id)); if (!n.text && !n.audioId && !n.imageId) err(`${w(id)}: mensaje vacío`); break
      case 'choice': chk('chat', n.chatId, w(id)); if (n.options.length < 2 || n.options.length > 4) err(`${w(id)}: opciones ≠ 2-4`); n.options.forEach(o => { need(o.next); const t = ch.nodes[o.next]; if (t && !(t.type === 'message' && t.senderId !== 'me')) err(`${w(id)}: la opción «${o.text.slice(0, 30)}…» no recibe reacción específica`) }); break
      case 'condition': need(n.then); need(n.else); break
      case 'waitFor': need(n.next); chk('chat', n.chatId, w(id)); break
      case 'ambient': need(n.next); chk('chat', n.chatId, w(id)); chk('char', n.senderId, w(id)); break
      case 'unlockChat': need(n.next); chk('chat', n.chatId, w(id)); break
      case 'unlockGallery': need(n.next); chk('image', n.imageId, w(id)); break
      case 'unlockNote': need(n.next); chk('note', n.noteId, w(id)); break
      case 'triggerPuzzle': need(n.next); chk('puzzle', n.puzzleId, w(id)); break
      case 'systemEvent': need(n.next); chk('chat', n.chatId, w(id)); break
      case 'chapterEnd': break
      default: err(`${w(id)}: tipo desconocido ${n.type}`)
    }
  }
})
meta.chats.forEach(c => (c.history ?? []).forEach((h, i) => { chk('char', h.from, `meta.chats.${c.id}[${i}]`); chk('image', h.imageId, `meta.chats.${c.id}[${i}]`) }))
meta.puzzles.forEach(p => { (p.images ?? []).forEach(i => chk('image', i, `puzzle ${p.id}`)); if (p.audioId) chk('audio', p.audioId, `puzzle ${p.id}`) })
meta.notes.forEach(n => { if (n.puzzleId) chk('puzzle', n.puzzleId, `nota ${n.id}`) })
meta.initial.gallery.forEach(i => chk('image', i, 'initial.gallery')); meta.initial.notes.forEach(i => chk('note', i, 'initial.notes'))
if (meta.endings.length !== 8) err('meta.endings debe tener 8 finales')

// ---- Svgs: toda imagen tiene componente
const svgs = readFileSync(new URL('../src/components/Svgs.tsx', import.meta.url), 'utf8')
for (const i of meta.images) if (!new RegExp(`\\b${i.id}:`).test(svgs)) err(`SVG sin componente: ${i.id}`)

// ---- 3: alcanzabilidad por simulación de todas las ramas
const evalCond = (expr, flags) => {
  const proxy = new Proxy(flags, { has: () => true, get: (t, k) => (k === Symbol.unscopables ? undefined : t[k]) })
  return !!new Function('f', `with(f){return (${expr})}`)(proxy)
}
const pz = Object.fromEntries(meta.puzzles.map(p => [p.id, p]))
// flags relevantes = los que aparecen en condiciones (evita explosión combinatoria)
const exprs = []
chapters.forEach(ch => Object.values(ch.nodes).forEach(n => { if (n.type === 'condition' || n.type === 'waitFor') exprs.push(n.expr); if (n.type === 'choice') n.options.forEach(o => o.when && exprs.push(o.when)) }))
const relevant = new Set(exprs.flatMap(e => e.match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? []).filter(x => !['true', 'false'].includes(x)))
const MAXRUN = 4
let maxRunSeen = 0
function explore(ch, ci, startFlags) {
  const seen = new Set(); const touched = new Set(); const results = []
  const stack = [[ch.start, startFlags, 0]]
  while (stack.length) {
    const [id, flags, run] = stack.pop()
    const key = id + '|' + run + '|' + JSON.stringify([...relevant].sort().map(k => [k, flags[k]]))
    if (seen.has(key)) continue; seen.add(key)
    touched.add(id)
    const n = ch.nodes[id]; if (!n) continue
    const f = { ...flags }
    switch (n.type) {
      case 'choice': {
        const vis = n.options.filter(o => !o.when || evalCond(o.when, f))
        if (vis.length < 2 || vis.length > 3) err(`cap${ci + 1}.${id}: ${vis.length} opciones visibles (deben ser 2-3)`)
        vis.forEach(o => stack.push([o.next, { ...f, ...(o.setFlags ?? {}) }, 0])); break
      }
      case 'condition': stack.push([evalCond(n.expr, f) ? n.then : n.else, f, run]); break
      case 'triggerPuzzle': f['_a_' + n.puzzleId] = true; stack.push([n.next, f, run]); break
      case 'waitFor': {
        // el jugador puede resolver los puzles disponibles: marcamos como cumplida si su flag corresponde a un puzle ya habilitado
        const need = [...new Set(n.expr.match(/[a-z]+_ok/g) ?? [])]
        for (const fl of need) { const p = meta.puzzles.find(x => x.flag === fl); if (!p) err(`cap${ci + 1}.${id}: flag ${fl} no pertenece a ningún puzle`); else if (!f['_a_' + p.id]) err(`cap${ci + 1}.${id}: espera ${fl} pero el puzle ${p.id} no está habilitado antes`); f[fl] = true }
        if (!evalCond(n.expr, f)) err(`cap${ci + 1}.${id}: waitFor imposible`)
        stack.push([n.next, f, 0]); break
      }
      case 'systemEvent': Object.assign(f, n.setFlags ?? {}); stack.push([n.next, f, run]); break
      case 'message': {
        const r = n.senderId === 'me' ? 0 : run + 1
        if (r > maxRunSeen) maxRunSeen = r
        if (r > MAXRUN) err(`cap${ci + 1}.${id}: ráfaga de ${r} mensajes seguidos sin turno del jugador`)
        stack.push([n.next, f, r]); break
      }
      case 'chapterEnd': results.push({ end: id, flags: f, ending: n.ending }); break
      default: stack.push([n.next, f, run])
    }
  }
  return { results, touched }
}
const reachedEndings = new Set(); const allTouched = chapters.map(() => new Set())
const c1 = explore(chapters[0], 0, {}); c1.touched.forEach(x => allTouched[0].add(x))
const routes1 = new Set(c1.results.map(r => r.flags.cap1)); for (const k of ['A', 'B']) if (!routes1.has(k)) err(`cap1 no alcanza la rama ${k}`)
const routes2 = new Set()
for (const a of ['A', 'B']) for (const el of ['true', 'lied']) {
  const r2 = explore(chapters[1], 1, { cap1: a, elena_knows: el }); r2.touched.forEach(x => allTouched[1].add(x))
  r2.results.forEach(r => routes2.add(r.flags.cap1 + r.flags.cap2))
}
for (const k of ['AA', 'AB', 'BA', 'BB']) if (!routes2.has(k)) err(`cap2 no alcanza ${k}`)
for (const k of routes2) {
  const r3 = explore(chapters[2], 2, { cap1: k[0], cap2: k[1], elena_knows: 'true' }); r3.touched.forEach(x => allTouched[2].add(x))
  r3.results.forEach(r => { if (!r.ending) err('cap3 termina sin final'); else { const code = r.flags.cap1 + r.flags.cap2 + r.flags.cap3; reachedEndings.add(code); if (r.end !== 'end_' + code) err(`cap3: ruta ${code} acaba en ${r.end}`) } })
}
for (const code of ['AAA', 'AAB', 'ABA', 'ABB', 'BAA', 'BAB', 'BBA', 'BBB']) if (!reachedEndings.has(code)) err(`final inalcanzable: ${code}`)
chapters.forEach((ch, i) => { for (const id of Object.keys(ch.nodes)) if (!allTouched[i].has(id)) err(`cap${i + 1}.${id}: nodo huérfano (inalcanzable)`) })

// ---- Coherencia de puzles con los SVG y los chats
const must = (cond, msg) => { if (!cond) err('PUZLE: ' + msg) }
const pin = pz.pin.pin
must(svgs.includes('MESA 14') && svgs.includes('HORA 20:09') && pin === '1409', 'PIN = mesa 14 + minutos 09 del ticket')
const elena = meta.chats.find(c => c.id === 'elena').history.map(h => h.text).join(' ')
must(/mesa/i.test(elena) && /minutos/i.test(elena) && /14/.test(elena), 'Elena menciona regla mesa+minutos y mesa 14')
const tw = [[110, 110, 135], [310, 120, 142], [60, 260, 149]]
for (const [x, y, r] of tw) must(svgs.includes(`x: ${x}, y: ${y}, r: ${r}`), `torre ${x},${y},${r} presente en SVG`)
const P = [200, 210]; tw.forEach(([x, y, r]) => must(Math.abs(Math.hypot(P[0] - x, P[1] - y) - r) < 1.5, `el punto (200,210) está a r de la torre (${x},${y})`))
const cell = String.fromCharCode(65 + Math.floor(P[0] / 80)) + (Math.floor(P[1] / 60) + 1)
must(cell === pz.tri.answer, `celda calculada ${cell} == respuesta ${pz.tri.answer}`)
const banco = meta.chats.find(c => c.id === 'banco').history.map(h => h.text).join(' ')
must(banco.includes('CAFE ANDEN') && banco.includes('Hora 20:09'), 'SMS del banco: retención Café Andén a las 20:09')
must(svgs.includes('C4: 12') && svgs.includes('A2: 27'), 'plano: C4=nave 12, A2=nave 27')
must(svgs.includes('Naves 12 y 27'), 'factura menciona naves 12 y 27')
const words = meta.audios[0].words.join(' ')
must(words.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(pz.decode.keyword), 'la nota de voz contiene la palabra clave')
const byId = Object.fromEntries(pz.decode.blocks.map(b => [b.id, b]))
let prev = '0000'; pz.decode.order.forEach(id => { must(byId[id].prev === prev, `cadena bloque ${id}`); prev = byId[id].hash })
must(meta.chats.find(c => c.id === 'grupo_amigos').history.some(h => h.text.includes('consigna ' + pz.extract.code)), 'consigna 318 en grupo_amigos')
must(svgs.includes('S3 · PUERTA EMERGENCIA') && pz.extract.exit === 'S3', 'salida S3 en plano de la nave')
must(pz.audio.freq >= 0 && pz.audio.freq <= 100 && pz.audio.gain >= 0 && pz.audio.gain <= 100, 'valores de audio en rango')

const dens = chapters.map((c, i) => `cap${i + 1}: ${Object.values(c.nodes).filter(n => n.type === 'choice').length} decisiones`).join(' · ')
console.log(dens + ` · ráfaga máx. ${maxRunSeen}`)
const counts = chapters.map((c, i) => `cap${i + 1}: ${Object.keys(c.nodes).length} nodos (${Object.values(c.nodes).filter(n => n.type === 'message').length} mensajes)`)
console.log(counts.join(' · ')); console.log('Finales alcanzados:', [...reachedEndings].sort().join(', '))
if (errors.length) { console.error('\n✖ ERRORES:\n' + errors.map(e => ' - ' + e).join('\n')); process.exit(1) }
console.log('✔ Validación OK: referencias, assets, 8 rutas y puzles coherentes.')
