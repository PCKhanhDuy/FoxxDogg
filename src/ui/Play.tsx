import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowDownToDot,
  Bell,
  Bomb,
  Crosshair,
  Ear,
  Shield,
  DoorClosed,
  Droplets,
  EyeOff,
  Flame,
  Heart,
  Shovel,
  Target,
  Dog,
  Hand,
  LogOut,
  Map as MapIcon,
  Maximize,
  Minimize,
  Pause,
  Play as PlayIcon,
  Smartphone,
  MapPin,
  Megaphone,
  Music,
  Power,
  Siren,
  Skull,
  Users,
  VenetianMask,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react'
import { ALL_SPOTS, MAP, ROOMS, roomAt, roomById, roomName } from '../game/map'
import { ROLES } from '../game/roles'
import {
  BLACKOUT_MAX,
  FIX_TIME,
  FIRE_HOLD,
  PIPE_HOLD,
  PIPE_KEEP,
  SAB_NAMES,
  bodyNear,
  canBell,
  canKill,
  canSabotage,
  completeTask,
  dist,
  isFox,
  killTarget,
  me,
  nearFix,
  nearHole,
  nearTask,
  sees,
  skillOf,
  skillTarget,
  step,
  tasksDone,
} from '../game/sim'
import { FIXSPOTS, ROOMS as ALL_ROOMS } from '../game/map'
import { addPuff, addSlash, setRenderLite } from '../game/render'
import { COACH, stepTutorial } from '../game/tutorial'
import { pauseAudio, play, setAmbience, setMusic, setSound, setVolume, soundOn, step as stepSound, stopAll, unlockAudio, volumes } from './sfx'
import { buzz, canFullscreen, exitPlayMode, isPhone, isPortrait, isTouch, loadDevice, onDevice, saveDevice } from './device'
import type { SabKind, Skill } from '../game/types'
import type { Item } from '../game/outfits'
import type { PropSprite } from '../game/houseArt'
import { Minigame } from './Minigame'
import { Minimap } from './Minimap'
import { render, zoomFor, type Camera } from '../game/render'
import type { Sprites } from '../game/sprites'
import type { Game, Input } from '../game/types'
import { Joystick } from './Joystick'
import { DeathCard, EjectView, EndView, MeetingView, RoleReveal } from './Overlays'

interface Hud {
  phase: Game['phase']
  alive: boolean
  progress: number
  tasks: { name: string; room: string; done: boolean }[]
  killer: boolean
  killCd: number
  killReady: boolean
  canUse: boolean
  canReport: boolean
  canBell: boolean
  room: string
  toasts: Game['toasts']
  dead: boolean
  tick: number
  fox: boolean
  sabCd: number
  blackout: { left: number; fix: number } | null
  atBreaker: boolean
  atFix: string | null
  crisis: {
    kind: 'pipe' | 'fire'
    left: number
    spots: { name: string; done: boolean }[]
    prog: number
  } | null
  sabReady: boolean
  lover: string | null
  stunned: boolean
  skill: {
    kind: Skill
    cd: number
    target: string | null
    ammo?: number
  } | null
  guarded: boolean
  hole: boolean
  ventCd: number
  clues: string[]
  disguisedAs: string | null
}

function snapshot(g: Game, tick: number): Hud {
  const p = me(g)
  return {
    phase: g.phase,
    alive: p.alive,
    progress: g.taskTotal ? tasksDone(g) / g.taskTotal : 0,
    tasks: p.tasks.map((t) => {
      const s = ALL_SPOTS[t.spotId]
      return {
        name: s.name,
        room: ROOMS.find((r) => r.id === s.room)?.name ?? '',
        done: t.done,
      }
    }),
    killer: canKill(p) && p.alive,
    killCd: Math.ceil(p.killCd),
    killReady: canKill(p) && p.alive && p.killCd <= 0 && !!killTarget(g, p),
    canUse: (!!nearTask(p) && !(p.role === 'meo-muop' && !p.alive)) || !!nearFix(g, p),
    canReport: p.alive && !!bodyNear(g, p),
    canBell: canBell(g, p),
    room: roomName(p.x, p.y),
    toasts: g.toasts.slice(),
    dead: !p.alive,
    tick,
    fox: isFox(p) && p.alive,
    sabCd: Math.ceil(g.sabCd),
    blackout: g.blackout
      ? {
          left: Math.ceil(BLACKOUT_MAX - (g.t - g.blackout.t0)),
          fix: g.blackout.fix / FIX_TIME,
        }
      : null,
    atBreaker: nearFix(g, p) === 'breaker',
    atFix: nearFix(g, p) ?? null,
    crisis: g.crisis
      ? {
          kind: g.crisis.kind,
          left: Math.max(0, Math.ceil(g.crisis.dur - (g.t - g.crisis.t0))),
          spots: (g.crisis.kind === 'fire' ? ['fire'] : ['pipeA', 'pipeB']).map((k) => ({
            name: FIXSPOTS[k].name,
            done: !!g.crisis!.doneAt[k] && g.t - g.crisis!.doneAt[k] < PIPE_KEEP,
          })),
          prog: (() => {
            const k = nearFix(g, p)
            if (!k || k === 'breaker') return 0
            return (g.crisis!.prog[k] ?? 0) / (k === 'fire' ? FIRE_HOLD : PIPE_HOLD)
          })(),
        }
      : null,
    sabReady: canSabotage(g, p),
    lover: p.lover !== undefined ? `${g.players[p.lover].name}${g.players[p.lover].alive ? '' : ' (đã gục)'}` : null,
    stunned: p.stunUntil > g.t,
    skill:
      skillOf(p) && p.alive
        ? {
            kind: skillOf(p)!,
            cd: Math.ceil(p.skillCd),
            target: skillTarget(g, p)?.label ?? null,
            ammo: p.ammo,
          }
        : null,
    guarded: p.alive && p.guardUntil > g.t,
    hole: !!nearHole(p),
    ventCd: Math.ceil(p.ventCd),
    clues: p.clues.map((c) => `Xác ${g.players[c.body].name}: ${g.players[c.a].name} hoặc ${g.players[c.b].name}`),
    disguisedAs: p.disguise ? g.players[p.disguise.as].name : null,
  }
}

export function Play({
  game,
  spr,
  world,
  props,
  onAgain,
  onHome,
  onFinish,
}: {
  game: Game
  spr: Sprites
  world: HTMLCanvasElement
  props: PropSprite[]
  onAgain: () => void
  onHome: () => void
  /** hết ván: cộng thành tích, trả về những món đồ vừa mở khoá */
  onFinish?: (g: Game) => Item[]
}) {
  const [newItems, setNewItems] = useState<Item[]>([])
  const finished = useRef(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const input = useRef<Input>({
    mx: 0,
    my: 0,
    use: false,
    kill: false,
    report: false,
    bell: false,
    sabotage: false,
    skill: false,
    vent: false,
  })
  const [sound, setSoundState] = useState(soundOn)
  const [volOpen, setVolOpen] = useState(false)
  const [vol, setVol] = useState(volumes)
  const [mg, setMg] = useState<string | null>(null)
  const mgRef = useRef<string | null>(null)
  const [showMap, setShowMap] = useState(false)
  const mapRef = useRef(false)
  mapRef.current = showMap
  const [sabMenu, setSabMenu] = useState<null | 'main' | 'rooms'>(null)
  const doSab = (kind: SabKind, room?: string) => {
    input.current.sabotage = { kind, room }
    setSabMenu(null)
  }
  const openMg = useCallback((id: string | null) => {
    mgRef.current = id
    setMg(id)
    input.current.use = false
    input.current.mx = input.current.my = 0
  }, [])
  /** bấm Làm: việc thật của Chó thì mở trò chơi nhỏ, còn lại giữ nút */
  const pressUse = useCallback(() => {
    const p = me(game)
    if (nearFix(game, p)) {
      input.current.use = true
      return
    }
    const id = nearTask(p)
    if (id && ROLES[p.role].realTasks && !ALL_SPOTS[id].nest) openMg(id)
    else input.current.use = true
  }, [game, openMg])
  const keys = useRef(new Set<string>())
  const [intro, setIntro] = useState(true)
  const introRef = useRef(true)
  const tickRef = useRef(0)
  const [hud, setHud] = useState<Hud>(() => snapshot(game, 0))
  const refresh = useCallback(() => setHud(snapshot(game, ++tickRef.current)), [game])

  const startPlay = useCallback(() => {
    introRef.current = false
    setIntro(false)
  }, [])

  /* ---- tạm dừng (app chạy nền / bấm nút) + nhắc xoay ngang ---- */
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  const setPause = useCallback((v: boolean) => {
    pausedRef.current = v
    setPaused(v)
    pauseAudio(v)
    if (v) {
      keys.current.clear()
      input.current.mx = input.current.my = 0
      input.current.use = false
    }
  }, [])
  const [needRotate, setNeedRotate] = useState(false)
  const rotateRef = useRef(false)
  rotateRef.current = needRotate
  const [full, setFull] = useState(() => !!document.fullscreenElement)
  const [perfNote, setPerfNote] = useState<string | null>(null)
  const fpsRef = useRef<HTMLDivElement>(null)
  const [showFps, setShowFps] = useState(() => loadDevice().fps)

  useEffect(() => {
    const vis = () => {
      if (document.hidden) {
        // chỉ dừng khi đang trong ván; ở màn tổng kết thì thôi
        if (game.phase !== 'end') setPause(true)
        else pauseAudio(true)
      } else if (!pausedRef.current) pauseAudio(false)
    }
    const orient = () => setNeedRotate(isPhone && loadDevice().orient === 'land' && isPortrait())
    const fs = () => setFull(!!document.fullscreenElement)
    orient()
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('resize', orient)
    document.addEventListener('fullscreenchange', fs)
    const off = onDevice((d) => {
      setShowFps(d.fps)
      orient()
    })
    return () => {
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('resize', orient)
      document.removeEventListener('fullscreenchange', fs)
      off()
      // rời ván: trả lại màn hình xoay tự do
      exitPlayMode()
    }
  }, [game, setPause])
  useEffect(() => {
    if (!perfNote) return
    const t = setTimeout(() => setPerfNote(null), 4500)
    return () => clearTimeout(t)
  }, [perfNote])

  // chỉ khi dev: cho công cụ thử tự động chạm vào ván
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __xcc: Game }).__xcc = game
  }, [game])

  // phím
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      const k = e.key.toLowerCase()
      if (k === 'escape' && mgRef.current) openMg(null)
      if (mgRef.current) return
      keys.current.add(k)
      if (k === 'p' && game.phase !== 'end' && !introRef.current) {
        setPause(!pausedRef.current)
        return
      }
      if (pausedRef.current) return
      if (game.phase !== 'play' || introRef.current) return
      const p = me(game)
      if ((k === 'e' || k === ' ') && !e.repeat) {
        e.preventDefault()
        if (p.alive && bodyNear(game, p)) input.current.report = true
        else if (canBell(game, p)) input.current.bell = true
        else if (nearHole(p) && !nearTask(p)) input.current.vent = true
        else pressUse()
      }
      if (k === 'q') input.current.kill = true
      if (k === 'r' && isFox(p) && p.alive) setSabMenu((v) => (v ? null : 'main'))
      if (k === 'f') input.current.skill = true
      if (k === 'v') input.current.vent = true
      if (k === 'm' || k === 'tab') {
        e.preventDefault()
        setShowMap((v) => !v)
      }
    }
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      keys.current.delete(k)
      if (k === 'e' || k === ' ') input.current.use = false
    }
    const blur = () => {
      keys.current.clear()
      input.current.use = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [game, openMg, pressUse, setPause])

  // vòng lặp
  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let vw = 0
    let vh = 0
    let dpr = 1
    /* độ nét: "Tiết kiệm pin" vẽ 1x + 30 khung/giây; "Tự động" thấy giật thì hạ dần */
    let prefs = loadDevice()
    let dprCap = prefs.quality === 'saver' ? 1 : 2
    setRenderLite(prefs.quality === 'saver')
    const offDev = onDevice((d) => {
      const changed = d.quality !== prefs.quality
      prefs = d
      if (!changed) return
      dprCap = d.quality === 'saver' ? 1 : 2
      setRenderLite(d.quality === 'saver')
      resize()
    })
    const resize = () => {
      vw = window.innerWidth
      vh = window.innerHeight
      dpr = Math.min(dprCap, window.devicePixelRatio || 1)
      canvas.width = Math.round(vw * dpr)
      canvas.height = Math.round(vh * dpr)
    }
    resize()
    window.addEventListener('resize', resize)
    const p0 = me(game)
    const cam: Camera = { x: p0.x, y: p0.y, s: zoomFor(vw, vh) }
    let last = performance.now()
    let hudT = 0
    let lastPhase = game.phase
    let raf = 0
    let shake = 0
    let stepPh = 0
    let musicT = 0
    let deathSeen = game.myDeath?.t ?? -1
    // đo khung hình mỗi 2 giây
    let fpsT0 = performance.now()
    let fpsN = 0
    let slow = 0
    const measure = (now: number) => {
      fpsN++
      const span = now - fpsT0
      if (span < 2000) return
      const fps = (fpsN * 1000) / span
      fpsN = 0
      fpsT0 = now
      if (fpsRef.current) fpsRef.current.textContent = `${Math.round(fps)} khung/giây · nét ${dpr.toFixed(1)}x${prefs.quality === 'saver' ? ' · tiết kiệm' : ''}`
      if (prefs.quality !== 'auto' || game.phase !== 'play' || introRef.current || pausedRef.current || mgRef.current) {
        slow = 0
        return
      }
      slow = fps < 42 ? slow + 1 : 0
      if (slow < 2) return
      slow = 0
      if (dpr > 1.01) {
        dprCap = Math.max(1, dpr - 0.5)
        resize()
        setPerfNote('Máy hơi đuối, đã giảm độ nét cho mượt hơn')
      } else if (!lite) {
        lite = true
        setRenderLite(true)
        setPerfNote('Đã bật chế độ nhẹ cho máy đỡ nóng')
      }
    }
    let lite = prefs.quality === 'saver'
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      // tiết kiệm pin: 30 khung/giây
      if (prefs.quality === 'saver' && now - last < 30) return
      // đang tạm dừng hoặc chờ xoay máy: đứng hình, không tính, không vẽ
      if (pausedRef.current || (rotateRef.current && !introRef.current && game.phase === 'play')) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      measure(now)
      const k = keys.current
      const kx = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0)
      const ky = (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0)
      const inp = input.current
      if (mgRef.current) {
        inp.mx = inp.my = 0
        k.clear()
      }
      const joy = { x: inp.mx, y: inp.my }
      if (kx || ky) {
        inp.mx = kx
        inp.my = ky
      }
      if (!introRef.current) {
        stepTutorial(game, dt, mapRef.current)
        step(game, dt, inp)
      }
      // âm thanh + hiệu ứng từ các sự kiện trong ván
      if (game.fx.length) {
        const viewer = me(game)
        for (const f of game.fx) {
          if (f.x !== undefined && f.y !== undefined) {
            const at = { x: f.x, y: f.y }
            // tiếng súng vang cả nhà
            const close = f.k === 'shot' || !viewer.alive || sees(game, viewer, at) || dist(viewer, at) < (f.k === 'kill' ? 520 : 300)
            if (!close) continue
            if (f.k === 'vent' || f.k === 'hide') addPuff(f.x, f.y, game.t, '#8a6a44')
            if (f.k === 'disguise' || f.k === 'invis') addPuff(f.x, f.y, game.t, '#b9a8ff')
            if (f.k === 'trap') addPuff(f.x, f.y, game.t, '#ffd25e')
            if (f.k === 'block' || f.k === 'guard') addPuff(f.x, f.y, game.t, '#7fd0ff')
            if (f.k === 'shot') {
              addPuff(f.x, f.y, game.t, '#d6d0c4')
              shake = Math.max(shake, 0.35)
            }
            if (f.k === 'kill') {
              addSlash(f.x, f.y, game.t)
              shake = Math.max(shake, dist(viewer, at) < 400 ? 0.45 : 0.2)
            }
          }
          if (f.k === 'report' || f.k === 'bell') buzz([120, 80, 120])
          if (f.k === 'alarm') buzz([200, 100, 200])
          play(f.k)
        }
        game.fx.length = 0
      }
      if (kx || ky) {
        inp.mx = joy.x
        inp.my = joy.y
      }
      const p = me(game)
      cam.s = zoomFor(vw, vh)
      const follow = Math.min(1, dt * 7)
      if (Math.hypot(p.x - cam.x, p.y - 30 - cam.y) > 700) {
        // chui hang: nhảy camera theo luôn
        cam.x = p.x
        cam.y = p.y - 30
      }
      cam.x += (p.x - cam.x) * follow
      cam.y += (p.y - 30 - cam.y) * follow
      // rung màn hình khi có người bị cắn gần đó
      let sx = 0
      let sy = 0
      if (shake > 0) {
        shake = Math.max(0, shake - dt)
        const a = shake * 30
        sx = (Math.random() - 0.5) * a
        sy = (Math.random() - 0.5) * a
      }
      cam.x += sx
      cam.y += sy
      render(ctx, game, cam, world, props, spr, vw, vh, dpr)
      cam.x -= sx
      cam.y -= sy
      if (game.myDeath && game.myDeath.t !== deathSeen) {
        deathSeen = game.myDeath.t
        buzz([300, 100, 300])
        shake = 0.6
      }
      // bước chân + tiếng nền phòng + nhạc theo pha
      if (game.phase === 'play') {
        const r = roomAt(p.x, p.y)
        if (p.alive && p.moving && r) {
          const ph = Math.floor((p.walkT * 11) / Math.PI)
          if (ph !== stepPh) {
            stepPh = ph
            stepSound(r.floor)
          }
        }
        setAmbience(r?.amb ?? '')
      } else setAmbience('')
      musicT += dt
      if (musicT > 0.5) {
        musicT = 0
        setMusic(game.phase === 'play' ? 'play' : game.phase === 'meeting' ? 'meet' : null)
      }
      hudT += dt
      if (hudT > 0.1 || game.phase !== lastPhase) {
        hudT = 0
        if (game.phase !== lastPhase && game.phase === 'meeting') buzz(150)
        lastPhase = game.phase
        setHud(snapshot(game, ++tickRef.current))
      }
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      offDev()
      setRenderLite(false)
      stopAll()
    }
  }, [game, spr, world, props])

  useEffect(() => {
    if (hud.phase !== 'end' || finished.current || !onFinish) return
    finished.current = true
    setNewItems(onFinish(game))
  }, [hud.phase, game, onFinish])

  // trò chơi nhỏ tự đóng khi họp, chết (vẫn làm tiếp được nếu là hồn ma Chó) hoặc đổi pha
  useEffect(() => {
    if (mg && hud.phase !== 'play') openMg(null)
  }, [hud.phase, mg, openMg])

  const p = me(game)
  const role = ROLES[p.role]
  const allies = game.players.filter((q) => isFox(p) && isFox(q) && q.id !== p.id)
  const showDeath = game.myDeath && game.t - game.myDeath.t < 4 && game.phase === 'play'
  const listTitle = p.role === 'ga-mai' ? 'Ổ rơm cần ấp' : role.realTasks ? 'Việc của bạn' : 'Việc giả (để trà trộn)'

  // nút chính đổi theo hoàn cảnh
  const primary = hud.canReport
    ? {
        label: 'Báo',
        icon: <Megaphone size={30} />,
        cls: 'act--report',
        press: () => (input.current.report = true),
      }
    : hud.canBell
      ? {
          label: MAP.bellButton,
          icon: <Bell size={30} />,
          cls: 'act--bell',
          press: () => (input.current.bell = true),
        }
      : null

  const SKILL_UI: Record<Skill, { label: string; icon: JSX.Element }> = {
    arrest: { label: 'Bắt', icon: <Siren size={26} /> },
    sniff: { label: 'Đánh hơi', icon: <Dog size={26} /> },
    disguise: { label: 'Hoá trang', icon: <VenetianMask size={26} /> },
    lockdoor: { label: 'Khoá cửa', icon: <DoorClosed size={26} /> },
    invis: { label: 'Tàng hình', icon: <EyeOff size={26} /> },
    trap: { label: 'Gài bẫy', icon: <Target size={26} /> },
    hidebody: { label: 'Giấu xác', icon: <Shovel size={26} /> },
    shoot: { label: 'Bắn', icon: <Crosshair size={26} /> },
    bug: { label: 'Nghe lén', icon: <Ear size={26} /> },
    guard: { label: 'Che chắn', icon: <Shield size={26} /> },
  }

  return (
    <div className="play" onPointerDownCapture={unlockAudio} onKeyDownCapture={unlockAudio}>
      <canvas ref={canvasRef} className="play__canvas" />

      {hud.phase === 'play' && !intro && (
        <>
          <div className="hud-tl">
            <div className="taskbar">
              <span>Việc nhà</span>
              <div className="taskbar__track">
                <i style={{ width: `${hud.progress * 100}%` }} />
              </div>
            </div>
            <div className="tasklist">
              <b>{listTitle}</b>
              <ul>
                {hud.tasks.map((t, i) => (
                  <li key={i} className={t.done ? 'is-done' : ''}>
                    {t.name}
                    <small>{t.room}</small>
                  </li>
                ))}
              </ul>
            </div>
            {hud.clues.length > 0 && (
              <div className="tasklist tasklist--clues">
                <b>Sổ đánh hơi</b>
                <ul>
                  {hud.clues.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="hud-tr">
            <div className="hud-tr__row">
              <div className={`rolechip rolechip--${role.team}`}>
                <span>{hud.dead ? 'Hồn ma' : 'Vai'}</span>
                <b>{role.name}</b>
              </div>
              <div className="hud-icons">
                <div className="vol-wrap">
                  <button
                    className="icon-btn"
                    aria-label="Âm thanh"
                    onClick={() => {
                      unlockAudio()
                      setVolOpen((v) => !v)
                    }}
                  >
                    {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  </button>
                  {volOpen && (
                    <div className="vol-pop">
                      <label className="vol-row">
                        <span>Bật tiếng</span>
                        <input
                          type="checkbox"
                          checked={sound}
                          onChange={() => {
                            setSound(!sound)
                            setSoundState(!sound)
                          }}
                        />
                      </label>
                      <label className="vol-row">
                        <Music size={15} />
                        <span>Nhạc</span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={vol.music}
                          onChange={(e) => {
                            setVolume({ music: +e.target.value })
                            setVol(volumes())
                          }}
                        />
                      </label>
                      <label className="vol-row">
                        <Volume2 size={15} />
                        <span>Hiệu ứng</span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={vol.sfx}
                          onChange={(e) => {
                            setVolume({ sfx: +e.target.value })
                            setVol(volumes())
                            play('click')
                          }}
                        />
                      </label>
                    </div>
                  )}
                </div>
                {isTouch && canFullscreen && (
                  <button
                    className="icon-btn"
                    aria-label={full ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
                    onClick={() => (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}
                  >
                    {full ? <Minimize size={18} /> : <Maximize size={18} />}
                  </button>
                )}
                <button className="icon-btn" aria-label="Tạm dừng" onClick={() => setPause(true)}>
                  <Pause size={18} />
                </button>
              </div>
            </div>
            {allies.length > 0 && (
              <div className="allies">
                <Users size={14} /> {allies.map((a) => a.name).join(', ')}
              </div>
            )}
            <button className="map-btn" aria-label="Bản đồ" onClick={() => setShowMap(true)}>
              <MapIcon size={22} />
            </button>
          </div>

          <div className="hud-room">
            <MapPin size={14} /> {hud.room}
          </div>
          {hud.disguisedAs && (
            <div className="disguise-chip">
              <VenetianMask size={14} /> Đang đội lốt <b>{hud.disguisedAs}</b>
            </div>
          )}

          {hud.blackout && (
            <div className="blackout-banner">
              <Power size={16} />
              <span>
                Cúp điện! {hud.atBreaker ? 'Giữ Làm để bật cầu dao' : `Ra ${roomById(FIXSPOTS.breaker.room).name} bật cầu dao`} · {hud.blackout.left}s
              </span>
              {hud.blackout.fix > 0 && (
                <i>
                  <b style={{ width: `${hud.blackout.fix * 100}%` }} />
                </i>
              )}
            </div>
          )}

          {hud.crisis && (
            <div className={`blackout-banner crisis-banner crisis--${hud.crisis.kind}`}>
              {hud.crisis.kind === 'fire' ? <Flame size={16} /> : <Droplets size={16} />}
              <span>
                {hud.crisis.kind === 'fire' ? 'Bếp cháy! Giữ Làm ở bếp ga để dập' : 'Vỡ ống! Khoá 2 van cùng lúc'} · <b className="crisis-left">{hud.crisis.left}s</b>
              </span>
              {hud.crisis.kind === 'pipe' && (
                <em>
                  {hud.crisis.spots.map((s) => (
                    <small key={s.name} className={s.done ? 'is-done' : ''}>
                      {s.name}
                    </small>
                  ))}
                </em>
              )}
              {hud.crisis.prog > 0 && (
                <i>
                  <b style={{ width: `${Math.min(1, hud.crisis.prog) * 100}%` }} />
                </i>
              )}
            </div>
          )}
          {hud.lover && (
            <div className="lover-chip">
              <Heart size={14} /> Người thương: <b>{hud.lover}</b>
            </div>
          )}
          {hud.stunned && <div className="stun-chip">Dính bẫy! Đứng im…</div>}
          {hud.guarded && (
            <div className="guard-chip">
              <Shield size={14} /> Có người đang che cho bạn
            </div>
          )}

          {sabMenu && (
            <div className="sab-menu">
              {sabMenu === 'main' ? (
                <>
                  <b>Phá gì đây?</b>
                  <button onClick={() => doSab('blackout')}>
                    <Zap size={18} /> {SAB_NAMES.blackout}
                  </button>
                  <button onClick={() => setSabMenu('rooms')}>
                    <DoorClosed size={18} /> {SAB_NAMES.doors}…
                  </button>
                  <button onClick={() => doSab('pipe')}>
                    <Droplets size={18} /> {SAB_NAMES.pipe}
                  </button>
                  <button onClick={() => doSab('fire')}>
                    <Flame size={18} /> {SAB_NAMES.fire}
                  </button>
                </>
              ) : (
                <>
                  <b>Khoá cửa phòng nào?</b>
                  <div className="sab-rooms">
                    {ALL_ROOMS.filter((r) => r.id !== 'hl').map((r) => (
                      <button key={r.id} onClick={() => doSab('doors', r.id)}>
                        {r.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button className="sab-menu__close" onClick={() => setSabMenu(null)}>
                Thôi
              </button>
            </div>
          )}

          <div className="toasts">
            {hud.toasts.map((t) => (
              <div key={t.id} className={`toast toast--${t.tone ?? 'info'}`}>
                {t.text}
              </div>
            ))}
          </div>

          {isTouch ? (
            !mg && <Joystick input={input} />
          ) : (
            <div className="keys-hint">
              WASD đi · E làm / báo / gọi họp · M bản đồ
              {hud.killer ? ' · Q cắn' : ''}
              {hud.fox ? ' · R phá' : ''}
              {hud.skill ? ` · F ${SKILL_UI[hud.skill.kind].label.toLowerCase()}` : ''}
              {ROLES[p.role].vents && p.alive ? ' · V chui hang' : ''}
            </div>
          )}

          <div className="actions">
            {hud.hole && (
              <button
                className={`act act--vent ${hud.ventCd <= 0 ? 'is-ready' : ''}`}
                disabled={hud.ventCd > 0}
                onPointerDown={(e) => {
                  e.preventDefault()
                  input.current.vent = true
                }}
              >
                <ArrowDownToDot size={24} />
                <span>Chui hang</span>
              </button>
            )}
            {hud.skill && (
              <button
                className={`act act--skill act--${hud.skill.kind} ${hud.skill.target ? 'is-ready' : ''}`}
                disabled={!hud.skill.target}
                onPointerDown={(e) => {
                  e.preventDefault()
                  input.current.skill = true
                }}
              >
                {SKILL_UI[hud.skill.kind].icon}
                <span>
                  {hud.skill.kind === 'shoot'
                    ? (hud.skill.ammo ?? 0) > 0
                      ? `Bắn · ${hud.skill.ammo}`
                      : 'Hết đạn'
                    : hud.skill.cd > 0 && hud.skill.kind !== 'sniff'
                      ? `${hud.skill.cd}s`
                      : SKILL_UI[hud.skill.kind].label}
                </span>
                {hud.skill.target && ['shoot', 'guard', 'arrest', 'bug'].includes(hud.skill.kind) && <em className="act__target">{hud.skill.target}</em>}
              </button>
            )}
            {hud.fox && (
              <button
                className={`act act--sab ${hud.sabReady ? 'is-ready' : ''}`}
                disabled={!hud.sabReady}
                onPointerDown={(e) => {
                  e.preventDefault()
                  setSabMenu((v) => (v ? null : 'main'))
                }}
              >
                <Bomb size={24} />
                <span>{hud.sabCd > 0 ? `${hud.sabCd}s` : 'Phá'}</span>
              </button>
            )}
            {hud.killer && (
              <button
                className={`act act--kill ${hud.killReady ? 'is-ready' : ''}`}
                disabled={!hud.killReady}
                onPointerDown={(e) => {
                  e.preventDefault()
                  input.current.kill = true
                }}
              >
                <Skull size={28} />
                <span>{hud.killCd > 0 ? `${hud.killCd}s` : 'Cắn'}</span>
              </button>
            )}
            {primary ? (
              <button
                className={`act act--big ${primary.cls}`}
                onPointerDown={(e) => {
                  e.preventDefault()
                  primary.press()
                }}
              >
                {primary.icon}
                <span>{primary.label}</span>
              </button>
            ) : (
              <button
                className={`act act--big act--use ${hud.canUse ? 'is-ready' : ''}`}
                disabled={!hud.canUse}
                onPointerDown={(e) => {
                  e.preventDefault()
                  pressUse()
                }}
                onPointerUp={() => (input.current.use = false)}
                onPointerLeave={() => (input.current.use = false)}
                onPointerCancel={() => (input.current.use = false)}
              >
                <Hand size={30} />
                <span>Làm</span>
              </button>
            )}
          </div>

          {showDeath && <DeathCard g={game} spr={spr} />}
          {mg && (
            <Minigame
              key={mg}
              spot={ALL_SPOTS[mg]}
              onClose={() => openMg(null)}
              onDone={() => {
                completeTask(game, me(game), mg)
                openMg(null)
                refresh()
              }}
            />
          )}
          {showMap && <Minimap g={game} world={world} onClose={() => setShowMap(false)} />}
        </>
      )}

      {game.tutorial && !intro && (hud.phase === 'play' || hud.phase === 'meeting') && (
        <div className={`coach coach--${game.tutorial.step} ${hud.phase !== 'play' ? 'coach--top' : ''}`} key={game.tutorial.step}>
          <span className="coach__step">
            Bài {['move', 'map', 'task', 'body', 'vote', 'done'].indexOf(game.tutorial.step) + 1}
            /6
          </span>
          <b>{COACH[game.tutorial.step].title}</b>
          <p>{COACH[game.tutorial.step].text}</p>
        </div>
      )}
      {intro && <RoleReveal g={game} spr={spr} onGo={startPlay} />}
      {showFps && hud.phase === 'play' && <div className="fps" ref={fpsRef} />}
      {perfNote && <div className="perf-note">{perfNote}</div>}
      {paused && hud.phase !== 'end' && (
        <div className="pause">
          <div className="pause__card">
            <b className="pause__title">Tạm dừng</b>
            <p>Bot cũng đứng im chờ bạn. Nghe điện thoại hay chuyển app thì game tự dừng ở đây.</p>
            <button className="btn btn--primary btn--lg" onClick={() => setPause(false)}>
              <PlayIcon size={20} /> Chơi tiếp
            </button>
            <button
              className="btn btn--ghost"
              onClick={() => {
                if (confirm('Rời ván này và về sảnh?')) onHome()
              }}
            >
              <LogOut size={18} /> Rời ván về sảnh
            </button>
          </div>
        </div>
      )}
      {needRotate && !intro && !paused && hud.phase === 'play' && (
        <div className="rotate">
          <Smartphone size={54} className="rotate__phone" />
          <b>Xoay ngang máy để chơi</b>
          <p>Màn hình ngang thấy được nhiều phòng hơn. Game đang chờ bạn.</p>
          <button
            className="btn btn--ghost"
            onClick={() => {
              saveDevice({ ...loadDevice(), orient: 'free' })
              setNeedRotate(false)
            }}
          >
            Chơi dọc luôn
          </button>
        </div>
      )}
      {hud.phase === 'meeting' && game.meeting && <MeetingView g={game} spr={spr} onChange={refresh} />}
      {hud.phase === 'eject' && game.eject && <EjectView g={game} spr={spr} />}
      {hud.phase === 'end' && game.win && <EndView g={game} spr={spr} onAgain={onAgain} onHome={onHome} newItems={newItems} />}
    </div>
  )
}
