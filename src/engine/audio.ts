// Todo el sonido se sintetiza con Web Audio API: cero archivos de audio.
let ctx: AudioContext | null = null
let enabled = true

export function setSound(on: boolean) { enabled = on }
function ac(): AudioContext | null {
  if (!enabled) return null
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch { return null }
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.08, when = 0, slideTo?: number) {
  const c = ac(); if (!c) return
  const o = c.createOscillator(); const g = c.createGain()
  const t0 = c.currentTime + when
  o.type = type; o.frequency.setValueAtTime(freq, t0)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02)
}

export const sfx = {
  message() { tone(880, 0.12, 'sine', 0.07); tone(1320, 0.18, 'sine', 0.06, 0.09) },
  typing() { tone(520 + Math.random() * 80, 0.03, 'square', 0.015) },
  send() { tone(660, 0.08, 'triangle', 0.06); tone(990, 0.1, 'triangle', 0.05, 0.06) },
  alert() { for (let i = 0; i < 3; i++) tone(i % 2 ? 620 : 880, 0.16, 'sawtooth', 0.07, i * 0.2) },
  call() { for (let i = 0; i < 4; i++) { tone(440, 0.25, 'sine', 0.08, i * 0.6); tone(480, 0.25, 'sine', 0.08, i * 0.6) } },
  ok() { tone(523, 0.1, 'triangle', 0.07); tone(659, 0.1, 'triangle', 0.07, 0.1); tone(784, 0.25, 'triangle', 0.08, 0.2) },
  fail() { tone(220, 0.25, 'sawtooth', 0.07); tone(160, 0.3, 'sawtooth', 0.07, 0.2) },
  key() { tone(700, 0.04, 'square', 0.03) },
  beep() { tone(1000, 0.06, 'square', 0.05) },
}

function noiseBuffer(c: AudioContext, secs = 2): AudioBuffer {
  const b = c.createBuffer(1, c.sampleRate * secs, c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}

/** Voz sintetizada + estática. quality 0..1 (1 = señal limpia). */
export class StaticVoice {
  private c: AudioContext | null
  private nodes: AudioNode[] = []
  private noiseG!: GainNode
  private voiceG!: GainNode
  private bp!: BiquadFilterNode
  private lp!: BiquadFilterNode
  private running = false
  constructor() { this.c = ac() }
  start(quality = 0) {
    const c = this.c; if (!c || this.running) return
    this.running = true
    const noise = c.createBufferSource(); noise.buffer = noiseBuffer(c); noise.loop = true
    this.bp = c.createBiquadFilter(); this.bp.type = 'bandpass'; this.bp.frequency.value = 1800; this.bp.Q.value = 0.7
    this.noiseG = c.createGain(); this.noiseG.gain.value = 0.2
    noise.connect(this.bp).connect(this.noiseG).connect(c.destination)
    const osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 118
    const vib = c.createOscillator(); vib.frequency.value = 5.2
    const vibG = c.createGain(); vibG.gain.value = 6
    vib.connect(vibG).connect(osc.frequency)
    const syl = c.createOscillator(); syl.frequency.value = 3.1
    const sylG = c.createGain(); sylG.gain.value = 0.5
    this.voiceG = c.createGain(); this.voiceG.gain.value = 0
    syl.connect(sylG).connect(this.voiceG.gain)
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 600
    osc.connect(this.lp).connect(this.voiceG).connect(c.destination)
    ;[noise, osc, vib, syl].forEach(n => (n as any).start())
    this.nodes = [noise, osc, vib, syl, this.noiseG, this.voiceG, this.bp, this.lp, vibG, sylG]
    this.setQuality(quality, 50)
  }
  /** freqNorm 0..100 mueve el filtro de banda de la estática */
  setQuality(q: number, freqNorm: number) {
    const c = this.c; if (!c || !this.running) return
    const t = c.currentTime
    this.noiseG.gain.setTargetAtTime(0.02 + (1 - q) * 0.28, t, 0.05)
    this.voiceG.gain.setTargetAtTime(0.03 + q * 0.12, t, 0.05)
    this.lp.frequency.setTargetAtTime(500 + q * 1800, t, 0.05)
    this.bp.frequency.setTargetAtTime(300 + freqNorm * 40, t, 0.05)
  }
  stop() {
    if (!this.running) return
    this.running = false
    this.nodes.forEach(n => { try { (n as any).stop?.() } catch { /* */ } try { n.disconnect() } catch { /* */ } })
    this.nodes = []
  }
}

/** Pulso que se acelera cerca del objetivo (puzle de frecuencia rápida). */
export class Pulser {
  private id: number | null = null
  private rate = 0.4
  private pitch = 600
  start() {
    const tick = () => {
      tone(this.pitch, 0.05, 'square', 0.05)
      this.id = window.setTimeout(tick, Math.max(70, 900 - this.rate * 800))
    }
    if (this.id === null) tick()
  }
  set(closeness: number, freq: number) { this.rate = closeness; this.pitch = 300 + freq * 9 }
  stop() { if (this.id !== null) { clearTimeout(this.id); this.id = null } }
}

let voiceNote: StaticVoice | null = null
export function playVoiceNote(clean: boolean, seconds: number, onEnd: () => void): () => void {
  stopVoiceNote()
  const v = new StaticVoice(); voiceNote = v
  v.start(clean ? 0.95 : 0.12); v.setQuality(clean ? 0.95 : 0.12, 50)
  const id = window.setTimeout(() => { stopVoiceNote(); onEnd() }, seconds * 1000)
  return () => { clearTimeout(id); stopVoiceNote() }
}
export function stopVoiceNote() { voiceNote?.stop(); voiceNote = null }
