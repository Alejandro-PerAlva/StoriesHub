import { useEffect, useMemo, useRef, useState } from 'react'
import { Delete, X, Lock, Play, Square, Check, Terminal } from 'lucide-react'
import type { Engine } from '../engine/engine'
import type { PuzzleDef } from '../engine/types'
import { Pulser, StaticVoice, sfx } from '../engine/audio'
import ZoomViewer from '../components/ZoomViewer'
import { ImageView } from '../components/Svgs'

type PType<T extends PuzzleDef['type']> = Extract<PuzzleDef, { type: T }>
const Shell = ({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: React.ReactNode }) => (
  <div className="absolute inset-0 z-50 flex flex-col bg-zinc-950/98 pop">
    <div className="flex items-center justify-between px-4 pt-11 pb-3 border-b border-zinc-800">
      <div><div className="text-sm font-semibold tracking-wide">{title}</div>{sub && <div className="text-[11px] text-zinc-500">{sub}</div>}</div>
      <button onClick={onClose} className="px-3 py-1.5 rounded-full bg-zinc-800 text-xs flex items-center gap-1"><X size={14} /> Cerrar</button>
    </div>
    <div className="flex-1 scroll-y p-4">{children}</div>
  </div>
)

/* ---------- 1 · PIN ---------- */
export function PinPuzzle({ def, onSolve, onClose }: { def: PType<'pin'>; onSolve: () => void; onClose: () => void }) {
  const [v, setV] = useState('')
  const [bad, setBad] = useState(false)
  const [hint, setHint] = useState(false)
  const press = (d: string) => {
    if (v.length >= 4) return
    sfx.key()
    const nv = v + d; setV(nv)
    if (nv.length === 4) {
      if (nv === def.pin) { sfx.ok(); setTimeout(onSolve, 400) }
      else { sfx.fail(); setBad(true); setTimeout(() => { setBad(false); setV('') }, 700) }
    }
  }
  return (
    <Shell title="🔒 Nota bloqueada: «Caja Fuerte»" sub="PIN de 4 dígitos" onClose={onClose}>
      <div className="flex flex-col items-center gap-5 mt-4">
        <Lock className="text-amber-400" />
        <div className={`flex gap-3 ${bad ? 'text-red-400' : ''}`}>
          {[0, 1, 2, 3].map(i => <div key={i} className={`w-11 h-14 rounded-lg border flex items-center justify-center text-2xl font-mono ${bad ? 'border-red-500' : 'border-zinc-600'}`}>{v[i] ? '•' : ''}</div>)}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => <button key={d} onClick={() => press(d)} className="w-16 h-16 rounded-full bg-zinc-800 active:bg-zinc-700 text-xl">{d}</button>)}
          <span /><button onClick={() => press('0')} className="w-16 h-16 rounded-full bg-zinc-800 active:bg-zinc-700 text-xl">0</button>
          <button onClick={() => setV(v.slice(0, -1))} className="w-16 h-16 rounded-full flex items-center justify-center"><Delete size={20} /></button>
        </div>
        <button onClick={() => setHint(!hint)} className="text-xs text-zinc-500 underline">¿Pista?</button>
        {hint && <p className="text-xs text-zinc-400 text-center max-w-[280px]">{def.hint}</p>}
      </div>
    </Shell>
  )
}

/* ---------- 2 · Limpiador de audio ---------- */
export function Slider({ label, value, onChange, unit = '' }: { label: string; value: number; onChange: (n: number) => void; unit?: string }) {
  return (
    <label className="block">
      <div className="flex justify-between text-[11px] text-zinc-400 font-mono"><span>{label}</span><span>{value}{unit}</span></div>
      <input type="range" min={0} max={100} value={value} onChange={e => onChange(+e.target.value)} className="w-full accent-emerald-400" />
    </label>
  )
}

export function AudioPuzzle({ def, engine, onSolve, onClose }: { def: PType<'audio'>; engine: Engine; onSolve: () => void; onClose: () => void }) {
  const audio = engine.meta.audios.find(a => a.id === def.audioId)!
  const [f, setF] = useState(15)
  const [g, setG] = useState(85)
  const [on, setOn] = useState(false)
  const voice = useRef<StaticVoice | null>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const hold = useRef(0)
  const [tick, setTick] = useState(0)
  const dist = Math.hypot(f - def.freq, g - def.gain)
  const locked = dist <= def.tol
  const q = locked ? 1 : Math.max(0, Math.min(0.92, 1 - dist / 45))
  const qr = useRef(q); qr.current = q
  useEffect(() => { voice.current?.setQuality(q, f) }, [q, f])
  useEffect(() => () => voice.current?.stop(), [])
  useEffect(() => {
    let raf = 0, t = 0
    const draw = () => {
      t += 0.12
      const c = cvs.current; if (c) {
        const x = c.getContext('2d')!; const w = c.width, h = c.height
        x.fillStyle = '#05100b'; x.fillRect(0, 0, w, h)
        x.strokeStyle = qr.current > 0.9 ? '#34d399' : '#f59e0b'; x.lineWidth = 1.6; x.beginPath()
        for (let i = 0; i < w; i += 2) {
          const sig = Math.sin(i * 0.05 + t) * Math.sin(i * 0.013 + t * 0.4) * 34 * (0.35 + qr.current)
          const noise = (Math.random() - 0.5) * 90 * (1 - qr.current)
          const y = h / 2 + sig + noise
          i === 0 ? x.moveTo(i, y) : x.lineTo(i, y)
        }
        x.stroke()
      }
      setTick(n => (n + 1) % 1000)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  useEffect(() => {
    if (!locked) { hold.current = 0; return }
    const id = setInterval(() => { hold.current += 100; if (hold.current >= 1200) { clearInterval(id); voice.current?.stop(); sfx.ok(); onSolve() } }, 100)
    return () => clearInterval(id)
  }, [locked])
  const toggle = () => { if (on) { voice.current?.stop(); setOn(false) } else { voice.current = new StaticVoice(); voice.current.start(q); setOn(true) } }
  const reveal = Math.floor(Math.pow(q, 3) * audio.words.length * 1.05)
  const glitch = '▓▒░#%&@$¿?¡/\\|'
  const view = useMemo(() => audio.words.map((w, i) => ({ w, i })), [audio])
  void tick
  return (
    <Shell title="🎙 Limpiador de audio" sub={`${audio.title} · ${audio.seconds}s · señal corrupta`} onClose={onClose}>
      <canvas ref={cvs} width={320} height={110} className="w-full rounded-lg border border-emerald-900" />
      <div className="mt-2 flex items-center gap-2 text-[11px] font-mono text-zinc-400">
        CALIDAD
        <div className="flex-1 h-2 rounded bg-zinc-800 overflow-hidden"><div className="h-full bg-emerald-400 transition-all" style={{ width: `${q * 100}%` }} /></div>
        {Math.round(q * 100)}%
      </div>
      <button onClick={toggle} className="mt-3 w-full py-2.5 rounded-lg bg-emerald-700 flex items-center justify-center gap-2 text-sm">{on ? <><Square size={14} /> Detener escucha</> : <><Play size={14} /> Escuchar señal</>}</button>
      <div className="mt-4 space-y-3">
        <Slider label="FRECUENCIA (filtro de banda)" value={f} onChange={setF} unit=" kHz" />
        <Slider label="GANANCIA (umbral de ruido)" value={g} onChange={setG} unit=" dB" />
      </div>
      <p className="mt-2 text-[11px] text-zinc-500">Sintoniza ambos mandos hasta que la onda se estabilice y mantén la posición un instante.</p>
      <div className="mt-4 p-3 rounded-lg bg-black border border-zinc-800 font-mono text-[13px] leading-6 min-h-[130px]">
        {view.map(({ w, i }) => i < reveal ? <span key={i} className="text-emerald-300">{w} </span> :
          <span key={i} className="glitch">{Array.from(w).map(() => glitch[Math.floor(Math.random() * glitch.length)]).join('')} </span>)}
      </div>
    </Shell>
  )
}

/* ---------- 3 · Triangulación ---------- */
export function TriPuzzle({ def, engine, onSolve, onClose }: { def: PType<'triangulate'>; engine: Engine; onSolve: () => void; onClose: () => void }) {
  const [code, setCode] = useState('')
  const [bad, setBad] = useState(false)
  const [zoom, setZoom] = useState<string | null>(null)
  const norm = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^S/, '')
  const submit = () => {
    if (norm(code) === norm(def.answer)) { sfx.ok(); onSolve() } else { sfx.fail(); setBad(true); setTimeout(() => setBad(false), 800) }
  }
  return (
    <Shell title="📡 Panel de rastreo" sub="Cruza factura, antenas y plano" onClose={onClose}>
      <div className="grid grid-cols-3 gap-2">
        {def.images.map(id => {
          const im = engine.meta.images.find(i => i.id === id)!
          const has = engine.run.gallery.includes(id)
          return (
            <button key={id} disabled={!has} onClick={() => setZoom(id)} className="rounded-lg overflow-hidden border border-zinc-700 bg-zinc-900 text-left disabled:opacity-40">
              <ImageView id={id} className="h-20 [&>svg]:h-full [&>svg]:w-full [&>svg]:object-cover" />
              <div className="p-1 text-[10px] leading-tight text-zinc-300">{im.title}</div>
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-zinc-400">Toca cada documento para ampliarlo. Introduce el <b>código de sector</b> (letra + número del cuadrante) donde retienen a Clara.</p>
      <div className="mt-4 flex gap-2">
        <input value={code} onChange={e => setCode(e.target.value)} placeholder="Sector (ej. B2)" maxLength={6}
          className={`flex-1 px-3 py-3 rounded-lg bg-black border font-mono text-lg tracking-widest uppercase ${bad ? 'border-red-500' : 'border-zinc-700'}`} />
        <button onClick={submit} className="px-4 rounded-lg bg-emerald-700 text-sm">Rastrear</button>
      </div>
      {bad && <p className="text-red-400 text-xs mt-2 font-mono">&gt; SIN COINCIDENCIA. Revisa antenas, factura y plano.</p>}
      {zoom && <ZoomViewer id={zoom} title={engine.meta.images.find(i => i.id === zoom)!.title} onClose={() => setZoom(null)} />}
    </Shell>
  )
}

/* ---------- 4 · Descifrado de nodos ---------- */
export function DecodePuzzle({ def, onSolve, onClose }: { def: PType<'decode'>; onSolve: () => void; onClose: () => void }) {
  const [kw, setKw] = useState('')
  const [open, setOpen] = useState(false)
  const [slots, setSlots] = useState<string[]>([])
  const [msg, setMsg] = useState('')
  const shuffled = useMemo(() => [...def.blocks].sort((a, b) => (a.hash < b.hash ? -1 : 1)), [def])
  const norm = (s: string) => s.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z]/g, '')
  const tryKey = () => { if (norm(kw) === norm(def.keyword)) { sfx.ok(); setOpen(true); setMsg('') } else { sfx.fail(); setMsg('> CLAVE INCORRECTA') } }
  const check = () => {
    if (slots.length < def.blocks.length) { setMsg('> Faltan bloques por colocar'); return }
    if (slots.join() === def.order.join()) { sfx.ok(); setMsg('> CADENA VERIFICADA · ARCHIVO CERO DESCIFRADO'); setTimeout(onSolve, 900) }
    else { sfx.fail(); setMsg('> CADENA ROTA: algún PREV no coincide con el HASH anterior'); setSlots([]) }
  }
  return (
    <Shell title="⌨ Terminal de descifrado" sub="Archivo Cero · cadena de bloques" onClose={onClose}>
      <div className="font-mono text-[12px] text-emerald-300 space-y-2">
        <p className="flex items-center gap-1"><Terminal size={13} /> vertice-vault --decrypt archivo_cero.bin</p>
        {!open ? (
          <>
            <p className="text-zinc-400">Introduce la palabra clave de Clara:</p>
            <div className="flex gap-2"><input value={kw} onChange={e => setKw(e.target.value)} onKeyDown={e => e.key === 'Enter' && tryKey()} className="flex-1 bg-black border border-emerald-800 px-2 py-2 rounded uppercase" placeholder="CLAVE" />
              <button onClick={tryKey} className="px-3 bg-emerald-800 rounded">OK</button></div>
          </>
        ) : (
          <>
            <p className="text-zinc-400">Clave aceptada. 4 bloques sin orden. Cada bloque enlaza con el anterior: su <b>PREV</b> debe ser igual al <b>HASH</b> del bloque previo. El primero lleva PREV 0000.</p>
            <div className="space-y-2">
              {shuffled.map(b => {
                const used = slots.includes(b.id)
                return (
                  <button key={b.id} disabled={used} onClick={() => setSlots([...slots, b.id])} className={`w-full text-left p-2 rounded border ${used ? 'opacity-30 border-zinc-800' : 'border-emerald-800 bg-black active:bg-emerald-950'}`}>
                    <div className="flex justify-between text-amber-300"><span>[{b.id}] {b.title}</span><span>PREV {b.prev} → HASH {b.hash}</span></div>
                    <div className="text-zinc-400 whitespace-pre-wrap break-all">{b.body}</div>
                  </button>)
              })}
            </div>
            <div className="mt-3 border-t border-zinc-800 pt-2">
              <div className="text-zinc-400 mb-1">ENSAMBLADO (toca un bloque para quitarlo):</div>
              <div className="flex gap-2">
                {[0, 1, 2, 3].map(i => (
                  <button key={i} onClick={() => setSlots(slots.filter((_, j) => j !== i))} className="flex-1 h-12 rounded border border-dashed border-emerald-700 text-emerald-300">{slots[i] ?? i + 1}</button>
                ))}
              </div>
              <button onClick={check} className="mt-3 w-full py-2.5 rounded bg-emerald-700 text-white flex items-center justify-center gap-2"><Check size={14} /> Ensamblar y descifrar</button>
            </div>
          </>
        )}
        {msg && <p className={msg.includes('VERIFICADA') ? 'text-emerald-300' : 'text-red-400'}>{msg}</p>}
      </div>
    </Shell>
  )
}

/* ---------- 5 · Extracción de 3 capas ---------- */
export function ExtractPuzzle({ def, engine, onSolve, onClose }: { def: PType<'extract'>; engine: Engine; onSolve: () => void; onClose: () => void }) {
  const [l1, setL1] = useState(false); const [l2, setL2] = useState(false); const [l3, setL3] = useState(false)
  const [code, setCode] = useState('')
  const [f, setF] = useState(10)
  const [zoom, setZoom] = useState(false)
  const [msg, setMsg] = useState('')
  const [left, setLeft] = useState(299)
  const pulser = useRef<Pulser | null>(null)
  const [listen, setListen] = useState(false)
  const dist = Math.abs(f - def.freq)
  const close = Math.max(0, 1 - dist / 40)
  useEffect(() => { pulser.current?.set(close, f) }, [close, f])
  useEffect(() => () => pulser.current?.stop(), [])
  useEffect(() => { const id = setInterval(() => setLeft(l => Math.max(0, l - 1)), 1000); return () => clearInterval(id) }, [])
  const hold = useRef(0)
  useEffect(() => {
    if (l2 || dist > 3) { hold.current = 0; return }
    const id = setInterval(() => { hold.current += 100; if (hold.current >= 900) { clearInterval(id); sfx.ok(); setL2(true); pulser.current?.stop(); setListen(false) } }, 100)
    return () => clearInterval(id)
  }, [dist, l2])
  useEffect(() => { if (l1 && l2 && l3) setTimeout(onSolve, 700) }, [l1, l2, l3])
  const tryCode = () => { if (code.trim() === def.code) { sfx.ok(); setL1(true); setMsg('') } else { sfx.fail(); setMsg('> CÓDIGO DE CONSIGNA INCORRECTO') } }
  const toggleListen = () => { if (listen) { pulser.current?.stop(); setListen(false) } else { pulser.current = new Pulser(); pulser.current.set(close, f); pulser.current.start(); setListen(true) } }
  const mm = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0')
  const Layer = ({ n, ok, title, children }: { n: number; ok: boolean; title: string; children: React.ReactNode }) => (
    <div className={`rounded-lg border p-3 ${ok ? 'border-emerald-600 bg-emerald-950/30' : 'border-zinc-700'}`}>
      <div className="flex justify-between text-xs font-mono mb-2"><span>CAPA {n} · {title}</span><span>{ok ? '✔ ABIERTA' : '🔒'}</span></div>
      {!ok && children}
    </div>
  )
  return (
    <Shell title="🚨 Extracción de emergencia" sub={`Apagado remoto de SOMBRA en ${mm}`} onClose={onClose}>
      <div className="space-y-3">
        <Layer n={1} ok={l1} title="CÓDIGO DE CONSIGNA">
          <p className="text-[11px] text-zinc-400 mb-2">Clara: «Es el número de la consigna que usé como seguro. Lo conté en una broma… en el grupo de amigos.»</p>
          <div className="flex gap-2"><input value={code} onChange={e => setCode(e.target.value)} placeholder="000" inputMode="numeric" maxLength={4} className="flex-1 px-3 py-2 bg-black border border-zinc-700 rounded font-mono text-lg tracking-widest" /><button onClick={tryCode} className="px-4 bg-emerald-700 rounded text-sm">Validar</button></div>
        </Layer>
        <Layer n={2} ok={l2} title="SINTONÍA DE CANAL">
          <p className="text-[11px] text-zinc-400 mb-2">Escucha el pulso: cuanto más rápido, más cerca. Mantén la frecuencia unos instantes.</p>
          <button onClick={toggleListen} className="w-full py-2 mb-2 rounded bg-zinc-800 text-sm flex items-center justify-center gap-2">{listen ? <><Square size={13} /> Silenciar</> : <><Play size={13} /> Escuchar pulso</>}</button>
          <Slider label="FRECUENCIA" value={f} onChange={setF} unit=" MHz" />
          <div className="h-1.5 mt-1 rounded bg-zinc-800 overflow-hidden"><div className="h-full bg-amber-400" style={{ width: `${close * 100}%` }} /></div>
        </Layer>
        <Layer n={3} ok={l3} title="SALIDA CORRECTA">
          <button onClick={() => setZoom(true)} className="w-full rounded overflow-hidden border border-zinc-700"><ImageView id={def.images[0]} className="[&>svg]:w-full [&>svg]:h-auto" /></button>
          <p className="text-[11px] text-zinc-500 mt-1">Toca el plano para ampliarlo. Elige la única salida sin vigilancia y practicable.</p>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {['S1', 'S2', 'S3', 'S4'].map(s => <button key={s} onClick={() => { if (s === def.exit) { sfx.ok(); setL3(true); setMsg('') } else { sfx.fail(); setMsg(`> ${s}: ALARMA / OBSTRUIDA. Ruta descartada.`) } }} className="py-2 rounded bg-zinc-800 font-mono">{s}</button>)}
          </div>
        </Layer>
        {msg && <p className="text-red-400 text-xs font-mono">{msg}</p>}
      </div>
      {zoom && <ZoomViewer id={def.images[0]} title="Plano de la nave 12" onClose={() => setZoom(false)} />}
    </Shell>
  )
}

export function PuzzleById({ engine, id, onClose }: { engine: Engine; id: string; onClose: () => void }) {
  const def = engine.meta.puzzles.find(p => p.id === id)!
  const solve = () => { engine.solvePuzzle(id); onClose() }
  switch (def.type) {
    case 'pin': return <PinPuzzle def={def} onSolve={solve} onClose={onClose} />
    case 'audio': return <AudioPuzzle def={def} engine={engine} onSolve={solve} onClose={onClose} />
    case 'triangulate': return <TriPuzzle def={def} engine={engine} onSolve={solve} onClose={onClose} />
    case 'decode': return <DecodePuzzle def={def} onSolve={solve} onClose={onClose} />
    case 'extract': return <ExtractPuzzle def={def} engine={engine} onSolve={solve} onClose={onClose} />
  }
}
