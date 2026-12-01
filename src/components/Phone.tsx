import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { MessageCircle, Image as ImageIcon, StickyNote, Users, Wrench, Settings as Cog, Signal, Wifi, BatteryLow, Battery, Lock, Mic, Play, Square, ArrowLeft, Bell, Eye, ShieldAlert, X, PhoneIncoming, PhoneOutgoing, PhoneMissed, ChevronDown, Search, Home as HomeIcon, Volume2, VolumeX, Phone as PhoneIcon, PhoneOff, Check } from 'lucide-react'
import type { AppId, Engine } from '../engine/engine'
import type { Msg, Settings } from '../engine/types'
import { playVoiceNote, stopVoiceNote, setSound, sfx } from '../engine/audio'
import { Avatar, ImageView, Wallpaper } from './Svgs'
import ZoomViewer from './ZoomViewer'
import { PuzzleById } from '../puzzles/Puzzles'

function useEngine(e: Engine) { useSyncExternalStore(e.subscribe, e.getVersion) }

/* ---------- barra de estado (persistente) ---------- */
function StatusBar({ e, settings, setSettings }: { e: Engine; settings: Settings; setSettings: (s: Settings) => void }) {
  const { time, battery } = e.run
  const sg = e.run.signal
  const low = battery <= 15
  return (
    <div className="absolute top-0 inset-x-0 z-[69] h-9 px-6 flex items-center justify-between text-[12px] font-semibold pointer-events-none">
      <span>{time}</span>
      <span className="hidden sm:block absolute left-1/2 -translate-x-1/2 top-1.5 w-24 h-6 rounded-full bg-black" />
      <span className="flex items-center gap-1.5">
        <button aria-label="Sonido" onClick={() => setSettings({ ...settings, sound: !settings.sound })} className="pointer-events-auto active:scale-90 text-zinc-300">{settings.sound ? <Volume2 size={13} /> : <VolumeX size={13} className="text-amber-400" />}</button>
        <span className={`text-[10px] font-bold ${sg === 'Sin servicio' ? 'text-red-400' : ''}`}>{sg === 'Sin servicio' ? 'Sin servicio' : sg}</span><Signal size={13} className={sg === 'Sin servicio' ? 'text-red-400' : ''} />{sg === '5G' && <Wifi size={13} />}
        <span className={`flex items-center gap-0.5 ${low ? 'text-red-400' : ''}`}>{low ? <BatteryLow size={16} /> : <Battery size={16} />}{battery}%</span>
      </span>
    </div>
  )
}

function Banners({ e, go }: { e: Engine; go: (a: AppId, chat?: string | null) => void }) {
  return (
    <div className="absolute top-9 inset-x-2 z-[70] space-y-1.5 pointer-events-none">
      {e.banners.map(b => (
        <div key={b.id} className="drop pointer-events-auto flex items-stretch rounded-2xl bg-zinc-800/95 backdrop-blur border border-zinc-700 shadow-xl overflow-hidden">
          <button onClick={() => { e.dismissBanner(b.id); go(b.target ?? 'messages', b.chatId ?? null) }} className="flex-1 min-w-0 text-left px-3 py-2 flex gap-2 items-start">
            <Bell size={14} className="mt-0.5 text-emerald-400 shrink-0" />
            <span className="min-w-0"><span className="block text-[11px] font-semibold text-zinc-300">{b.title}</span><span className="block text-[12px] text-zinc-100 truncate">{b.text}</span></span>
          </button>
          <button aria-label="Descartar" onClick={() => e.dismissBanner(b.id)} className="px-2.5 text-zinc-500 border-l border-zinc-700"><X size={14} /></button>
        </div>
      ))}
    </div>
  )
}

/* ---------- nota de voz ---------- */
function VoiceBubble({ e, audioId }: { e: Engine; audioId: string }) {
  const a = e.meta.audios.find(x => x.id === audioId)!
  const clean = !!e.run.flags[a.flag]
  const [playing, setPlaying] = useState(false)
  const stopRef = useRef<null | (() => void)>(null)
  useEffect(() => () => { stopRef.current?.() }, [])
  const toggle = () => {
    if (playing) { stopRef.current?.(); setPlaying(false); return }
    setPlaying(true); stopRef.current = playVoiceNote(clean, Math.min(a.seconds, 8), () => setPlaying(false))
  }
  const glitch = '▓▒░#%&@$¿?/\\'
  return (
    <div className="w-[220px]">
      <div className="flex items-center gap-2">
        <button onClick={toggle} className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center">{playing ? <Square size={14} /> : <Play size={14} />}</button>
        <div className="flex-1 flex items-center gap-[2px] h-8">
          {Array.from({ length: 28 }).map((_, i) => <span key={i} className={`w-[3px] rounded ${clean ? 'bg-emerald-300' : 'bg-amber-400/70'}`} style={{ height: `${clean ? 40 + 40 * Math.abs(Math.sin(i * 0.6)) : 20 + 70 * ((i * 37) % 7) / 7}%` }} />)}
        </div>
        <span className="text-[10px] text-zinc-300">0:{String(a.seconds).padStart(2, '0')}</span>
      </div>
      <div className="mt-2 text-[11px] font-mono leading-5 text-zinc-200">
        <Mic size={10} className="inline mr-1" />
        {a.words.map((w, i) => (clean || i < a.corruptFrom) ? <span key={i}>{w} </span> : <span key={i} className="text-red-400/80">{Array.from(w).map((_, j) => glitch[(i * 7 + j * 3) % glitch.length]).join('')} </span>)}
      </div>
      {!clean && <div className="text-[10px] text-amber-400 mt-1">Señal corrupta · usa el Limpiador de audio</div>}
    </div>
  )
}

/* ---------- Mensajes ---------- */
function ChatList({ e, open }: { e: Engine; open: (id: string) => void }) {
  const { unlockedChats, messages, unread } = e.run
  const chats = e.meta.chats.filter(c => unlockedChats.includes(c.id))
  return (
    <div className="flex-1 scroll-y">
      <h1 className="px-4 pt-3 pb-2 text-2xl font-bold">Mensajes</h1>
      {chats.map(c => {
        const ms = messages[c.id] ?? []
        const last = ms[ms.length - 1]
        const ch = e.meta.characters.find(x => x.id === (c.contactId ?? ''))
        const typing = e.typing?.chatId === c.id
        const inter = c.kind === 'intercepted'
        return (
          <button key={c.id} onClick={() => open(c.id)} className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-zinc-900 active:bg-zinc-900 active:scale-[.99] transition ${inter ? 'font-mono bg-emerald-950/20' : ''}`}>
            {ch ? <Avatar id={ch.id} name={ch.name} color={ch.color} size={46} /> :
              <span className={`w-[46px] h-[46px] rounded-full flex items-center justify-center shrink-0 ${inter ? 'bg-black border border-emerald-600 text-emerald-400' : 'bg-zinc-800'}`}>{inter ? <Eye size={20} /> : <Users size={20} />}</span>}
            <span className="flex-1 min-w-0">
              <span className="flex justify-between"><span className={`font-semibold truncate ${inter ? 'text-emerald-400' : ''}`}>{c.title}</span><span className="text-[11px] text-zinc-500">{last?.t}</span></span>
              <span className="flex items-center justify-between gap-2">
                <span className={`text-[13px] truncate ${typing ? 'text-emerald-400 font-semibold italic' : 'text-zinc-400'}`}>{typing ? 'escribiendo…' : last ? (last.audioId ? '🎙 Nota de voz' : last.imageId ? '📷 Imagen' : last.text) : c.subtitle}</span>
                {!!unread[c.id] && <span className="min-w-5 h-5 px-1.5 rounded-full bg-emerald-500 text-black text-[11px] font-bold flex items-center justify-center">{unread[c.id]}</span>}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

function Bubble({ e, m, chatKind, zoom }: { e: Engine; m: Msg; chatKind: string; zoom: (id: string) => void }) {
  if (m.system) return <div className="text-center text-[11px] text-zinc-500 my-2 px-6">{m.text}</div>
  const me = m.from === 'me'
  const ch = e.meta.characters.find(c => c.id === m.from)
  const group = chatKind !== 'active'
  const inter = chatKind === 'intercepted'
  return (
    <div className={`flex ${me ? 'justify-end' : 'justify-start'} pop`}>
      <div className={`max-w-[80%] px-3 py-2 text-[14px] leading-snug ${inter ? 'font-mono text-[12px] bg-black border border-emerald-800 text-emerald-300 rounded' : me ? 'bg-emerald-700 rounded-2xl rounded-br-md' : 'bg-zinc-800 rounded-2xl rounded-bl-md'}`}>
        {(group || inter) && !me && <div className="text-[11px] font-semibold mb-0.5" style={{ color: inter ? '#fbbf24' : ch?.color }}>{ch?.name ?? m.from}</div>}
        {m.imageId && <button onClick={() => zoom(m.imageId!)} className="block mb-1 rounded overflow-hidden w-[190px]"><ImageView id={m.imageId} className="[&>svg]:w-full [&>svg]:h-auto" /></button>}
        {m.audioId && <VoiceBubble e={e} audioId={m.audioId} />}
        {m.text && <div className="whitespace-pre-wrap">{m.text}</div>}
        <div className="text-[9px] opacity-60 text-right mt-0.5 flex justify-end gap-1">
          <span>{m.t}</span>
          {me && <span className={m.status === 'read' ? 'text-sky-300' : 'text-white/60'}>{m.status === 'read' ? '✓✓' : '✓'}</span>}
        </div>
      </div>
    </div>
  )
}

const photoInfo = (e: Engine, id: string) => { const i = e.meta.images.find(x => x.id === id); return i?.file ? `${i.file} · ${i.when} · ${i.where}` : undefined }

function ChatView({ e, id, back }: { e: Engine; id: string; back: () => void }) {
  const c = e.meta.chats.find(x => x.id === id)!
  const ms = e.run.messages[id] ?? []
  const ch = e.meta.characters.find(x => x.id === c.contactId)
  const box = useRef<HTMLDivElement>(null)
  const atBottom = useRef(true)
  const prevLen = useRef(ms.length)
  const [pend, setPend] = useState(0)
  const [zoom, setZoom] = useState<string | null>(null)
  const choice = e.pendingChoice?.chatId === id ? e.pendingChoice : null
  const typing = e.typing?.chatId === id ? e.typing : null
  const waiting = e.waiting?.chatId === id ? e.waiting : null
  const toBottom = (smooth = true) => { const b = box.current; if (b) b.scrollTo({ top: b.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }) }
  useLayoutEffect(() => { toBottom(false) }, [])
  useEffect(() => {
    const grew = ms.length - prevLen.current; prevLen.current = ms.length
    if (atBottom.current) toBottom(!choice && !waiting)
    else if (grew > 0 && ms[ms.length - 1]?.from !== 'me') setPend(p => p + grew)
  }, [ms.length, !!typing, !!choice, !!waiting])
  const onScroll = () => {
    const b = box.current!; const near = b.scrollHeight - b.scrollTop - b.clientHeight < 70
    atBottom.current = near; if (near) setPend(0)
  }
  const inter = c.kind === 'intercepted'
  return (
    <div className={`flex-1 flex flex-col min-h-0 relative ${inter ? 'bg-black' : ''}`}>
      <div className="flex items-center gap-3 px-3 pb-2 border-b border-zinc-800">
        <button onClick={back} className="p-1"><ArrowLeft size={20} /></button>
        {ch ? <Avatar id={ch.id} name={ch.name} color={ch.color} size={34} /> : <span className="w-[34px] h-[34px] rounded-full bg-zinc-800 flex items-center justify-center">{inter ? <Eye size={16} className="text-emerald-400" /> : <Users size={16} />}</span>}
        <div className="min-w-0"><div className={`font-semibold text-sm truncate ${inter ? 'font-mono text-emerald-400' : ''}`}>{c.title}</div>
          <div className="text-[11px] text-zinc-500 truncate">{typing ? 'escribiendo…' : ch ? e.presenceOf(ch.id) : c.subtitle}</div></div>
      </div>
      {inter && <div className="px-3 py-1 text-[10px] font-mono text-emerald-500 bg-emerald-950/40 flex items-center gap-1"><ShieldAlert size={11} /> CANAL INTERCEPTADO · SOLO LECTURA</div>}
      <div ref={box} onScroll={onScroll} className="flex-1 scroll-y px-3 py-3 space-y-1.5">
        {ms.map(m => <Bubble key={m.id} e={e} m={m} chatKind={c.kind} zoom={setZoom} />)}
        {typing && <div className="flex"><div className="bg-zinc-800 rounded-2xl px-4 py-3 flex gap-1">{[0, 1, 2].map(i => <span key={i} className="dot w-1.5 h-1.5 rounded-full bg-zinc-400" style={{ animationDelay: `${i * 0.2}s` }} />)}</div></div>}
      </div>
      {pend > 0 && <button onClick={() => { toBottom(); setPend(0) }} className="absolute right-3 bottom-24 z-10 px-3 py-1.5 rounded-full bg-emerald-600 text-xs font-semibold shadow-lg flex items-center gap-1"><ChevronDown size={14} /> Nuevos mensajes ({pend})</button>}
      <div className="border-t border-zinc-800 p-2 pb-1 bg-zinc-950">
        {choice ? (
          <div className="space-y-1.5 pop max-h-[46dvh] overflow-y-auto">
            {choice.options.map((o, i) => <button key={i} onClick={() => { atBottom.current = true; e.choose(i) }} className="w-full text-left px-3 py-3 min-h-[44px] rounded-xl bg-emerald-800/50 active:scale-[.98] border border-emerald-600 text-[13px] active:bg-emerald-700">{o.text}</button>)}
          </div>
        ) : waiting ? (
          <div className="text-[12px] text-amber-300 py-2 px-2 flex items-center gap-2"><Search size={14} className="shrink-0" /> {waiting.hint ?? 'Investiga el teléfono para desbloquear nuevas respuestas.'}</div>
        ) : (
          <div className="text-center text-[12px] text-zinc-500 py-2 flex items-center justify-center gap-1">
            {c.kind === 'active' ? 'Espera la respuesta…' : <><Lock size={12} /> {c.kind === 'intercepted' ? 'Conversación interceptada · solo lectura' : 'Chat de solo lectura'}</>}
          </div>
        )}
      </div>
      {zoom && <ZoomViewer id={zoom} title={e.meta.images.find(i => i.id === zoom)?.title ?? ''} caption={e.meta.images.find(i => i.id === zoom)?.caption} info={photoInfo(e, zoom)} onClose={() => setZoom(null)} />}
    </div>
  )
}

/* ---------- Fotos ---------- */
function Photos({ e }: { e: Engine }) {
  const [sel, setSel] = useState<string | null>(null)
  const imgs = e.run.gallery.map(id => e.meta.images.find(i => i.id === id)!).filter(Boolean)
  return (
    <div className="flex-1 scroll-y">
      <h1 className="px-4 pt-3 pb-2 text-2xl font-bold">Fotos</h1>
      <div className="grid grid-cols-2 gap-2 px-3 pb-6">
        {imgs.map(i => (
          <button key={i.id} onClick={() => setSel(i.id)} className="rounded-xl overflow-hidden bg-zinc-900 text-left border border-zinc-800">
            <ImageView id={i.id} className="h-28 overflow-hidden [&>svg]:w-full [&>svg]:h-full [&>svg]:object-cover" />
            <div className="px-2 py-1.5"><div className="text-[12px] font-medium truncate">{i.title}</div><div className="text-[10px] text-zinc-500 truncate">{i.caption}</div></div>
          </button>
        ))}
      </div>
      {sel && <ZoomViewer id={sel} title={e.meta.images.find(i => i.id === sel)!.title} caption={e.meta.images.find(i => i.id === sel)!.caption} info={photoInfo(e, sel)} onClose={() => setSel(null)} />}
    </div>
  )
}

/* ---------- Notas ---------- */
function NoteBody({ e, note }: { e: Engine; note: { id: string; body: string; checklist?: boolean } }) {
  const key = `foundphone.checks.${e.meta.id}.${note.id}`
  const [checks, setChecks] = useState<Record<number, boolean>>(() => { try { return JSON.parse(localStorage.getItem(key) || '{}') } catch { return {} } })
  const toggle = (i: number) => { const n = { ...checks, [i]: !checks[i] }; setChecks(n); sfx.key(); try { localStorage.setItem(key, JSON.stringify(n)) } catch { /* */ } }
  const lines = note.body.split('\n')
  return (
    <div className="text-[14px] leading-relaxed text-zinc-200 space-y-1">
      {lines.map((l, i) => {
        const m = note.checklist && /^(—|•|-)\s?(.*)/.exec(l)
        if (!m) return <div key={i} className="whitespace-pre-wrap min-h-[1em]">{l}</div>
        return (
          <button key={i} onClick={() => toggle(i)} className="w-full text-left flex gap-2 items-start active:scale-[.99]">
            <span className={`mt-1 w-4 h-4 rounded border shrink-0 flex items-center justify-center ${checks[i] ? 'bg-amber-400 border-amber-400 text-black' : 'border-zinc-500'}`}>{checks[i] && <Check size={12} />}</span>
            <span className={checks[i] ? 'line-through text-zinc-500' : ''}>{m[2]}</span>
          </button>
        )
      })}
    </div>
  )
}

function Notes({ e, openPuzzle }: { e: Engine; openPuzzle: (id: string) => void }) {
  const [sel, setSel] = useState<string | null>(null)
  const notes = e.run.notes.map(id => e.meta.notes.find(n => n.id === id)!).filter(Boolean)
  const open = notes.find(n => n.id === sel)
  if (open) return (
    <div className="flex-1 scroll-y px-4 pt-3 pb-8">
      <button onClick={() => setSel(null)} className="flex items-center gap-1 text-amber-400 text-sm mb-3"><ArrowLeft size={16} /> Notas</button>
      <h2 className="text-xl font-bold text-amber-200 mb-1">{open.title}</h2>
      {open.edited && <div className="text-[11px] text-zinc-500 mb-3">Última edición: {open.edited}</div>}
      <NoteBody e={e} note={open} />
    </div>
  )
  return (
    <div className="flex-1 scroll-y">
      <h1 className="px-4 pt-3 pb-2 text-2xl font-bold">Notas</h1>
      <div className="px-3 space-y-2 pb-6">
        {notes.map(n => {
          const locked = !!n.pin && !e.run.openedNotes.includes(n.id)
          return (
            <button key={n.id} onClick={() => locked ? openPuzzle(n.puzzleId!) : setSel(n.id)} className="w-full text-left rounded-xl bg-amber-100/10 border border-amber-200/20 px-3 py-3 flex gap-2 items-center">
              <span className="flex-1 min-w-0"><span className="block font-semibold text-amber-100">{n.title}</span><span className="block text-[12px] text-zinc-400 truncate">{locked ? 'Bloqueada con PIN' : n.preview ?? n.body.split('\n')[0]}</span></span>
              {locked && <Lock size={16} className="text-amber-300" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ---------- Contactos / Teléfono ---------- */
function Contacts({ e, onCall }: { e: Engine; onCall: (who: string) => void }) {
  const [tab, setTab] = useState<'contacts' | 'recent'>('recent')
  const [sel, setSel] = useState<string | null>(null)
  const key = `foundphone.pnotes.${e.meta.id}`
  const [all, setAll] = useState<Record<string, string>>(() => { try { return JSON.parse(localStorage.getItem(key) || '{}') } catch { return {} } })
  const save = (id: string, v: string) => { const n = { ...all, [id]: v }; setAll(n); try { localStorage.setItem(key, JSON.stringify(n)) } catch { /* */ } }
  const list = e.meta.characters.filter(c => c.contact && (c.id !== 'clara' || e.run.unlockedChats.includes('clara')))
  const c = e.meta.characters.find(x => x.id === sel)
  const nm = (id: string) => e.meta.characters.find(x => x.id === id)?.name ?? id
  if (c) return (
    <div className="flex-1 scroll-y px-4 pt-3 pb-8">
      <button onClick={() => setSel(null)} className="flex items-center gap-1 text-emerald-400 text-sm mb-3"><ArrowLeft size={16} /> Contactos</button>
      <div className="flex flex-col items-center"><Avatar id={c.id} name={c.name} color={c.color} size={96} /><h2 className="mt-3 text-xl font-bold">{c.name}</h2><div className="text-sm text-zinc-400">{c.role}</div></div>
      <button onClick={() => onCall(c.id)} className="mt-4 w-full py-2.5 rounded-xl bg-emerald-700 active:scale-95 flex items-center justify-center gap-2 text-sm font-semibold"><PhoneIcon size={16} /> Llamar</button>
      <div className="mt-3 rounded-xl bg-zinc-900 p-3 text-sm"><div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1">Estado</div>{e.statusOf(c.id)} · {e.presenceOf(c.id)}</div>
      <div className="mt-3 rounded-xl bg-zinc-900 p-3 text-sm text-zinc-300"><div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1">Ficha</div>{c.bio}</div>
      <div className="mt-3"><div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1">Mis notas</div>
        <textarea value={all[c.id] ?? ''} onChange={ev => save(c.id, ev.target.value)} placeholder="Anota sospechas, contradicciones, pistas…" className="w-full h-28 rounded-xl bg-zinc-900 border border-zinc-800 p-3 text-sm" /></div>
    </div>
  )
  return (
    <div className="flex-1 flex flex-col min-h-0">
      <h1 className="px-4 pt-3 pb-2 text-2xl font-bold">Teléfono</h1>
      <div className="mx-4 mb-2 flex rounded-lg bg-zinc-900 p-0.5 text-sm">
        {(['recent', 'contacts'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`flex-1 py-1.5 rounded-md ${tab === t ? 'bg-zinc-700' : 'text-zinc-400'}`}>{t === 'recent' ? 'Recientes' : 'Contactos'}</button>)}
      </div>
      <div className="flex-1 scroll-y">
        {tab === 'contacts' ? list.map(ch => (
          <button key={ch.id} onClick={() => setSel(ch.id)} className="w-full flex items-center gap-3 px-4 py-3 border-b border-zinc-900 text-left">
            <Avatar id={ch.id} name={ch.name} color={ch.color} size={44} />
            <span><span className="block font-semibold">{ch.name}</span><span className="block text-[12px] text-zinc-400">{e.statusOf(ch.id)}</span></span>
          </button>
        )) : e.meta.calls.map((cl, i) => {
          const Icon = cl.dir === 'in' ? PhoneIncoming : cl.dir === 'out' ? PhoneOutgoing : PhoneMissed
          return (
            <button key={i} onClick={() => onCall(cl.who)} className="w-full text-left flex items-center gap-3 px-4 py-3 border-b border-zinc-900 active:bg-zinc-900">
              <Icon size={18} className={cl.dir === 'missed' ? 'text-red-400' : cl.dir === 'in' ? 'text-emerald-400' : 'text-sky-400'} />
              <span className="flex-1"><span className={`block font-semibold ${cl.dir === 'missed' ? 'text-red-300' : ''}`}>{nm(cl.who)}</span><span className="block text-[12px] text-zinc-500">{cl.dir === 'missed' ? 'Llamada perdida' : cl.dir === 'in' ? 'Entrante' : 'Saliente'}{cl.dur ? ` · ${cl.dur}` : ''}</span></span>
              <span className="text-right text-[11px] text-zinc-500">{cl.when}<br />{cl.t}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ---------- Herramientas ---------- */
function Tools({ e, openPuzzle }: { e: Engine; openPuzzle: (id: string) => void }) {
  const list = e.run.availablePuzzles.map(id => e.meta.puzzles.find(p => p.id === id)!).filter(Boolean)
  const icon: Record<string, string> = { pin: '🔒', audio: '🎙', triangulate: '📡', decode: '⌨', extract: '🚨' }
  return (
    <div className="flex-1 scroll-y">
      <h1 className="px-4 pt-3 pb-1 text-2xl font-bold">Herramientas</h1>
      <p className="px-4 pb-3 text-[12px] text-zinc-500">Utilidades técnicas del teléfono. Resuélvelas cuando tengas las pistas; nadie te apremia.</p>
      {!list.length && <div className="px-4 py-10 text-center text-zinc-600 text-sm">Todavía no hay herramientas disponibles.<br />Sigue la conversación.</div>}
      <div className="px-3 space-y-2 pb-6">
        {list.map(p => {
          const done = e.run.solved.includes(p.id)
          return (
            <button key={p.id} onClick={() => openPuzzle(p.id)} className={`w-full text-left rounded-xl border px-3 py-3 flex items-center gap-3 ${done ? 'border-emerald-800 bg-emerald-950/20' : 'border-zinc-700 bg-zinc-900'}`}>
              <span className="text-2xl">{icon[p.type]}</span>
              <span className="flex-1"><span className="block font-semibold text-sm">{p.title}</span><span className="block text-[11px] text-zinc-500">{done ? '✔ Resuelto' : 'Disponible'}</span></span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ---------- Ajustes ---------- */
function SettingsApp({ e, settings, setSettings, exit }: { e: Engine; settings: Settings; setSettings: (s: Settings) => void; exit: () => void }) {
  const T = ({ label, on, set }: { label: string; on: boolean; set: (b: boolean) => void }) => (
    <button onClick={() => set(!on)} className="w-full flex items-center justify-between py-2.5 text-sm"><span>{label}</span>
      <span className={`w-10 h-6 rounded-full p-0.5 ${on ? 'bg-emerald-500' : 'bg-zinc-700'}`}><span className={`block w-5 h-5 rounded-full bg-white transition ${on ? 'translate-x-4' : ''}`} /></span></button>
  )
  return (
    <div className="flex-1 scroll-y px-4 pt-3 pb-8">
      <h1 className="text-2xl font-bold mb-3">Ajustes</h1>
      <button onClick={exit} className="w-full py-3 rounded-xl bg-emerald-700 font-semibold flex items-center justify-center gap-2"><HomeIcon size={16} /> Volver al Hub / Mapa de Rutas</button>
      <div className="mt-4 rounded-xl bg-zinc-900 px-4 divide-y divide-zinc-800">
        <T label="Sonido" on={settings.sound} set={b => setSettings({ ...settings, sound: b })} />
        <T label="Modo Dev / Testing" on={settings.dev} set={b => setSettings({ ...settings, dev: b })} />
        {settings.dev && <T label="Velocidad ×10" on={settings.fast} set={b => setSettings({ ...settings, fast: b })} />}
        {settings.dev && <T label="Inspector de flags" on={settings.inspector} set={b => setSettings({ ...settings, inspector: b })} />}
      </div>
      <div className="mt-4 text-[11px] text-zinc-600">Capítulo {e.run.chapter} · {e.run.nodeId}</div>
    </div>
  )
}

/* ---------- Resumen de capítulo / final ---------- */
function Summary({ e, hub }: { e: Engine; hub: () => void }) {
  const s = e.run.summary!
  const end = s.ending ? e.meta.endings.find(x => x.code === s.ending) : null
  return (
    <div className="absolute inset-0 z-[80] bg-black flex flex-col items-center justify-center p-6 text-center pop scroll-y">
      <div className="text-[11px] tracking-[.3em] text-zinc-500">{s.ending ? 'FINAL ALCANZADO' : `CAPÍTULO ${s.chapter} COMPLETADO`}</div>
      {end ? (
        <>
          <div className="mt-3 text-3xl font-black text-emerald-400">{s.ending}</div>
          <div className="text-xl font-bold mt-1">{end.title}</div>
          <div className="text-[11px] uppercase mt-1 text-amber-400">{end.tone}</div>
          <p className="mt-4 text-sm text-zinc-300 max-w-[300px]">{end.summary}</p>
        </>
      ) : <div className="mt-3 text-2xl font-bold">Ruta <span className="text-emerald-400">{s.branch}</span></div>}
      <ul className="mt-5 space-y-2 text-sm text-zinc-300 text-left max-w-[320px]">{s.lines.map((l, i) => <li key={i} className="flex gap-2"><span className="text-emerald-500">▸</span>{l}</li>)}</ul>
      <div className="mt-8 flex flex-col gap-2 w-full max-w-[260px]">
        {!s.ending && <button onClick={() => e.continueAfterSummary()} className="py-3 rounded-xl bg-emerald-600 font-semibold">Continuar al capítulo {s.chapter + 1}</button>}
        <button onClick={hub} className="py-3 rounded-xl bg-zinc-800">{s.ending ? 'Ver Mapa de Rutas' : 'Salir al Hub'}</button>
      </div>
    </div>
  )
}

function DevInspector({ e }: { e: Engine }) {
  return (
    <div className="absolute bottom-10 right-2 z-[90] w-52 rounded-lg bg-black/90 border border-fuchsia-500 p-2 font-mono text-[10px] text-fuchsia-200">
      <div className="font-bold mb-1">DEV · cap {e.run.chapter} · {e.run.nodeId}</div>
      <pre className="whitespace-pre-wrap max-h-28 scroll-y">{JSON.stringify(e.run.flags, null, 1)}</pre>
      <div className="flex gap-1 mt-1">
        <button onClick={() => e.devSolvePending()} className="flex-1 rounded bg-fuchsia-700 py-1">Saltar puzle</button>
        <button onClick={() => e.devSkipChapter()} className="flex-1 rounded bg-fuchsia-700 py-1">Saltar cap.</button>
      </div>
    </div>
  )
}

/* ---------- Llamadas ---------- */
function callOutcome(e: Engine, who: string): [string, string] {
  switch (who) {
    case 'mateo': return e.run.signal === 'Sin servicio' ? ['Sin cobertura', 'La llamada no se ha podido completar.'] : ['Ha colgado', 'Mateo rechaza la llamada. Te llega un mensaje: «No llames. Escribe, por favor.»']
    case 'elena': return ['Buzón de voz', '«Soy Elena. No puedo coger el teléfono. Deja un mensaje o escribe, que es más rápido.»']
    case 'mama': return ['No contesta', 'Suena seis veces y se corta. Quizá es mejor así.']
    case 'lucia': return ['Buzón de voz', '«Hola, soy Lucía. Si es por trabajo, escribid a la redacción.»']
    case 'sombra': return ['Llamada bloqueada por la red', 'Este número no admite llamadas entrantes.']
    case 'clara': return ['Sin conexión', 'Terminal de emergencia: solo mensajes de texto.']
    default: return ['No contesta', '']
  }
}
function CallScreen({ e, who, end }: { e: Engine; who: string; end: () => void }) {
  const ch = e.meta.characters.find(c => c.id === who)
  const [stage, setStage] = useState<'dial' | 'res'>('dial')
  useEffect(() => { sfx.call(); const t = setTimeout(() => { setStage('res'); sfx.fail() }, 3000); return () => clearTimeout(t) }, [])
  const [st, line] = callOutcome(e, who)
  return (
    <div className="absolute inset-0 z-[72] bg-gradient-to-b from-zinc-900 to-black flex flex-col items-center pt-24 pop">
      {ch && <Avatar id={ch.id} name={ch.name} color={ch.color} size={96} />}
      <div className="mt-4 text-2xl font-semibold">{ch?.name ?? who}</div>
      <div className={`mt-1 text-sm ${stage === 'dial' ? 'text-zinc-400 animate-pulse' : 'text-amber-300'}`}>{stage === 'dial' ? 'Llamando…' : st}</div>
      {stage === 'res' && line && <p className="mt-4 px-10 text-center text-[13px] text-zinc-300">{line}</p>}
      <button onClick={end} aria-label="Colgar" className="mt-auto mb-16 w-16 h-16 rounded-full bg-red-600 active:scale-90 flex items-center justify-center"><PhoneOff size={26} /></button>
    </div>
  )
}

/* ---------- Pantalla de bloqueo ---------- */
function LockScreen({ e, unlock }: { e: Engine; unlock: () => void }) {
  const [out, setOut] = useState(false)
  const rows: { title: string; text: string }[] = []
  if (e.run.chapter === 1) rows.push({ title: 'Llamada perdida · Mamá', text: '01:09 · 3 llamadas perdidas' })
  for (const c of e.meta.chats) {
    const n = e.run.unread[c.id]; if (!n || !e.run.unlockedChats.includes(c.id)) continue
    const last = (e.run.messages[c.id] ?? []).filter(m => !m.system).slice(-1)[0]
    if (last) rows.push({ title: `${c.title}${n > 1 ? ` (${n})` : ''}`, text: last.audioId ? '🎙 Nota de voz' : last.text })
  }
  const go = () => { setOut(true); setTimeout(unlock, 330) }
  return (
    <div onClick={go} className={`absolute inset-0 z-[68] flex flex-col items-center text-center cursor-pointer lockin ${out ? 'slideup' : ''}`}>
      <Wallpaper />
      <div className="relative pt-20 w-full px-5 flex-1 flex flex-col items-center">
        <div className="text-[13px] text-zinc-300 tracking-wide">Sábado, 13 de noviembre</div>
        <div className="text-[84px] leading-none font-thin mt-1">{e.run.time}</div>
        <div className="mt-8 w-full space-y-2 text-left">
          {rows.slice(0, 2).map((r, i) => (
            <div key={i} className="rounded-2xl bg-black/45 backdrop-blur border border-white/10 px-4 py-2.5 pop">
              <div className="text-[11px] font-semibold text-zinc-300 flex items-center gap-1"><Bell size={11} /> {r.title}</div>
              <div className="text-[13px] text-white truncate">{r.text}</div>
            </div>
          ))}
          {!rows.length && <div className="text-center text-xs text-zinc-400">Sin notificaciones recientes</div>}
        </div>
        <div className="mt-auto mb-10 text-xs text-zinc-300 animate-pulse">Toca o desliza para desbloquear</div>
      </div>
    </div>
  )
}

/* ---------- Teléfono / SO ---------- */
const APPS: { id: AppId; label: string; Icon: typeof MessageCircle; bg: string }[] = [
  { id: 'messages', label: 'Mensajes', Icon: MessageCircle, bg: 'from-emerald-400 to-emerald-700' },
  { id: 'photos', label: 'Fotos', Icon: ImageIcon, bg: 'from-pink-400 to-orange-500' },
  { id: 'notes', label: 'Notas', Icon: StickyNote, bg: 'from-amber-300 to-amber-600' },
  { id: 'contacts', label: 'Teléfono', Icon: Users, bg: 'from-sky-400 to-blue-700' },
  { id: 'tools', label: 'Herramientas', Icon: Wrench, bg: 'from-zinc-500 to-zinc-800' },
  { id: 'settings', label: 'Ajustes', Icon: Cog, bg: 'from-slate-400 to-slate-700' },
]

export default function Phone({ engine: e, settings, setSettings, exit }: { engine: Engine; settings: Settings; setSettings: (s: Settings) => void; exit: () => void }) {
  useEngine(e)
  const [app, setApp] = useState<AppId | null>(null)
  const [chat, setChat] = useState<string | null>(null)
  const [puzzle, setPuzzle] = useState<string | null>(null)
  const [calling, setCalling] = useState<string | null>(null)
  const [locked, setLocked] = useState(true)
  const [vib, setVib] = useState(false)
  useEffect(() => { if (e.session > 0) { setLocked(true); setApp(null); setChat(null) } }, [e.session])
  useEffect(() => { if (e.shake > 0) { setVib(true); const t = setTimeout(() => setVib(false), 480); return () => clearTimeout(t) } }, [e.shake])
  useEffect(() => { setSound(settings.sound) }, [settings.sound])
  useEffect(() => { e.setView({ app, chatId: app === 'messages' ? chat : null }) }, [app, chat])
  useEffect(() => () => stopVoiceNote(), [])
  const go = (a: AppId | null, c?: string | null) => { setApp(a); setChat(c ?? null) }
  const home = () => { setPuzzle(null); go(null) }
  const totalUnread = Object.values(e.run.unread).reduce((a, b) => a + b, 0)
  const badge = (id: AppId) => id === 'messages' ? totalUnread : id === 'photos' ? e.run.badge.photos ?? 0 : id === 'notes' ? e.run.badge.notes ?? 0 : id === 'tools' ? e.toolsBadge : 0
  const [d, setD] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setD(new Date()), 30000); return () => clearInterval(t) }, [])
  return (
    <div className={`w-full h-[100dvh] sm:w-[390px] sm:h-[820px] sm:max-h-[94dvh] sm:rounded-[46px] sm:border-[10px] sm:border-zinc-800 sm:shadow-[0_0_80px_rgba(16,185,129,.12)] relative overflow-hidden bg-zinc-950 flex flex-col text-zinc-100 ${vib ? 'vib' : ''}`}>
      <StatusBar e={e} settings={settings} setSettings={setSettings} />
      {!locked && <Banners e={e} go={go} />}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {app === null ? (
          <div className="absolute inset-0 homein">
            <Wallpaper />
            <div className="relative pt-14 px-6">
              <div className="text-center mt-4">
                <div className="text-[64px] leading-none font-extralight tracking-tight">{e.run.time}</div>
                <div className="text-sm text-zinc-300 mt-1">Sábado, 13 de noviembre</div>
              </div>
              <div className="mt-6 rounded-2xl bg-black/35 backdrop-blur px-4 py-3 text-xs text-zinc-300 border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500">Teléfono de</div>
                <div className="text-base font-semibold text-white">Clara Vega</div>
                <div className="text-zinc-400">Último acceso registrado · 03:14</div>
              </div>
              <div className="grid grid-cols-4 gap-y-6 gap-x-2 mt-10">
                {APPS.map(({ id, label, Icon, bg }) => {
                  const n = badge(id)
                  return (
                    <button key={id} onClick={() => go(id)} className="flex flex-col items-center gap-1.5 active:scale-95 transition">
                      <span className="relative">
                        <span className={`w-[58px] h-[58px] rounded-[16px] bg-gradient-to-br ${bg} flex items-center justify-center shadow-lg`}><Icon size={28} /></span>
                        {n > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center border-2 border-zinc-900">{n}</span>}
                      </span>
                      <span className="text-[11px] text-white drop-shadow">{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ) : (
          <div key={app} className="appin flex-1 flex flex-col min-h-0 pt-9 bg-zinc-950">
            {app === 'messages' && (chat ? <ChatView e={e} id={chat} back={() => setChat(null)} /> : <ChatList e={e} open={setChat} />)}
            {app === 'photos' && <Photos e={e} />}
            {app === 'notes' && <Notes e={e} openPuzzle={setPuzzle} />}
            {app === 'contacts' && <Contacts e={e} onCall={setCalling} />}
            {app === 'tools' && <Tools e={e} openPuzzle={setPuzzle} />}
            {app === 'settings' && <SettingsApp e={e} settings={settings} setSettings={setSettings} exit={exit} />}
          </div>
        )}
      </div>
      <button aria-label="Inicio" onClick={home} className="h-6 shrink-0 w-full flex items-center justify-center z-[75] bg-transparent"><span className="block w-32 h-1.5 rounded-full bg-white/70" /></button>
      {calling && <CallScreen e={e} who={calling} end={() => setCalling(null)} />}
      {locked && <LockScreen e={e} unlock={() => setLocked(false)} />}
      {puzzle && <PuzzleById engine={e} id={puzzle} onClose={() => setPuzzle(null)} />}
      {e.run.summary && <Summary e={e} hub={exit} />}
      {settings.dev && settings.inspector && <DevInspector e={e} />}
    </div>
  )
}
