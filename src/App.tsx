import { useEffect, useState } from 'react'
import type { Settings, StoryIndexEntry, StoryMeta } from './engine/types'
import { loadSettings, saveSettings } from './engine/storage'
import { Engine } from './engine/engine'
import Hub from './components/Hub'
import Phone from './components/Phone'

export type Launch = { mode: 'resume' } | { mode: 'new' } | { mode: 'restart'; chapter: number; route: string }

function Player({ entry, launch, settings, setSettings, exit }: { entry: StoryIndexEntry; launch: Launch; settings: Settings; setSettings: (s: Settings) => void; exit: () => void }) {
  const [engine, setEngine] = useState<Engine | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let dead = false
    let eng: Engine | null = null
    ;(async () => {
      try {
        const base = `${import.meta.env.BASE_URL}stories/${entry.path ?? entry.id}`
        const meta: StoryMeta = await (await fetch(`${base}/meta.json`)).json()
        eng = new Engine(meta, base, settings)
        if (launch.mode === 'restart') await eng.restartAt(launch.chapter, launch.route)
        else await eng.start(launch.mode === 'new' ? 'new' : 'resume')
        if (!dead) setEngine(eng)
      } catch (e) { setErr(String(e)) }
    })()
    return () => { dead = true; eng?.stop() }
  }, [entry.id])
  useEffect(() => { engine?.setSettings(settings) }, [settings, engine])
  if (err) return <div className="p-6 text-red-400">{err}</div>
  if (!engine) return <div className="p-6 text-zinc-400">Cargando…</div>
  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-[#08080c]">
      <button onClick={exit} className="hidden sm:flex fixed top-4 left-4 items-center gap-1 text-xs text-zinc-600 hover:text-zinc-300">← Hub</button>
      <Phone engine={engine} settings={settings} setSettings={setSettings} exit={exit} />
    </div>
  )
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [play, setPlay] = useState<{ entry: StoryIndexEntry; launch: Launch } | null>(null)
  const update = (s: Settings) => { setSettings(s); saveSettings(s) }
  if (play) return <Player entry={play.entry} launch={play.launch} settings={settings} setSettings={update} exit={() => setPlay(null)} />
  return <Hub settings={settings} setSettings={update} onPlay={(entry, launch) => setPlay({ entry, launch })} />
}
