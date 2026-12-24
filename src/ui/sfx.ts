import type { Amb, Floor } from '../game/map'
import type { FxKind } from '../game/types'

/* Âm thanh tự tổng hợp bằng WebAudio: không cần file, nhẹ, chạy được trên điện thoại.
   Ba đường: hiệu ứng, nhạc nền, tiếng nền từng phòng. */

const KEY = 'xcc.sound'
const KEY_VOL = 'xcc.vol'
let ctx: AudioContext | null = null
let master: GainNode | null = null
let sfxBus: GainNode | null = null
let musicBus: GainNode | null = null
let on = localStorage.getItem(KEY) !== 'off'

interface Vol {
  sfx: number
  music: number
}
let vol: Vol = (() => {
  try {
    return { sfx: 0.8, music: 0.45, ...JSON.parse(localStorage.getItem(KEY_VOL) ?? '{}') }
  } catch {
    return { sfx: 0.8, music: 0.45 }
  }
})()

export const soundOn = () => on
export const volumes = () => ({ ...vol })
export function setSound(v: boolean) {
  on = v
  localStorage.setItem(KEY, v ? 'on' : 'off')
  if (master) master.gain.value = v ? 0.6 : 0
}
export function setVolume(patch: Partial<Vol>) {
  vol = { ...vol, ...patch }
  localStorage.setItem(KEY_VOL, JSON.stringify(vol))
  if (sfxBus) sfxBus.gain.value = vol.sfx
  if (musicBus) musicBus.gain.value = vol.music * 0.5
}

/** gọi trong một cú chạm/bấm phím để trình duyệt cho phép phát tiếng */
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = on ? 0.6 : 0
    master.connect(ctx.destination)
    sfxBus = ctx.createGain()
    sfxBus.gain.value = vol.sfx
    sfxBus.connect(master)
    musicBus = ctx.createGain()
    musicBus.gain.value = vol.music * 0.5
    musicBus.connect(master)
  }
  if (ctx.state === 'suspended') void ctx.resume()
}

type Bus = 'sfx' | 'music'
const bus = (b: Bus) => (b === 'music' ? musicBus : sfxBus)

function tone(freq: number, dur: number, opts: { type?: OscillatorType; at?: number; to?: number; vol?: number; attack?: number; bus?: Bus } = {}) {
  const out = bus(opts.bus ?? 'sfx')
  if (!ctx || !out) return
  const t0 = ctx.currentTime + (opts.at ?? 0)
  const o = ctx.createOscillator()
  const gn = ctx.createGain()
  o.type = opts.type ?? 'sine'
  o.frequency.setValueAtTime(freq, t0)
  if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur)
  const v = opts.vol ?? 0.3
  gn.gain.setValueAtTime(0.0001, t0)
  gn.gain.exponentialRampToValueAtTime(v, t0 + (opts.attack ?? 0.01))
  gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(gn).connect(out)
  o.start(t0)
  o.stop(t0 + dur + 0.02)
}

let noiseBuf: AudioBuffer | null = null
function noise(dur: number, opts: { at?: number; vol?: number; freq?: number; q?: number; sweep?: number; bus?: Bus; type?: BiquadFilterType } = {}) {
  const out = bus(opts.bus ?? 'sfx')
  if (!ctx || !out) return
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const t0 = ctx.currentTime + (opts.at ?? 0)
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf
  const f = ctx.createBiquadFilter()
  f.type = opts.type ?? 'bandpass'
  f.frequency.setValueAtTime(opts.freq ?? 1200, t0)
  if (opts.sweep) f.frequency.exponentialRampToValueAtTime(opts.sweep, t0 + dur)
  f.Q.value = opts.q ?? 1.2
  const gn = ctx.createGain()
  gn.gain.setValueAtTime(opts.vol ?? 0.4, t0)
  gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(f).connect(gn).connect(out)
  src.start(t0, Math.random() * 1.5)
  src.stop(t0 + dur + 0.05)
}

export function play(k: FxKind | 'click' | 'tick' | 'wrong') {
  if (!on || !ctx) return
  switch (k) {
    case 'click':
      tone(660, 0.06, { type: 'triangle', vol: 0.15 })
      break
    case 'tick':
      tone(1200, 0.04, { type: 'square', vol: 0.06 })
      break
    case 'wrong':
      tone(220, 0.18, { type: 'sawtooth', vol: 0.12, to: 160 })
      break
    case 'task':
      tone(660, 0.12, { type: 'triangle', vol: 0.25 })
      tone(990, 0.22, { type: 'triangle', vol: 0.25, at: 0.09 })
      tone(1320, 0.3, { type: 'sine', vol: 0.15, at: 0.18 })
      break
    case 'kill':
      noise(0.18, { vol: 0.6, freq: 500, sweep: 120 })
      tone(180, 0.35, { type: 'square', vol: 0.18, to: 60 })
      break
    case 'arrest':
      for (let i = 0; i < 4; i++) tone(i % 2 ? 700 : 950, 0.14, { type: 'square', vol: 0.12, at: i * 0.14 })
      break
    case 'report':
      tone(880, 0.12, { type: 'square', vol: 0.16 })
      tone(660, 0.12, { type: 'square', vol: 0.16, at: 0.14 })
      tone(880, 0.12, { type: 'square', vol: 0.16, at: 0.28 })
      tone(660, 0.3, { type: 'square', vol: 0.16, at: 0.42 })
      break
    case 'bell':
      for (let i = 0; i < 3; i++) {
        tone(1568, 1.1, { type: 'sine', vol: 0.25, at: i * 0.28 })
        tone(2350, 0.6, { type: 'sine', vol: 0.08, at: i * 0.28 })
      }
      break
    case 'blackout':
      tone(300, 0.6, { type: 'sawtooth', vol: 0.18, to: 40 })
      noise(0.25, { vol: 0.3, freq: 2500, at: 0.05 })
      break
    case 'power':
      tone(80, 0.5, { type: 'sawtooth', vol: 0.12, to: 240 })
      tone(480, 0.2, { type: 'triangle', vol: 0.15, at: 0.45 })
      break
    case 'vent':
    case 'hide':
      noise(0.35, { vol: 0.35, freq: 300, sweep: 1400, q: 2 })
      tone(140, 0.25, { type: 'sine', vol: 0.2, to: 300 })
      break
    case 'sniff':
      for (let i = 0; i < 3; i++) noise(0.09, { vol: 0.3, freq: 3000, at: i * 0.13, q: 3 })
      break
    case 'disguise':
    case 'invis':
      tone(400, 0.4, { type: 'sine', vol: 0.2, to: 1200 })
      tone(600, 0.4, { type: 'triangle', vol: 0.12, to: 1800, at: 0.05 })
      break
    case 'door':
      noise(0.08, { vol: 0.5, freq: 700, q: 4 })
      tone(110, 0.18, { type: 'square', vol: 0.12, at: 0.02, to: 70 })
      tone(1800, 0.05, { type: 'square', vol: 0.06, at: 0.12 })
      break
    case 'trap':
      noise(0.06, { vol: 0.6, freq: 2400, q: 6 })
      tone(900, 0.12, { type: 'square', vol: 0.15, to: 300 })
      break
    case 'howl':
      tone(420, 1.4, { type: 'sawtooth', vol: 0.1, to: 620, attack: 0.3 })
      tone(424, 1.4, { type: 'sine', vol: 0.18, to: 640, attack: 0.3 })
      break
    case 'alarm':
      for (let i = 0; i < 6; i++) tone(i % 2 ? 620 : 820, 0.16, { type: 'square', vol: 0.12, at: i * 0.17 })
      break
    case 'shot':
      noise(0.5, { vol: 0.9, freq: 900, sweep: 120, q: 0.6, type: 'lowpass' })
      tone(90, 0.4, { type: 'square', vol: 0.25, to: 40 })
      noise(0.9, { vol: 0.12, freq: 400, q: 0.5, at: 0.15, type: 'lowpass' })
      break
    case 'bug':
      tone(2400, 0.05, { type: 'square', vol: 0.06 })
      tone(3000, 0.05, { type: 'square', vol: 0.06, at: 0.08 })
      break
    case 'guard':
      tone(330, 0.5, { type: 'sine', vol: 0.2, to: 660 })
      tone(495, 0.5, { type: 'triangle', vol: 0.1, to: 990, at: 0.05 })
      break
    case 'block':
      tone(1200, 0.3, { type: 'triangle', vol: 0.25, to: 600 })
      noise(0.15, { vol: 0.4, freq: 3000, q: 2 })
      break
    case 'fixed':
      tone(523, 0.12, { type: 'triangle', vol: 0.2 })
      tone(784, 0.2, { type: 'triangle', vol: 0.2, at: 0.1 })
      break
    case 'eject':
      tone(520, 0.9, { type: 'triangle', vol: 0.18, to: 130 })
      break
    case 'win':
      ;[523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, { type: 'triangle', vol: 0.22, at: i * 0.13 }))
      break
    case 'lose':
      ;[392, 349, 311, 262].forEach((f, i) => tone(f, 0.4, { type: 'triangle', vol: 0.2, at: i * 0.18 }))
      break
  }
}

/* ---------- bước chân: âm sắc theo loại sàn ---------- */

const STEP: Record<Floor, { f: number; q: number; v: number }> = {
  wood: { f: 420, q: 2, v: 0.14 },
  woodDark: { f: 360, q: 2, v: 0.14 },
  woodRed: { f: 380, q: 2, v: 0.14 },
  tile: { f: 1700, q: 3, v: 0.09 },
  tileBlue: { f: 1900, q: 3, v: 0.09 },
  checker: { f: 1600, q: 3, v: 0.09 },
  carpet: { f: 260, q: 0.8, v: 0.07 },
  carpetBlue: { f: 260, q: 0.8, v: 0.07 },
  concrete: { f: 1100, q: 1.5, v: 0.1 },
  grass: { f: 3200, q: 0.7, v: 0.07 },
  stone: { f: 1300, q: 2, v: 0.1 },
  terracotta: { f: 1450, q: 2.5, v: 0.1 },
  dirt: { f: 700, q: 0.9, v: 0.08 },
}
export function step(floor: Floor) {
  if (!on || !ctx) return
  const s = STEP[floor]
  noise(0.07, { vol: s.v, freq: s.f * (0.9 + Math.random() * 0.2), q: s.q })
}

/* ---------- nhạc nền tự sinh ---------- */

type Mood = 'play' | 'meet' | null
let mood: Mood = null
let musicTimer: number | undefined
let beat = 0
// ngũ cung: đô rê mi son la — vui nhẹ; họp thì giọng thứ, chậm, căng
const PLAY_SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3]
const MEET_SCALE = [220, 261.6, 293.7, 329.6, 392, 440]

export function setMusic(m: Mood) {
  if (m === mood) return
  mood = m
  if (musicTimer) window.clearInterval(musicTimer)
  musicTimer = undefined
  beat = 0
  if (!m) return
  const ms = m === 'play' ? 340 : 430
  musicTimer = window.setInterval(() => {
    if (!on || !ctx || ctx.state !== 'running') return
    beat++
    if (mood === 'play') {
      // bass mỗi 4 nhịp, giai điệu chấm phá
      if (beat % 4 === 1) tone([130.8, 110, 146.8, 98][((beat / 16) | 0) % 4], 1.1, { type: 'triangle', vol: 0.22, bus: 'music', attack: 0.02 })
      if (Math.random() < 0.55) tone(PLAY_SCALE[(Math.random() * PLAY_SCALE.length) | 0], 0.45, { type: 'sine', vol: 0.14, bus: 'music' })
      if (beat % 2 === 0) noise(0.03, { vol: 0.05, freq: 6000, q: 1, bus: 'music' })
    } else {
      if (beat % 2 === 1) tone(beat % 8 < 4 ? 110 : 98, 0.8, { type: 'sawtooth', vol: 0.08, bus: 'music' })
      tone(1000, 0.03, { type: 'square', vol: 0.04, bus: 'music' })
      if (beat % 4 === 0 && Math.random() < 0.7) tone(MEET_SCALE[(Math.random() * MEET_SCALE.length) | 0], 0.9, { type: 'triangle', vol: 0.1, bus: 'music' })
    }
  }, ms)
}

/* ---------- tiếng nền từng phòng ---------- */

let room = ''
let ambTimer: number | undefined
let humOsc: OscillatorNode | null = null
let humGain: GainNode | null = null

function setHum(freq: number | null) {
  if (!ctx || !sfxBus) return
  if (!humOsc) {
    humOsc = ctx.createOscillator()
    humOsc.type = 'sine'
    humGain = ctx.createGain()
    humGain.gain.value = 0
    humOsc.connect(humGain).connect(sfxBus)
    humOsc.start()
  }
  const t = ctx.currentTime
  humGain!.gain.cancelScheduledValues(t)
  humGain!.gain.linearRampToValueAtTime(freq && on ? 0.025 : 0, t + 0.6)
  if (freq) humOsc.frequency.setValueAtTime(freq, t)
}

export function setAmbience(id: Amb | '') {
  if (id === room) return
  room = id
  setHum(id === 'hum' ? 58 : id === 'humLow' ? 45 : null)
  if (!ambTimer) {
    ambTimer = window.setInterval(() => {
      if (!on || !ctx || ctx.state !== 'running') return
      const r = Math.random()
      switch (room) {
        case 'drip': // nước nhỏ giọt
          if (r < 0.35) tone(1400 + Math.random() * 600, 0.08, { type: 'sine', vol: 0.06, to: 700 })
          break
        case 'birds': // chim hót
          if (r < 0.12) for (let i = 0; i < 3; i++) tone(2600 + Math.random() * 800, 0.07, { type: 'sine', vol: 0.05, at: i * 0.1, to: 3400 })
          break
        case 'clock': // đồng hồ treo tường
          tone(1700, 0.02, { type: 'square', vol: 0.025 })
          break
        case 'chime': // chuông gió
          if (r < 0.08) tone([1760, 2093, 2349][(Math.random() * 3) | 0], 1.5, { type: 'sine', vol: 0.04 })
          break
        case 'metal': // tiếng kim loại lách cách
          if (r < 0.05) tone(3000, 0.15, { type: 'triangle', vol: 0.03, to: 2400 })
          break
        case 'piano': // ai đó lỡ tay chạm phím đàn
          if (r < 0.07) [0, 1, 2].forEach((k) => tone(PLAY_SCALE[(Math.random() * PLAY_SCALE.length) | 0], 0.7, { type: 'triangle', vol: 0.03, at: k * 0.22 }))
          break
        case 'chatter': // tiếng xì xào xa xa
          if (r < 0.3) noise(0.25, { vol: 0.03, freq: 500, q: 3 })
          break
        case 'musicbox': // hộp nhạc lâu lâu kêu
          if (r < 0.06) tone(PLAY_SCALE[(Math.random() * PLAY_SCALE.length) | 0] * 2, 0.4, { type: 'sine', vol: 0.035 })
          break
      }
    }, 1000)
  }
}

/** app chạy nền (nghe điện thoại, chuyển app): tắt hẳn bộ phát tiếng cho đỡ tốn pin */
export function pauseAudio(paused: boolean) {
  if (!ctx) return
  if (paused && ctx.state === 'running') void ctx.suspend()
  if (!paused && ctx.state === 'suspended') void ctx.resume()
}

export function stopAll() {
  setMusic(null)
  setHum(null)
  room = ''
  if (ambTimer) window.clearInterval(ambTimer)
  ambTimer = undefined
}
