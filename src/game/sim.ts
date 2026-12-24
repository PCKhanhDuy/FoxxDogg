import { COATS } from '../art/ChoCo'
import { DOG_SPECIALS, FOX_SPECIALS, ROLES, NEUTRAL_POOL, clampSettings } from './roles'
import { ALL_SPOTS, BELL, BREAKER, DOORS, MAP, MAPS, useMap, FIXSPOTS, HOLES, NESTS, TASKS, WORLD_H, WORLD_W, collide, lockedDoors, nextHole, roomAt, roomById, roomName, spawnPoint, type Door } from './map'
import { refreshArea } from './nav'
import { lineOfSight } from './vision'
import { botUpdate, newBrain, resetBrain } from './bots'
import { planChat, reactToChat, botVote } from './talk'
import type { Body, FxKind, Game, Input, LogEntry, Meeting, Outfit, Player, RoleId, SabKind, Settings, Win } from './types'
import { randomOutfit } from './outfits'

export const SPEED = 180
export const GHOST_SPEED = 210
export const KILL_RANGE = 85
export const REPORT_RANGE = 120
export const USE_RANGE = 72
export const BELL_RANGE = 115
export const VISION = 380
export const KILLER_VISION = 440
export const BLACKOUT_VISION = 135
export const BREAKER_RANGE = 85
export const FIX_TIME = 3
export const SAB_CD = 45
export const BLACKOUT_MAX = 50
export const EJECT_TIME = 4.6
export const ARREST_CD = 30
export const DISGUISE_CD = 35
export const DISGUISE_TIME = 25
export const DISGUISE_RANGE = 260
export const HOLE_RANGE = 60
export const VENT_CD = 2.5
export const LOCK_SAB = 10
export const LOCK_DOG = 8
export const LOCKDOOR_CD = 30
export const LOCKDOOR_RANGE = 170
export const INVIS_TIME = 8
export const INVIS_CD = 35
export const TRAP_CD = 20
export const TRAP_STUN = 3
export const TRAP_R = 32
export const HIDE_CD = 30
export const HIDE_HOLE_RANGE = 450
/** Chó Thợ Săn: tầm bắn, số đạn */
export const SHOOT_RANGE = 380
export const AMMO = 1
/** Chó Bảo Vệ */
export const GUARD_RANGE = 110
export const GUARD_TIME = 30
export const GUARD_CD = 25
/** Chó Nghe Lén: hồi gắn máy */
export const BUG_CD = 25
export const PIPE_DUR = 45
export const FIRE_DUR = 40
export const PIPE_HOLD = 2
export const PIPE_KEEP = 8
export const FIRE_HOLD = 4
export const FIX_RANGE = 85

export const rand = (a: number, b: number) => a + Math.random() * (b - a)
export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)

export function visionOf(p: Player, g?: Game) {
  if (!p.alive) return 99999
  if (ROLES[p.role].canKill) return KILLER_VISION
  return g?.blackout ? BLACKOUT_VISION : VISION
}
/** Người xem có thấy người/điểm kia không: trong tầm và không bị tường chắn */
export function sees(g: Game, viewer: Player, q: { x: number; y: number }) {
  if (!viewer.alive) return true
  return dist(viewer, q) < visionOf(viewer, g) && lineOfSight(viewer, q)
}
export const isFox = (p: Player) => ROLES[p.role].team === 'cao'
/** người khác đang nhìn thấy ai (Cáo Hoá Trang thì là cái lốt) */
export const looksLike = (g: Game, p: Player) => (p.disguise && p.disguise.until > g.t ? p.disguise.as : p.id)
export const shownName = (g: Game, p: Player) => g.players[looksLike(g, p)].name
export const isHidden = (g: Game, p: Player) => p.invisUntil > g.t
/** người xem có thấy người kia không (tầm nhìn + tường + tàng hình) */
export function seesPlayer(g: Game, w: Player, q: Player) {
  if (isHidden(g, q) && !(isFox(w) && isFox(q))) return false
  return sees(g, w, q)
}
export function logEv(g: Game, kind: LogEntry['kind'], text: string, votes?: LogEntry['votes']) {
  g.log.push({ t: g.t, kind, text, votes })
}
export const canKill = (p: Player) => ROLES[p.role].canKill
/** Kẻ cắn này được phép cắn người kia không */
export const validVictim = (killer: Player, v: Player) =>
  v.alive && v.id !== killer.id && (killer.role === 'chon' || !isFox(v))

const BOT_NAMES = ['Tèo', 'Mực', 'Bin', 'Su', 'Mõ', 'Ken', 'Bơ', 'Mít', 'Cốm', 'Tũn', 'Na', 'Lu', 'Bắp', 'Xoài', 'Đậu', 'Sữa', 'Ổi', 'Kem']
const ALT_COLLARS = ['#2bb3a3', '#f2b632', '#e4483a', '#9b6bd6', '#ff7aa2', '#3d8bd9']

export function toast(g: Game, text: string, tone: 'good' | 'bad' | 'info' = 'info') {
  g.toasts.push({ id: ++g.seq, text, t: 0, tone })
}
export function fx(g: Game, k: FxKind, at?: { x: number; y: number }) {
  g.fx.push({ k, x: at?.x, y: at?.y })
  if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40)
}

/* ===================== Tạo ván ===================== */

export function createGame(raw: Settings, me: { name: string; coatIdx: number; outfit?: Outfit }): Game {
  const settings = clampSettings(raw)
  const n = settings.players
  useMap(settings.map === 'random' || !MAPS.some((m) => m.id === settings.map) ? pick(MAPS).id : settings.map)

  // vai
  let roles: RoleId[] = []
  for (let i = 0; i < settings.foxes; i++) roles.push('cao')
  roles.push(...shuffle(NEUTRAL_POOL).slice(0, settings.neutrals))
  while (roles.length < n) roles.push('cho')
  roles = shuffle(roles)
  // vai đặc biệt
  if (settings.specialRoles) {
    const dogIdx = shuffle(roles.map((r, i) => (r === 'cho' ? i : -1)).filter((i) => i >= 0))
    const dogPool = shuffle(DOG_SPECIALS)
    const nDog = Math.min(dogIdx.length - 1, n >= 10 ? 3 : n >= 7 ? 2 : 1)
    for (let k = 0; k < nDog; k++) roles[dogIdx[k]] = dogPool[k]
    const foxIdx = roles.map((r, i) => (r === 'cao' ? i : -1)).filter((i) => i >= 0)
    const foxPool = shuffle(FOX_SPECIALS)
    foxIdx.forEach((idx, k) => {
      if ((k === 0 && foxIdx.length >= 2) || Math.random() < 0.5) roles[idx] = foxPool[k]
    })
  }
  if (settings.myRole !== 'random') {
    const want = settings.myRole
    const idx = roles.indexOf(want)
    if (idx >= 0) {
      ;[roles[0], roles[idx]] = [roles[idx], roles[0]]
    } else {
      // vai chưa có trong ván: thế chỗ một vai cùng phe, rồi tới vai lẻ, rồi tới Chó
      const team = ROLES[want].team
      let swap = roles.findIndex((r) => ROLES[r].team === team && (team !== 'cho' || r === 'cho'))
      if (swap < 0) swap = roles.findIndex((r) => ROLES[r].team === 'le')
      if (swap < 0) swap = roles.indexOf('cho')
      roles[swap] = roles[0]
      roles[0] = want
    }
  }

  // ngoại hình: không trùng màu lông + vòng cổ
  const looks: { coatIdx: number; collar: string }[] = []
  const firstRound = shuffle(COATS.map((_, i) => i).filter((i) => i !== me.coatIdx))
  firstRound.forEach((i) => looks.push({ coatIdx: i, collar: COATS[i].collar }))
  shuffle(COATS.map((_, i) => i)).forEach((i) => {
    // lượt hai: cùng màu lông nhưng đổi vòng cổ khác màu gốc
    let collar = ALT_COLLARS[i % ALT_COLLARS.length]
    if (collar === COATS[i].collar) collar = ALT_COLLARS[(i + 1) % ALT_COLLARS.length]
    looks.push({ coatIdx: i, collar })
  })

  const names = shuffle(BOT_NAMES.filter((x) => x.toLowerCase() !== me.name.toLowerCase()))
  const players: Player[] = []
  for (let i = 0; i < n; i++) {
    const human = i === 0
    const look = human ? { coatIdx: me.coatIdx, collar: COATS[me.coatIdx].collar } : looks[i - 1]
    const role = roles[i]
    const sp = spawnPoint(i, n)
    const taskList =
      role === 'ga-mai'
        ? NESTS.map((t) => ({ spotId: t.id, done: false }))
        : shuffle(TASKS)
            .slice(0, settings.tasksPerPlayer)
            .map((t) => ({ spotId: t.id, done: false }))
    players.push({
      id: i,
      name: human ? me.name || 'Bạn' : names[i - 1],
      coat: { ...COATS[look.coatIdx], collar: look.collar },
      isBot: !human,
      role,
      x: sp.x,
      y: sp.y,
      facing: sp.x < BELL.x ? 1 : -1,
      moving: false,
      walkT: Math.random() * 10,
      alive: true,
      killCd: ROLES[role].canKill ? 18 : 0,
      meetingsLeft: settings.meetingsPerPlayer,
      tasks: taskList,
      working: null,
      revealUntil: 0,
      bot: human ? undefined : newBrain(),
      skillCd: ROLES[role].skill === 'arrest' ? 20 : ROLES[role].skill === 'disguise' ? 12 : 0,
      ventCd: 0,
      clues: [],
      invisUntil: 0,
      stunUntil: 0,
      trail: [],
      ventT: -9,
      guardUntil: 0,
      ammo: role === 'cho-san' ? AMMO : undefined,
      outfit: human ? { ...(me.outfit ?? {}) } : randomOutfit(),
    })
  }
  // Heo Ỉn chọn người thương
  for (const p of players) if (p.role === 'heo') p.lover = pick(players.filter((q) => q.id !== p.id)).id
  lockedDoors.clear()
  for (const d of DOORS) refreshArea(d)
  const taskTotal = players.filter((p) => ROLES[p.role].realTasks).reduce((s, p) => s + p.tasks.length, 0)
  return { t: 0, phase: 'play', players, bodies: [], settings, meId: 0, taskTotal, toasts: [], seq: 0, sabCd: 20, fx: [], doors: {}, traps: [], log: [], mapId: MAP.id, bugs: [], mine: { reports: 0, goodVotes: 0 } }
}

export const me = (g: Game) => g.players[g.meId]

export function tasksDone(g: Game) {
  return g.players.filter((p) => ROLES[p.role].realTasks).reduce((s, p) => s + p.tasks.filter((t) => t.done).length, 0)
}

/* ===================== Vòng lặp ===================== */

export function step(g: Game, dt: number, input: Input) {
  g.t += dt
  for (const t of g.toasts) t.t += dt
  g.toasts = g.toasts.filter((t) => t.t < 3.4)

  if (g.phase === 'play') {
    if (g.sabCd > 0) g.sabCd = Math.max(0, g.sabCd - dt)
    if (g.blackout && g.t - g.blackout.t0 > BLACKOUT_MAX) endBlackout(g, 'Điện tự có lại rồi')
    stepDoors(g)
    stepCrisis(g)
    if (g.phase !== 'play') return
    for (const p of g.players) {
      if (p.alive) {
        const r = roomAt(p.x, p.y)?.id
        if (r && p.trail[p.trail.length - 1] !== r) {
          p.trail.push(r)
          if (p.trail.length > 12) p.trail.shift()
          // máy nghe lén ghi lại ai vừa vào phòng (tàng hình thì không nghe ra)
          if (!isHidden(g, p)) {
            for (const bug of g.bugs) {
              if (bug.room !== r || bug.owner === p.id) continue
              const nm = shownName(g, p)
              if (!bug.heard.includes(nm)) bug.heard.push(nm)
            }
          }
        }
        // giẫm bẫy
        if (!isFox(p) && g.traps.length && p.stunUntil <= g.t) {
          const tr = g.traps.find((t) => dist(t, p) < TRAP_R)
          if (tr) {
            g.traps = g.traps.filter((t) => t !== tr)
            p.stunUntil = g.t + TRAP_STUN
            p.working = null
            fx(g, 'trap', p)
            if (p.id === g.meId) toast(g, 'Dính bẫy Cáo! Đứng im 3 giây', 'bad')
          }
        }
      }
      if (p.disguise && p.disguise.until <= g.t) endDisguise(g, p)
      if (p.ventCd > 0) p.ventCd = Math.max(0, p.ventCd - dt)
      if (p.skillCd > 0 && p.alive && !p.disguise) p.skillCd = Math.max(0, p.skillCd - dt)
    }
    for (const p of g.players) {
      if (p.isBot) {
        const mv = botUpdate(g, p, dt)
        move(g, p, mv.x, mv.y, dt, 0.93)
      } else {
        move(g, p, input.mx, input.my, dt, 1)
        humanWork(g, p, input, dt)
        if (input.kill) tryKill(g, p)
        if (input.report) tryReport(g, p)
        if (input.bell) tryBell(g, p)
        if (input.sabotage) trySabotage(g, p, input.sabotage)
        if (input.skill) trySkill(g, p)
        if (input.vent) tryVent(g, p)
      }
      if (p.killCd > 0 && p.alive) p.killCd = Math.max(0, p.killCd - dt)
      if (g.phase !== 'play') break
    }
    if (g.phase === 'play') {
      const w = checkWin(g)
      if (w) endGame(g, w)
    }
  } else if (g.phase === 'meeting') {
    meetingStep(g, dt)
  } else if (g.phase === 'eject' && g.eject) {
    g.eject.t += dt
    if (g.eject.t >= EJECT_TIME) finishEject(g)
  }
  input.kill = input.report = input.bell = input.sabotage = input.skill = input.vent = false
}

function move(g: Game, p: Player, mx: number, my: number, dt: number, speedMul: number) {
  const len = Math.hypot(mx, my)
  if (len < 0.12 || p.stunUntil > g.t) {
    p.moving = false
    return
  }
  const k = Math.min(1, len) / len
  const sp = (p.alive ? SPEED : GHOST_SPEED) * speedMul
  p.x += mx * k * sp * dt
  p.y += my * k * sp * dt
  if (Math.abs(mx) > 0.15) p.facing = mx > 0 ? 1 : -1
  p.moving = true
  p.walkT += dt
  if (p.alive) collide(p)
  else {
    p.x = Math.max(30, Math.min(WORLD_W - 30, p.x))
    p.y = Math.max(40, Math.min(WORLD_H - 30, p.y))
  }
  if (p.working) p.working = null
}

/** Việc gần nhất chưa làm trong tầm với */
export function nearTask(p: Player) {
  let best: { spotId: string; d: number } | null = null
  for (const t of p.tasks) {
    if (t.done) continue
    const s = ALL_SPOTS[t.spotId]
    const d = dist(p, s)
    if (d < USE_RANGE && (!best || d < best.d)) best = { spotId: t.spotId, d }
  }
  return best?.spotId
}

/** Cộng tiến độ việc đang làm; trả true khi xong */
export function workOn(g: Game, p: Player, spotId: string, dt: number) {
  if (!p.working || p.working.spotId !== spotId) p.working = { spotId, t: 0 }
  p.working.t += dt
  const spot = ALL_SPOTS[spotId]
  // bot làm nhanh hơn chút, ngang thời gian người chơi giải trò chơi nhỏ
  const need = p.isBot && !spot.nest ? spot.dur * 0.75 : spot.dur
  if (p.working.t >= need) {
    const ref = p.tasks.find((t) => t.spotId === spotId)
    if (ref) ref.done = true
    p.working = null
    if (!p.isBot) {
      if (p.role === 'ga-mai') toast(g, `Ấp xong ${p.tasks.filter((t) => t.done).length}/3 ổ`, 'good')
      else if (ROLES[p.role].realTasks) toast(g, `Xong: ${spot.name}`, 'good')
      else toast(g, `Giả vờ xong: ${spot.name}`, 'info')
      fx(g, 'task')
    }
    return true
  }
  return false
}

function humanWork(g: Game, p: Player, input: Input, dt: number) {
  if (!input.use) {
    if (p.working) p.working = null
    return
  }
  const fk = nearFix(g, p)
  if (fk) {
    holdFix(g, fk, dt)
    return
  }
  // việc thật của Chó làm bằng trò chơi nhỏ (giao diện lo), ở đây chỉ còn việc giữ nút
  if (ROLES[p.role].realTasks) return
  if (p.role === 'meo-muop' && !p.alive) return
  const id = nearTask(p)
  if (id) workOn(g, p, id, dt)
  else p.working = null
}

/** Xong một việc qua trò chơi nhỏ */
export function completeTask(g: Game, p: Player, spotId: string) {
  const ref = p.tasks.find((t) => t.spotId === spotId)
  if (!ref || ref.done || g.phase !== 'play') return
  ref.done = true
  p.working = null
  toast(g, `Xong: ${ALL_SPOTS[spotId].name}`, 'good')
  fx(g, 'task')
}

/* ===================== Chiêu riêng ===================== */

export function skillOf(p: Player) {
  return ROLES[p.role].skill
}

/** người gần nhất trong tầm, hợp lệ cho chiêu */
function nearestOther(g: Game, p: Player, range: number, ok: (q: Player) => boolean = () => true) {
  let best: Player | null = null
  let bd = range
  for (const q of g.players) {
    if (!q.alive || q.id === p.id || !ok(q)) continue
    const d = dist(p, q)
    if (d < bd) {
      bd = d
      best = q
    }
  }
  return best
}

/** đối tượng của chiêu nếu bấm ngay bây giờ (null = chưa dùng được) */
export function skillTarget(g: Game, p: Player): { id: number; label: string } | null {
  if (g.phase !== 'play') return null
  const s = skillOf(p)
  if (s === 'arrest') {
    if (!p.alive || p.skillCd > 0) return null
    const q = nearestOther(g, p, KILL_RANGE)
    return q ? { id: q.id, label: shownName(g, q) } : null
  }
  if (s === 'disguise') {
    if (!p.alive || p.skillCd > 0 || p.disguise) return null
    const q = nearestOther(g, p, DISGUISE_RANGE, (q) => !isFox(q))
    return q ? { id: q.id, label: shownName(g, q) } : null
  }
  if (s === 'lockdoor') {
    if (!p.alive || p.skillCd > 0) return null
    const d = nearestDoor(p)
    return d ? { id: DOORS.indexOf(d), label: d.rooms.map((r) => roomById(r).name).join(' / ') } : null
  }
  if (s === 'invis') {
    if (!p.alive || p.skillCd > 0 || isHidden(g, p)) return null
    return { id: p.id, label: 'Tàng hình' }
  }
  if (s === 'trap') {
    if (!p.alive || p.skillCd > 0 || g.traps.filter((t) => t.owner === p.id).length >= 2) return null
    return { id: p.id, label: 'Gài bẫy' }
  }
  if (s === 'hidebody') {
    if (!p.alive || p.skillCd > 0) return null
    const b = g.bodies.find((b) => dist(p, b) < REPORT_RANGE && HOLES.some((h) => dist(h, b) < HIDE_HOLE_RANGE))
    return b ? { id: b.id, label: g.players[b.id].name } : null
  }
  if (s === 'shoot') {
    if (!p.alive || (p.ammo ?? 0) <= 0) return null
    const q = nearestOther(g, p, SHOOT_RANGE, (q) => seesPlayer(g, p, q) && lineOfSight(p, q))
    return q ? { id: q.id, label: shownName(g, q) } : null
  }
  if (s === 'bug') {
    if (!p.alive || p.skillCd > 0) return null
    const r = roomAt(p.x, p.y)
    return r ? { id: p.id, label: r.name } : null
  }
  if (s === 'guard') {
    if (!p.alive || p.skillCd > 0) return null
    const q = nearestOther(g, p, GUARD_RANGE, (q) => q.guardUntil <= g.t)
    return q ? { id: q.id, label: shownName(g, q) } : null
  }
  if (s === 'sniff') {
    if (!p.alive) return null
    const b = g.bodies.find((b) => dist(p, b) < REPORT_RANGE && !p.clues.some((c) => c.body === b.id))
    return b ? { id: b.id, label: g.players[b.id].name } : null
  }
  return null
}

export function trySkill(g: Game, p: Player) {
  const t = skillTarget(g, p)
  if (!t) return false
  const s = skillOf(p)
  if (s === 'arrest') return arrest(g, p, g.players[t.id])
  if (s === 'disguise') {
    p.disguise = { as: t.id, until: g.t + DISGUISE_TIME }
    fx(g, 'disguise', p)
    if (!p.isBot) toast(g, `Đang đội lốt ${g.players[t.id].name} · ${DISGUISE_TIME}s`, 'info')
    return true
  }
  if (s === 'lockdoor') {
    lockDoor(g, DOORS[t.id], LOCK_DOG)
    p.skillCd = LOCKDOOR_CD
    if (!p.isBot) toast(g, `Đã khoá cửa ${t.label} · ${LOCK_DOG}s`, 'info')
    return true
  }
  if (s === 'invis') {
    p.invisUntil = g.t + INVIS_TIME
    p.skillCd = INVIS_CD + INVIS_TIME
    fx(g, 'invis', p)
    if (!p.isBot) toast(g, `Đang tàng hình · ${INVIS_TIME}s`, 'info')
    return true
  }
  if (s === 'trap') {
    g.traps.push({ id: ++g.seq, x: p.x, y: p.y, owner: p.id })
    p.skillCd = TRAP_CD
    if (!p.isBot) toast(g, 'Đã gài bẫy dưới chân', 'info')
    return true
  }
  if (s === 'hidebody') {
    const body = g.bodies.find((b) => b.id === t.id)!
    const hole = HOLES.reduce((a, b) => (dist(a, body) < dist(b, body) ? a : b))
    g.bodies = g.bodies.filter((b) => b !== body)
    p.skillCd = HIDE_CD
    fx(g, 'hide', body)
    fx(g, 'vent', hole)
    logEv(g, 'vent', `${p.name} kéo xác ${g.players[body.id].name} xuống hang`)
    if (!p.isBot) toast(g, `Đã kéo xác ${t.label} xuống hang`, 'info')
    return true
  }
  if (s === 'shoot') return shoot(g, p, g.players[t.id])
  if (s === 'bug') {
    const room = roomAt(p.x, p.y)!.id
    g.bugs = g.bugs.filter((b) => b.owner !== p.id)
    g.bugs.push({ owner: p.id, room, heard: [], events: [] })
    p.skillCd = BUG_CD
    fx(g, 'bug', p)
    if (!p.isBot) toast(g, `Đã gắn máy nghe lén ở ${t.label}`, 'info')
    return true
  }
  if (s === 'guard') {
    const q = g.players[t.id]
    q.guardUntil = g.t + GUARD_TIME
    q.guardBy = p.id
    p.skillCd = GUARD_TIME + GUARD_CD
    fx(g, 'guard', q)
    if (!p.isBot) toast(g, `Đang che cho ${t.label} · ${GUARD_TIME}s`, 'info')
    return true
  }
  if (s === 'sniff') {
    const body = g.bodies.find((b) => b.id === t.id)!
    const real = body.killerId
    const pool = g.players.filter((q) => q.id !== real && q.id !== p.id && q.id !== body.id && (q.alive || q.id === real))
    const decoy = pool.length ? pick(pool).id : real
    const [a, b] = Math.random() < 0.5 ? [real, decoy] : [decoy, real]
    p.clues.push({ body: body.id, a, b })
    fx(g, 'sniff', p)
    if (!p.isBot) toast(g, `Mùi trên xác ${g.players[body.id].name}: ${g.players[a].name} hoặc ${g.players[b].name}`, 'info')
    else {
      for (const id of [a, b]) if (id !== p.id) p.bot!.sus[id] = (p.bot!.sus[id] ?? 0) + 30
    }
    return true
  }
  return false
}

/** tiếng động lạ trong phòng có gắn máy nghe lén */
function bugHear(g: Game, room: string | undefined, what: string, urgent = false) {
  if (!room) return
  for (const bug of g.bugs) {
    if (bug.room !== room) continue
    const owner = g.players[bug.owner]
    if (!owner.alive) continue
    const stamp = `${what} lúc ${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, '0')}`
    bug.events.push(stamp)
    if (urgent && owner.id === g.meId) toast(g, `Máy nghe lén ở ${roomById(room).name}: ${what}!`, 'bad')
  }
}

/** Chó Thợ Săn nổ súng */
function shoot(g: Game, p: Player, v: Player) {
  p.ammo = (p.ammo ?? 1) - 1
  const right = isFox(v) || v.role === 'chon'
  const room = roomName(p.x, p.y)
  v.alive = false
  v.working = null
  v.disguise = undefined
  v.fate = `Bị Thợ Săn ${p.name} bắn`
  g.bodies.push({ id: v.id, x: v.x, y: v.y, t: g.t, killerId: p.id })
  fx(g, 'shot', p)
  fx(g, 'kill', v)
  logEv(g, right ? 'arrest' : 'misarrest', `${p.name} (Thợ Săn) bắn ${v.name} (${ROLES[v.role].name})`)
  toast(g, `Đoàng! Có tiếng súng ở ${room}`, 'bad')
  if (!right) {
    toast(g, `${p.name} là Thợ Săn — bắn nhầm ${v.name}!`, 'bad')
    for (const w of g.players) if (w.bot && w.alive && w.id !== p.id) w.bot.sus[p.id] = Math.max(0, (w.bot.sus[p.id] ?? 0) - 20)
  } else if (p.id === g.meId) toast(g, `Bắn trúng ${ROLES[v.role].name}!`, 'good')
  if (v.id === g.meId) g.myDeath = { killerId: p.id, t: g.t }
  bugHear(g, roomAt(v.x, v.y)?.id, 'tiếng súng', true)
  afterDeath(g, v)
  return true
}

function nearestDoor(p: Player) {
  let best: Door | null = null
  let bd = LOCKDOOR_RANGE
  for (const d of DOORS) {
    if (lockedDoors.has(d.id)) continue
    const dd = Math.hypot(p.x - (d.x + d.w / 2), p.y - (d.y + d.h / 2))
    if (dd < bd) {
      bd = dd
      best = d
    }
  }
  return best
}

/** sau mỗi cái chết: Heo Ỉn gục theo người thương */
function afterDeath(g: Game, q: Player) {
  for (const h of g.players) {
    if (h.role === 'heo' && h.alive && h.lover === q.id) {
      h.alive = false
      h.working = null
      h.fate = `Buồn quá gục theo ${q.name}`
      logEv(g, 'grief', `${h.name} (Heo Ỉn) gục theo người thương ${q.name}`)
      if (g.phase === 'play') g.bodies.push({ id: h.id, x: h.x, y: h.y, t: g.t, killerId: h.id })
      if (h.id === g.meId) g.myDeath = { killerId: h.id, t: g.t }
    }
  }
}

function endDisguise(g: Game, p: Player) {
  if (!p.disguise) return
  p.disguise = undefined
  p.skillCd = DISGUISE_CD
  if (!p.isBot && p.alive && g.phase === 'play') toast(g, 'Hết hoá trang', 'info')
}

/** Chó Nghiệp Vụ bắt người */
function arrest(g: Game, cop: Player, q: Player) {
  const guilty = canKill(q)
  q.alive = false
  q.working = null
  q.disguise = undefined
  q.fate = guilty ? 'Bị Chó Nghiệp Vụ bắt' : 'Bị bắt nhầm'
  g.bodies.push({ id: q.id, x: q.x, y: q.y, t: g.t, killerId: cop.id })
  fx(g, 'arrest', q)
  cop.skillCd = ARREST_CD
  if (!guilty) {
    cop.alive = false
    cop.working = null
    cop.fate = 'Bắt nhầm người ngay, tự gục vì xấu hổ'
    g.bodies.push({ id: cop.id, x: cop.x + 26, y: cop.y + 6, t: g.t, killerId: cop.id })
    if (cop.id === g.meId) g.myDeath = { killerId: cop.id, t: g.t }
  }
  if (q.id === g.meId) g.myDeath = { killerId: cop.id, t: g.t }
  logEv(g, guilty ? 'arrest' : 'misarrest', guilty ? `${cop.name} bắt trúng ${q.name} (${ROLES[q.role].name})` : `${cop.name} bắt nhầm ${q.name} (${ROLES[q.role].name}), cả hai cùng gục`)
  afterDeath(g, q)
  if (!guilty) afterDeath(g, cop)
  if (!cop.isBot) toast(g, guilty ? `Bắt trúng! ${q.name} là ${ROLES[q.role].name}` : `Bắt nhầm ${q.name} rồi…`, guilty ? 'good' : 'bad')
  return true
}

/* ===================== Hang Cáo ===================== */

export function nearHole(p: Player) {
  if (!p.alive || !ROLES[p.role].vents) return undefined
  return HOLES.find((h) => dist(p, h) < HOLE_RANGE)
}

export function tryVent(g: Game, p: Player) {
  if (g.phase !== 'play' || p.ventCd > 0) return false
  const h = nearHole(p)
  if (!h) return false
  const to = nextHole(h)
  // ai thấy chui hang hay ló ra là biết ngay kẻ xấu
  for (const w of g.players) {
    if (!w.bot || !w.alive || w.id === p.id || isFox(w)) continue
    if (!isHidden(g, p) && (sees(g, w, h) || sees(g, w, to))) {
      w.bot.sus[looksLike(g, p)] = 100
      w.bot.knownKiller = looksLike(g, p)
    }
  }
  fx(g, 'vent', h)
  bugHear(g, h.room, 'tiếng sột soạt dưới hang')
  bugHear(g, to.room, 'tiếng sột soạt dưới hang')
  p.x = to.x
  p.y = to.y + 4
  p.working = null
  p.ventCd = VENT_CD
  p.ventT = g.t
  fx(g, 'vent', to)
  return true
}

/* ===================== Phá hoại: cúp điện, khoá cửa, vỡ ống, cháy bếp ===================== */

export function nearBreaker(g: Game, p: Player) {
  return !!g.blackout && p.alive && dist(p, BREAKER) < BREAKER_RANGE
}

/** những chỗ đang cần người tới sửa */
export function fixNeeded(g: Game): string[] {
  const out: string[] = []
  if (g.blackout) out.push('breaker')
  const c = g.crisis
  if (c?.kind === 'fire') out.push('fire')
  if (c?.kind === 'pipe') for (const k of ['pipeA', 'pipeB']) if (!(c.doneAt[k] && g.t - c.doneAt[k] < PIPE_KEEP)) out.push(k)
  return out
}

/** đang đứng ở chỗ sửa nào (nếu có) */
export function nearFix(g: Game, p: Player) {
  if (!p.alive) return undefined
  return fixNeeded(g).find((k) => dist(p, FIXSPOTS[k]) < (k === 'breaker' ? BREAKER_RANGE : FIX_RANGE))
}

export function holdFix(g: Game, key: string, dt: number) {
  if (key === 'breaker') return fixBreaker(g, dt)
  const c = g.crisis
  if (!c) return
  c.prog[key] = (c.prog[key] ?? 0) + dt
  if (key === 'fire' && c.prog.fire >= FIRE_HOLD) return endCrisis(g, 'Dập tắt lửa rồi, hú hồn!')
  if (key.startsWith('pipe') && c.prog[key] >= PIPE_HOLD) {
    c.prog[key] = 0
    c.doneAt[key] = g.t
    fx(g, 'fixed', FIXSPOTS[key])
    const other = key === 'pipeA' ? 'pipeB' : 'pipeA'
    if (c.doneAt[other] && g.t - c.doneAt[other] < PIPE_KEEP) endCrisis(g, 'Khoá xong cả hai van nước!')
    else toast(g, `Đã khoá ${FIXSPOTS[key].name.toLowerCase()} — nhanh khoá van còn lại!`, 'info')
  }
}

export function canSabotage(g: Game, p: Player) {
  return p.alive && isFox(p) && g.sabCd <= 0 && !g.blackout && !g.crisis && !Object.keys(g.doors).length && g.phase === 'play'
}

export const SAB_NAMES: Record<SabKind, string> = {
  blackout: 'Cúp điện',
  doors: 'Khoá cửa',
  pipe: 'Vỡ ống nước',
  fire: 'Cháy bếp',
}

export function trySabotage(g: Game, p: Player, req: { kind: SabKind; room?: string } = { kind: 'blackout' }) {
  if (!canSabotage(g, p)) return false
  g.sabCd = SAB_CD
  logEv(g, 'sab', `${p.name} phá: ${SAB_NAMES[req.kind]}${req.room ? ` (${roomById(req.room).name})` : ''}`)
  switch (req.kind) {
    case 'blackout':
      g.blackout = { t0: g.t, fix: 0 }
      fx(g, 'blackout')
      toast(g, `Cúp điện! Ra ${roomById(FIXSPOTS.breaker.room).name} bật cầu dao`, 'bad')
      break
    case 'doors': {
      const room = req.room ?? roomAt(p.x, p.y)?.id ?? MAP.bellRoom
      for (const d of DOORS) if (d.rooms.includes(room)) lockDoor(g, d, LOCK_SAB)
      toast(g, `Cửa ${roomById(room).name} bị khoá!`, 'bad')
      break
    }
    case 'pipe':
      g.crisis = { kind: 'pipe', t0: g.t, dur: PIPE_DUR, prog: {}, doneAt: {} }
      fx(g, 'alarm')
      toast(g, `Vỡ ống nước! Khoá hai van ở ${roomById(FIXSPOTS.pipeA.room).name} và ${roomById(FIXSPOTS.pipeB.room).name} cùng lúc`, 'bad')
      break
    case 'fire':
      g.crisis = { kind: 'fire', t0: g.t, dur: FIRE_DUR, prog: {}, doneAt: {} }
      fx(g, 'alarm')
      toast(g, `Bếp cháy! Chạy vô ${roomById(FIXSPOTS.fire.room).name} dập lửa`, 'bad')
      break
  }
  return true
}

export function fixBreaker(g: Game, dt: number) {
  if (!g.blackout) return
  g.blackout.fix += dt
  if (g.blackout.fix >= FIX_TIME) endBlackout(g, 'Đã bật lại cầu dao')
}

function endBlackout(g: Game, msg: string) {
  g.blackout = undefined
  fx(g, 'power')
  toast(g, msg, 'good')
}

function endCrisis(g: Game, msg: string) {
  g.crisis = undefined
  fx(g, 'fixed')
  toast(g, msg, 'good')
}

function stepCrisis(g: Game) {
  const c = g.crisis
  if (!c) return
  for (const k of Object.keys(c.doneAt)) if (g.t - c.doneAt[k] >= PIPE_KEEP) delete c.doneAt[k]
  if (g.t - c.t0 >= c.dur) {
    g.crisis = undefined
    endGame(g, {
      kind: 'cao',
      title: 'Cáo chiếm nhà!',
      text: c.kind === 'fire' ? 'Bếp cháy lan cả nhà, không ai dập kịp.' : 'Nước ngập tới đầu gối, cả nhà phải chạy ra đường.',
      winners: [],
    })
  }
}

/* ---------- cửa ---------- */

export function lockDoor(g: Game, d: Door, secs: number) {
  g.doors[d.id] = Math.max(g.doors[d.id] ?? 0, g.t + secs)
  if (!lockedDoors.has(d.id)) {
    lockedDoors.add(d.id)
    refreshArea(d)
    fx(g, 'door', { x: d.x + d.w / 2, y: d.y + d.h / 2 })
  }
}

function unlockDoor(g: Game, id: string) {
  delete g.doors[id]
  lockedDoors.delete(id)
  const d = DOORS.find((x) => x.id === id)!
  refreshArea(d)
  fx(g, 'door', { x: d.x + d.w / 2, y: d.y + d.h / 2 })
}

function stepDoors(g: Game) {
  for (const [id, until] of Object.entries(g.doors)) if (g.t >= until) unlockDoor(g, id)
}

export function unlockAll(g: Game) {
  for (const id of Object.keys(g.doors)) unlockDoor(g, id)
}

/* ===================== Cắn / báo / họp ===================== */

export function killTarget(g: Game, killer: Player) {
  let best: Player | null = null
  let bd = KILL_RANGE
  for (const q of g.players) {
    if (!validVictim(killer, q)) continue
    const d = dist(killer, q)
    if (d < bd) {
      bd = d
      best = q
    }
  }
  return best
}

function blocked(g: Game, killer: Player, v: Player) {
  v.guardUntil = 0
  killer.killCd = g.settings.killCooldown
  if (killer.disguise) endDisguise(g, killer)
  killer.invisUntil = Math.min(killer.invisUntil, g.t)
  killer.revealUntil = g.t + 1.6
  fx(g, 'block', v)
  const guard = v.guardBy !== undefined ? g.players[v.guardBy] : undefined
  logEv(g, 'block', `${guard?.name ?? 'Lá chắn'} (Bảo Vệ) đỡ cú cắn của ${killer.name} vào ${v.name}`)
  if (v.id === g.meId) toast(g, `${killer.name} vừa định cắn bạn — lá chắn đỡ rồi!`, 'good')
  if (guard?.id === g.meId) toast(g, `Lá chắn đỡ một cú cắn cho ${v.name}!`, 'good')
  if (killer.id === g.meId) toast(g, 'Bị lá chắn bật ra! Lộ mặt rồi', 'bad')
  // nạn nhân + ai đứng nhìn đều thấy rõ mặt kẻ cắn
  for (const w of g.players) {
    if (!w.bot || !w.alive || w.id === killer.id || isFox(w)) continue
    if (w.id === v.id || (dist(w, killer) < visionOf(w, g) - 30 && lineOfSight(w, killer))) {
      w.bot.sus[killer.id] = 100
      w.bot.knownKiller = killer.id
    }
  }
  return true
}

export function tryKill(g: Game, killer: Player) {
  if (!killer.alive || !canKill(killer) || killer.killCd > 0 || g.phase !== 'play') return false
  const v = killTarget(g, killer)
  if (!v) return false
  // được Chó Bảo Vệ che: bật ngược lại, lộ nguyên hình
  if (v.guardUntil > g.t) return blocked(g, killer, v)
  v.alive = false
  v.working = null
  v.fate = `Bị cắn ở ${roomName(v.x, v.y)}`
  const body: Body = { id: v.id, x: v.x, y: v.y, t: g.t, killerId: killer.id }
  g.bodies.push(body)
  fx(g, 'kill', v)
  v.disguise = undefined
  // mỗi bot ghi lại những ai nó vừa thấy quanh đây (cùng một luật cho mọi người, không biết ai là thủ phạm)
  for (const w of g.players) {
    if (!w.bot || !w.alive || w.id === v.id) continue
    const list: number[] = []
    for (const [qid, s] of Object.entries(w.bot.seen)) {
      if (+qid === v.id) continue
      if (g.t - s.t < 7 && Math.hypot(s.x - v.x, s.y - v.y) < 450) list.push(+qid)
    }
    if (list.length) w.bot.nearKill[v.id] = list
  }
  killer.killCd = g.settings.killCooldown + (killer.role === 'chon' ? 8 : 0)
  // bot cắn không đều tay như máy: chờ thêm một chút cho giống người
  if (killer.isBot) killer.killCd += rand(6, 16)
  // đang đội lốt thì không loé nguyên hình: ai thấy cũng tưởng là cái lốt
  const seenAs = looksLike(g, killer)
  const hidden = isHidden(g, killer)
  if (isFox(killer) && seenAs === killer.id && !hidden) killer.revealUntil = g.t + 1.3
  logEv(g, 'kill', `${killer.name} (${ROLES[killer.role].name}) cắn ${v.name} ở ${roomName(v.x, v.y)}${hidden ? ' lúc tàng hình' : seenAs !== killer.id ? ` khi đội lốt ${g.players[seenAs].name}` : ''}`)
  // Chó Báo Thức hú lên
  if (v.role === 'cho-bao') {
    fx(g, 'howl')
    toast(g, `Có tiếng hú ở ${roomName(v.x, v.y)}!`, 'bad')
    for (const w of g.players) {
      if (!w.bot || !w.alive || canKill(w) || Math.random() < 0.4) continue
      w.bot.goal = 'report'
      w.bot.bodyId = v.id
      w.bot.path = []
      w.bot.wait = 0
    }
  }
  bugHear(g, roomAt(v.x, v.y)?.id, 'tiếng cắn', true)
  afterDeath(g, v)
  // ai đứng trong tầm nhìn thì thấy (tàng hình thì chỉ thấy người gục)
  for (const w of g.players) {
    if (hidden) break
    if (!w.alive || w.id === killer.id || !w.bot) continue
    if (dist(w, killer) < visionOf(w, g) - 30 && lineOfSight(w, killer)) {
      if (isFox(w) && isFox(killer)) continue
      if (w.id === seenAs) continue // thấy "chính mình" cắn: biết ngay là đồ giả, nhưng không biết là ai
      w.bot.sus[seenAs] = 100
      w.bot.knownKiller = seenAs
    }
  }
  if (v.id === g.meId) g.myDeath = { killerId: seenAs, t: g.t }
  // cắn xong là hiện hình lại
  if (hidden) killer.invisUntil = g.t
  if (killer.bot) {
    if (Math.random() < 0.18) {
      killer.bot.goal = 'report'
      killer.bot.bodyId = v.id
      killer.bot.wait = rand(1.2, 2.5)
      killer.bot.path = []
    } else {
      killer.bot.goal = 'flee'
      killer.bot.path = []
      killer.bot.wait = 0
    }
  }
  return true
}

export function bodyNear(g: Game, p: Player) {
  return g.bodies.find((b) => dist(p, b) < REPORT_RANGE)
}

export function tryReport(g: Game, p: Player) {
  if (!p.alive || g.phase !== 'play') return false
  const b = bodyNear(g, p)
  if (!b) return false
  startMeeting(g, 'report', p.id, b.id)
  return true
}

export function canBell(_g: Game, p: Player) {
  return p.alive && p.meetingsLeft > 0 && dist(p, BELL) < BELL_RANGE && !_g.crisis
}

export function tryBell(g: Game, p: Player) {
  if (!canBell(g, p) || g.phase !== 'play') return false
  p.meetingsLeft--
  startMeeting(g, 'bell', p.id)
  return true
}

function startMeeting(g: Game, reason: 'report' | 'bell', callerId: number, bodyId?: number) {
  const where: Record<number, string> = {}
  for (const p of g.players) {
    where[p.id] = roomName(p.x, p.y)
    p.working = null
    p.moving = false
  }
  const m: Meeting = {
    reason,
    callerId,
    bodyId,
    t: 0,
    votes: {},
    chat: [],
    plan: [],
    voteAt: {},
    where,
    notes: {},
  }
  g.meeting = m
  unlockAll(g)
  g.crisis = undefined
  for (const p of g.players) {
    p.meetUsed = false
    p.invisUntil = 0
    p.stunUntil = 0
    p.guardUntil = 0
  }
  const caller = g.players[callerId]
  if (reason === 'report' && callerId === g.meId) g.mine.reports++
  logEv(g, 'meeting', reason === 'report' ? `${caller.name} báo xác ${g.players[bodyId!].name}` : `${caller.name} bấm chuông họp`)
  g.phase = 'meeting'
  g.blackout = undefined
  fx(g, reason)
  for (const p of g.players) if (p.disguise) endDisguise(g, p)
  // ai đứng gần xác thì bị nghi một chút
  if (reason === 'report' && bodyId !== undefined) {
    const body = g.bodies.find((b) => b.id === bodyId)!
    for (const w of g.players) {
      if (!w.bot || !w.alive) continue
      for (const q of g.players) {
        if (!q.alive || q.id === w.id) continue
        if (dist(q, body) < 420) w.bot.sus[q.id] = (w.bot.sus[q.id] ?? 0) + 8
      }
      // nhớ ra ai lảng vảng quanh đó lúc nạn nhân còn sống
      const near = w.bot.nearKill[body.id]
      if (near && !isFox(w)) {
        const k = 30 / near.length
        for (const qid of near) if (g.players[qid].alive) w.bot.sus[qid] = (w.bot.sus[qid] ?? 0) + Math.max(10, k)
      }
    }
  }
  planChat(g, m)
  // bot Thám Tử soi người bị nghi nhất rồi khai ra
  for (const p of g.players) {
    if (!p.bot || !p.alive || ROLES[p.role].meetSkill !== 'inspect') continue
    const cands = g.players.filter((q) => q.alive && q.id !== p.id)
    const target = cands.sort((a, b) => (p.bot!.sus[b.id] ?? 0) - (p.bot!.sus[a.id] ?? 0))[0]
    if (!target) continue
    const trail = inspect(g, p, target.id)
    if (trail) m.plan.push({ at: rand(4, Math.max(5, g.settings.discussTime * 0.7)), from: p.id, text: `T là Thám Tử, soi ${target.name}: ${trail}` })
  }
  // máy nghe lén: chủ máy xem lại những gì đã ghi
  for (const bug of g.bugs) {
    const p = g.players[bug.owner]
    if (!p.alive) continue
    const room = roomById(bug.room).name
    const who = bug.heard.length ? bug.heard.join(', ') : 'không ai'
    const ev = bug.events.length ? ` · ${bug.events.join(', ')}` : ''
    ;(m.notes[p.id] ??= []).push(`Máy nghe lén ở ${room} nghe thấy: ${who}${ev}`)
    if (p.bot && bug.events.some((e) => e.startsWith('tiếng cắn')) && bug.heard.length) {
      for (const nm of bug.heard) {
        const q = g.players.find((x) => x.name === nm)
        if (q && q.alive) p.bot.sus[q.id] = (p.bot.sus[q.id] ?? 0) + 40 / bug.heard.length
      }
      m.plan.push({ at: rand(3, Math.max(4, g.settings.discussTime * 0.6)), from: p.id, text: `T gắn máy nghe lén ở ${room} nè, nghe có tiếng cắn, mà người vô đó có: ${who} 👂` })
    }
    bug.heard = []
    bug.events = []
  }
  m.plan.sort((a, b) => a.at - b.at)
  for (const p of g.players) {
    if (p.bot && p.alive) m.voteAt[p.id] = g.settings.discussTime + rand(1.2, Math.max(2, g.settings.voteTime - 3))
  }
}

/* ===================== Họp ===================== */

export function sendChat(g: Game, text: string) {
  const m = g.meeting
  const p = me(g)
  if (!m || !p.alive || !text.trim()) return
  m.chat.push({ from: p.id, text: text.trim().slice(0, 140), t: m.t })
  reactToChat(g, m, text)
}

/** Thám Tử soi đường đi của một người (một lần mỗi cuộc họp) */
export function inspect(g: Game, p: Player, targetId: number): string | null {
  const m = g.meeting
  if (!m || !p.alive || p.meetUsed || ROLES[p.role].meetSkill !== 'inspect') return null
  const q = g.players[targetId]
  if (!q || q.id === p.id) return null
  p.meetUsed = true
  const rooms = q.trail.slice(-6).map((r) => roomById(r).name)
  const text = rooms.length ? rooms.join(' → ') : 'không đi đâu hết'
  ;(m.notes[p.id] ??= []).push(`${q.name} đã đi: ${text}`)
  return text
}

/** Quạ đoán 2 con Cáo: trúng cả hai là thắng, trật là bay mất */
/** Quạ phải đoán bao nhiêu con Cáo: 2, hoặc 1 nếu cả ván chỉ có 1 Cáo */
export const crowNeed = (g: Game) => Math.min(2, g.players.filter((q) => isFox(q)).length)

export function guessFoxes(g: Game, p: Player, picks: number[]) {
  const m = g.meeting
  const need = crowNeed(g)
  if (!m || !p.alive || p.meetUsed || ROLES[p.role].meetSkill !== 'guess' || new Set(picks).size !== need || picks.length !== need) return
  p.meetUsed = true
  const right = picks.every((id) => isFox(g.players[id]))
  const names = picks.map((id) => g.players[id].name).join(' và ')
  logEv(g, 'guess', `${p.name} (Quạ) đoán ${names} là Cáo — ${right ? 'trúng!' : 'trật'}`)
  if (right) {
    return endGame(g, { kind: 'qua', title: 'Quạ thắng!', text: `${p.name} là Quạ — đoán trúng phóc ${need === 2 ? 'cả hai con Cáo' : 'con Cáo'}.`, winners: [p.id] })
  }
  p.alive = false
  p.fate = 'Đoán trật, Quạ bay mất'
  delete m.votes[p.id]
  m.chat.push({ from: p.id, text: `🐦‍⬛ Quạ đoán ${names} là Cáo… trật lất, bay mất tiêu`, t: m.t })
  if (p.id === g.meId) toast(g, 'Đoán trật rồi, Quạ bay mất…', 'bad')
  afterDeath(g, p)
}

export function castVote(g: Game, voterId: number, target: number | 'skip') {
  const m = g.meeting
  if (!m || m.t < g.settings.discussTime) return
  const v = g.players[voterId]
  if (!v.alive || m.votes[voterId] !== undefined) return
  if (target !== 'skip' && !g.players[target]?.alive) return
  m.votes[voterId] = target
}

function meetingStep(g: Game, dt: number) {
  const m = g.meeting!
  m.t += dt
  while (m.plan.length && m.plan[0].at <= m.t) {
    const line = m.plan.shift()!
    if (g.players[line.from].alive) m.chat.push({ from: line.from, text: line.text, t: m.t })
  }
  for (const p of g.players) {
    if (p.bot && p.alive && m.votes[p.id] === undefined && m.t >= (m.voteAt[p.id] ?? Infinity)) {
      // bot Quạ: chắc ăn hai đứa thì đoán
      if (ROLES[p.role].meetSkill === 'guess' && !p.meetUsed) {
        const top = Object.entries(p.bot.sus)
          .map(([id, v]) => ({ id: +id, v }))
          .filter((x) => g.players[x.id].alive && x.id !== p.id && x.v >= 45)
          .sort((a, b) => b.v - a.v)
        const need = crowNeed(g)
        if (top.length >= need && Math.random() < 0.5) {
          guessFoxes(g, p, top.slice(0, need).map((x) => x.id))
          if (g.phase !== 'meeting') return
          if (!p.alive) continue
        }
      }
      m.votes[p.id] = botVote(g, p)
    }
  }
  const s = g.settings
  const alive = g.players.filter((p) => p.alive)
  const allVoted = alive.every((p) => m.votes[p.id] !== undefined)
  if (m.t >= s.discussTime + s.voteTime || (m.t >= s.discussTime && allVoted)) tally(g)
}

export function voteCounts(m: { votes: Record<number, number | 'skip'> }) {
  const counts: Record<string, number> = {}
  for (const v of Object.values(m.votes)) counts[String(v)] = (counts[String(v)] ?? 0) + 1
  return counts
}

function tally(g: Game) {
  const m = g.meeting!
  const counts = voteCounts(m)
  let top: string | null = null
  let topN = 0
  let tie = false
  for (const [k, n] of Object.entries(counts)) {
    if (n > topN) {
      top = k
      topN = n
      tie = false
    } else if (n === topN) tie = true
  }
  let ejected: Player | null = null
  if (top && top !== 'skip' && !tie) ejected = g.players[Number(top)]

  if (ejected) {
    if (isFox(ejected) && m.votes[g.meId] === ejected.id) g.mine.goodVotes++
    ejected.alive = false
    ejected.working = null
    ejected.fate = 'Bị cả nhà đuổi'
    logEv(g, 'eject', `Cả nhà đuổi ${ejected.name} (${ROLES[ejected.role].name})`, { ...m.votes })
    afterDeath(g, ejected)
    const role = ROLES[ejected.role]
    const foxesLeft = g.players.filter((p) => p.alive && isFox(p)).length
    g.eject = {
      playerId: ejected.id,
      title: `${ejected.name} bị đuổi khỏi nhà`,
      sub: g.settings.revealOnEject
        ? `${ejected.name} là ${role.name}. Còn ${foxesLeft} Cáo trong nhà.`
        : 'Không ai biết thật ra đó là ai…',
      t: 0,
    }
  } else {
    logEv(g, 'skip', tie ? 'Hoà phiếu, không đuổi ai' : 'Cả nhà bỏ qua', { ...m.votes })
    g.eject = {
      playerId: null,
      title: tie ? 'Hoà phiếu — không đuổi ai' : 'Cả nhà bỏ qua',
      sub: 'Ai về nhà nấy. Đêm còn dài…',
      t: 0,
    }
  }
  g.phase = 'eject'
  fx(g, 'eject')
}

function finishEject(g: Game) {
  const ej = g.eject?.playerId
  if (ej !== null && ej !== undefined && g.players[ej].role === 'meo-muop') {
    return endGame(g, {
      kind: 'meo',
      title: 'Mèo Mướp thắng!',
      text: `${g.players[ej].name} bị đuổi đúng như ý — cả nhà bị lừa một vố.`,
      winners: [ej],
    })
  }
  const w = checkWin(g)
  if (w) return endGame(g, w)
  // về lại sân đình
  g.bodies = []
  g.meeting = undefined
  g.eject = undefined
  const n = g.players.length
  g.players.forEach((p, i) => {
    const sp = spawnPoint(i, n)
    p.x = sp.x
    p.y = sp.y
    p.working = null
    p.moving = false
    p.trail = []
    if (canKill(p)) p.killCd = g.settings.killCooldown
    if (skillOf(p) === 'arrest') p.skillCd = ARREST_CD
    if (skillOf(p) === 'disguise') p.skillCd = Math.max(p.skillCd, 12)
    if (p.bot) resetBrain(p.bot)
  })
  g.phase = 'play'
}

/* ===================== Thắng thua ===================== */

export function checkWin(g: Game): Win | null {
  const alive = g.players.filter((p) => p.alive)
  const foxes = alive.filter(isFox).length
  const chon = alive.some((p) => p.role === 'chon')
  if (chon && alive.length <= 2) {
    const c = alive.find((p) => p.role === 'chon')!
    return { kind: 'chon', title: 'Chồn thắng một mình!', text: `${c.name} là Chồn — lặng lẽ dọn sạch cả nhà.`, winners: [c.id] }
  }
  if (foxes === 0 && !chon) {
    return { kind: 'cho', title: 'Nhà bình yên!', text: 'Đã đuổi hết Cáo ra khỏi nhà.', winners: [] }
  }
  if (!chon && foxes >= alive.length - foxes) {
    return { kind: 'cao', title: 'Cáo chiếm nhà!', text: 'Phe Cáo đã đông bằng phần còn lại.', winners: [] }
  }
  if (g.taskTotal > 0 && tasksDone(g) >= g.taskTotal) {
    return { kind: 'cho', title: 'Nhà bình yên!', text: 'Chó Cỏ làm xong hết việc nhà.', winners: [] }
  }
  return null
}

function endGame(g: Game, w: Win) {
  if (w.kind === 'cho') w.winners = g.players.filter((p) => ROLES[p.role].team === 'cho').map((p) => p.id)
  if (w.kind === 'cao') w.winners = g.players.filter(isFox).map((p) => p.id)
  // Gà Mái thắng kèm nếu còn sống và ấp đủ; Heo Ỉn thắng kèm nếu cả hai còn sống
  for (const p of g.players) {
    if (p.role === 'ga-mai' && p.alive && p.tasks.every((t) => t.done) && !w.winners.includes(p.id)) w.winners.push(p.id)
    if (p.role === 'heo' && p.alive && p.lover !== undefined && g.players[p.lover].alive && !w.winners.includes(p.id)) w.winners.push(p.id)
  }
  unlockAll(g)
  g.fx = g.fx.filter((f) => f.k !== 'door')
  g.win = w
  g.phase = 'end'
  fx(g, w.winners.includes(g.meId) ? 'win' : 'lose')
  g.meeting = undefined
}
