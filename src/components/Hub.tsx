import { useEffect, useState } from 'react'
import { Play, Lock, Settings as Cog, Trash2, Map as MapIcon, Smartphone, RotateCcw } from 'lucide-react'
import type { Settings, StoryIndexEntry, StoryMeta, SaveFile } from '../engine/types'
import { loadSave, wipeSave } from '../engine/storage'
import type { Launch } from '../App'

function Toggle({ label, desc, on, set }: { label: string; desc?: string; on: boolean; set: (b: boolean) => void }) {
  return (
    <button onClick={() => set(!on)} className="w-full flex items-center justify-between py-2 text-left">
      <span><span className="block text-sm">{label}</span>{desc && <span className="block text-[11px] text-zinc-500">{desc}</span>}</span>
      <span className={`w-10 h-6 rounded-full p-0.5 transition ${on ? 'bg-emerald-500' : 'bg-zinc-700'}`}><span className={`block w-5 h-5 rounded-full bg-white transition ${on ? 'translate-x-4' : ''}`} /></span>
    </button>
  )
}

const CODES = ['AAA', 'AAB', 'ABA', 'ABB', 'BAA', 'BAB', 'BBA', 'BBB']

function RouteMap({ meta, save, onPick }: { meta: StoryMeta; save: SaveFile; onPick: (chapter: number, route: string) => void }) {
  const [sel, setSel] = useState<{ chapter: number; route: string; label: string } | null>(null)
  const leafY = (i: number) => 28 + i * 44
  const W = 700, H = 28 + 8 * 44
  const lab = (lvl: string, v: string) => meta.branchLabels[lvl]?.[v as 'A' | 'B'] ?? v
  const l1 = ['A', 'B'].map((v, i) => ({ route: v, y: (leafY(i * 4) + leafY(i * 4 + 3)) / 2 }))
  const l2 = ['AA', 'AB', 'BA', 'BB'].map((r, i) => ({ route: r, y: (leafY(i * 2) + leafY(i * 2 + 1)) / 2 }))
  const found1 = (r: string) => save.branches.includes(`1:${r}`)
  const found2 = (r: string) => save.branches.includes(`2:${r}`)
  const X = [10, 170, 340, 510]
  const Box = ({ x, y, w = 150, title, sub, on, onClick, hot }: { x: number; y: number; w?: number; title: string; sub?: string; on: boolean; onClick?: () => void; hot?: boolean }) => (
    <g onClick={onClick} style={{ cursor: onClick && on ? 'pointer' : 'default' }} opacity={on ? 1 : 0.35}>
      <rect x={x} y={y - 18} width={w} height="36" rx="8" fill={hot ? '#064e3b' : '#18181b'} stroke={on ? '#10b981' : '#3f3f46'} />
      <text x={x + 10} y={y - 2} fontSize="11" fontWeight="700" fill="#f4f4f5">{on ? title : '???'}</text>
      <text x={x + 10} y={y + 11} fontSize="9" fill="#a1a1aa">{on ? sub : 'sin descubrir'}</text>
    </g>
  )
  return (
    <div>
      <div className="overflow-x-auto"><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ width: W, height: H, maxWidth: 'none' }}>
        {l1.map((n, i) => <path key={n.route} d={`M${X[0] + 150} ${(leafY(0) + leafY(7)) / 2} C ${X[0] + 165} ${(leafY(0) + leafY(7)) / 2}, ${X[1] - 15} ${n.y}, ${X[1]} ${n.y}`} stroke="#3f3f46" fill="none" />)}
        {l2.map((n, i) => <path key={n.route} d={`M${X[1] + 150} ${l1[Math.floor(i / 2)].y} C ${X[1] + 165} ${l1[Math.floor(i / 2)].y}, ${X[2] - 15} ${n.y}, ${X[2]} ${n.y}`} stroke="#3f3f46" fill="none" />)}
        {CODES.map((c, i) => <path key={c} d={`M${X[2] + 150} ${l2[Math.floor(i / 2)].y} C ${X[2] + 165} ${l2[Math.floor(i / 2)].y}, ${X[3] - 15} ${leafY(i)}, ${X[3]} ${leafY(i)}`} stroke="#3f3f46" fill="none" />)}
        <Box x={X[0]} y={(leafY(0) + leafY(7)) / 2} title="Cap. 1" sub={meta.chapters[0].title} on hot onClick={() => setSel({ chapter: 1, route: '', label: 'Reiniciar desde el Capítulo 1' })} />
        {l1.map(n => <Box key={n.route} x={X[1]} y={n.y} title={`Cap.1 → ${n.route}`} sub={lab('1', n.route)} on={found1(n.route)} onClick={() => setSel({ chapter: 2, route: n.route, label: `Rejugar Capítulo 2 con ruta ${n.route}` })} />)}
        {l2.map(n => <Box key={n.route} x={X[2]} y={n.y} title={`Cap.2 → ${n.route}`} sub={lab('2', n.route[1])} on={found2(n.route)} onClick={() => setSel({ chapter: 3, route: n.route, label: `Rejugar Capítulo 3 con ruta ${n.route}` })} />)}
        {CODES.map((c, i) => { const e = meta.endings.find(x => x.code === c); return <Box key={c} x={X[3]} y={leafY(i)} title={`${c} · ${e?.title ?? ''}`} sub={e?.tone} on={save.endings.includes(c)} hot={save.endings.includes(c)} w={180} /> })}
      </svg></div>
      <p className="text-[11px] text-zinc-500 mt-1">Finales: {save.endings.length}/8 · Toca un nodo descubierto para rejugar desde ahí.</p>
      {sel && (
        <div className="mt-3 flex items-center gap-2 p-3 rounded-xl bg-zinc-900 border border-zinc-800">
          <span className="flex-1 text-sm">{sel.label}</span>
          <button onClick={() => onPick(sel.chapter, sel.route)} className="px-3 py-2 rounded-lg bg-emerald-600 text-sm flex items-center gap-1"><RotateCcw size={14} /> Jugar</button>
        </div>
      )}
    </div>
  )
}

export default function Hub({ settings, setSettings, onPlay }: { settings: Settings; setSettings: (s: Settings) => void; onPlay: (e: StoryIndexEntry, l: Launch) => void }) {
  const [entries, setEntries] = useState<StoryIndexEntry[]>([])
  const [metas, setMetas] = useState<Record<string, StoryMeta>>({})
  const [tick, setTick] = useState(0)
  const [showSettings, setShowSettings] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}stories/index.json`).then(r => r.json()).then(async (list: StoryIndexEntry[]) => {
      setEntries(list)
      for (const e of list) if (e.status === 'playable') {
        const m: StoryMeta = await (await fetch(`${import.meta.env.BASE_URL}stories/${e.path ?? e.id}/meta.json`)).json()
        setMetas(x => ({ ...x, [e.id]: m }))
      }
    })
  }, [])
  void tick
  return (
    <div className="min-h-[100dvh] bg-[#08080c]">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3"><Smartphone className="text-emerald-400" /><div><h1 className="text-2xl font-black tracking-tight">FOUND PHONE</h1><div className="text-xs text-zinc-500">Hub de historias interactivas</div></div></div>
          <button onClick={() => setShowSettings(!showSettings)} className="p-2 rounded-full bg-zinc-900 border border-zinc-800 opacity-60 hover:opacity-100"><Cog size={18} /></button>
        </header>
        {showSettings && (
          <div className="mb-6 p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <Toggle label="Sonido" desc="Efectos sintetizados (Web Audio)" on={settings.sound} set={b => setSettings({ ...settings, sound: b })} />
            <Toggle label="Modo Dev / Testing" desc="Activa herramientas de prueba" on={settings.dev} set={b => setSettings({ ...settings, dev: b })} />
            {settings.dev && <>
              <Toggle label="Velocidad lectura/escritura ×10" on={settings.fast} set={b => setSettings({ ...settings, fast: b })} />
              <Toggle label="Inspector flotante de flags + saltos" desc="Saltar puzle / capítulo" on={settings.inspector} set={b => setSettings({ ...settings, inspector: b })} />
            </>}
          </div>
        )}
        <div className="space-y-5">
          {entries.map(e => {
            const save = loadSave(e.id)
            const meta = metas[e.id]
            const soon = e.status === 'soon'
            return (
              <article key={e.id} className={`rounded-2xl border p-5 ${soon ? 'border-zinc-800 bg-zinc-950 opacity-70' : 'border-emerald-900/60 bg-gradient-to-br from-zinc-900 to-zinc-950'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-widest text-emerald-400">{e.genre}</div>
                    <h2 className="text-xl font-bold mt-1">{e.title}</h2>
                    {e.subtitle && <div className="text-sm text-zinc-400">{e.subtitle}</div>}
                  </div>
                  {soon && <span className="px-2 py-1 rounded-full bg-zinc-800 text-[11px] flex items-center gap-1"><Lock size={11} /> Próximamente</span>}
                </div>
                <p className="text-sm text-zinc-300 mt-3">{e.synopsis}</p>
                <div className="text-[11px] text-zinc-500 mt-2">{e.duration}</div>
                {!soon && (
                  <>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {save.run ? (
                        <>
                          <button onClick={() => onPlay(e, { mode: 'resume' })} className="px-4 py-2.5 rounded-xl bg-emerald-600 font-semibold flex items-center gap-2"><Play size={16} /> Continuar</button>
                          <button onClick={() => onPlay(e, { mode: 'new' })} className="px-4 py-2.5 rounded-xl bg-zinc-800">Nueva partida</button>
                        </>
                      ) : <button onClick={() => onPlay(e, { mode: 'new' })} className="px-4 py-2.5 rounded-xl bg-emerald-600 font-semibold flex items-center gap-2"><Play size={16} /> Jugar</button>}
                      <button onClick={() => setOpen(open === e.id ? null : e.id)} className="px-4 py-2.5 rounded-xl bg-zinc-800 flex items-center gap-2"><MapIcon size={16} /> Mapa de Rutas</button>
                      <button onClick={() => { if (confirm('¿Borrar todo el progreso de esta historia?')) { wipeSave(e.id); setTick(t => t + 1) } }} className="px-3 py-2.5 rounded-xl bg-zinc-900 text-zinc-500"><Trash2 size={16} /></button>
                    </div>
                    {open === e.id && meta && <div className="mt-5 pt-4 border-t border-zinc-800"><RouteMap meta={meta} save={save} onPick={(c, r) => onPlay(e, c === 1 ? { mode: 'new' } : { mode: 'restart', chapter: c, route: r })} /></div>}
                  </>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </div>
  )
}
