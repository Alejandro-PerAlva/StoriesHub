import { useRef, useState } from 'react'
import { X, Plus, Minus, ScanSearch } from 'lucide-react'
import { ImageView } from './Svgs'

export default function ZoomViewer({ id, title, caption, info, onClose }: { id: string; title: string; caption?: string; info?: string; onClose: () => void }) {
  const [s, setS] = useState(1)
  const [p, setP] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const clamp = (v: number) => Math.min(6, Math.max(1, v))
  const zoom = (ns: number) => { const c = clamp(ns); setS(c); if (c === 1) setP({ x: 0, y: 0 }) }
  return (
    <div className="absolute inset-0 z-[60] flex flex-col bg-black/95 pop">
      <div className="flex items-center justify-between px-4 pt-10 pb-2">
        <div><div className="text-sm font-semibold">{title}</div>{caption && <div className="text-[11px] text-zinc-400 max-w-[260px]">{caption}</div>}</div>
        <button onClick={onClose} className="p-2 rounded-full bg-zinc-800"><X size={18} /></button>
      </div>
      <div className="relative flex-1 overflow-hidden touch-none select-none"
        onWheel={e => zoom(s - e.deltaY * 0.0025)}
        onDoubleClick={() => zoom(s > 1 ? 1 : 2.6)}
        onPointerDown={e => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, px: p.x, py: p.y } }}
        onPointerMove={e => { const d = drag.current; if (d && s > 1) setP({ x: d.px + e.clientX - d.x, y: d.py + e.clientY - d.y }) }}
        onPointerUp={() => (drag.current = null)}>
        <div className="absolute inset-0 flex items-center justify-center" style={{ transform: `translate(${p.x}px,${p.y}px) scale(${s})`, transition: drag.current ? 'none' : 'transform .15s' }}>
          <ImageView id={id} className="w-full max-h-full [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[70dvh] rounded-md overflow-hidden" />
        </div>
      </div>
      {info && <div className="mx-4 mb-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-[10px] font-mono text-zinc-400">{info}</div>}
      <div className="flex items-center justify-center gap-3 py-4 pb-8">
        <button onClick={() => zoom(s - 0.8)} className="p-3 rounded-full bg-zinc-800 active:scale-95"><Minus size={18} /></button>
        <button onClick={() => zoom(s > 1 ? 1 : 3)} className="px-4 py-3 rounded-full bg-emerald-600 text-sm flex items-center gap-2"><ScanSearch size={16} /> Lupa {Math.round(s * 100)}%</button>
        <button onClick={() => zoom(s + 0.8)} className="p-3 rounded-full bg-zinc-800 active:scale-95"><Plus size={18} /></button>
      </div>
    </div>
  )
}
