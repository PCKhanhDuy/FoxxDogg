import { ALL_SPOTS, FIXSPOTS, HOLES, ROOMS, TASKS, roomAt } from './map'
import { findPath } from './nav'
import { ROLES } from './roles'
import {
  KILL_RANGE,
  REPORT_RANGE,
  USE_RANGE,
  FIX_RANGE,
  canSabotage,
  fixNeeded,
  holdFix,
  isHidden,
  seesPlayer,
  dist,
  looksLike,
  skillOf,
  skillTarget,
  trySkill,
  tryVent,
  sees,
  trySabotage,
  visionOf,
  isFox,
  pick,
  rand,
  tryKill,
  tryReport,
  validVictim,
  workOn,
} from './sim'
import type { BotBrain, Game, Player, Vec } from './types'

export function newBrain(): BotBrain {
  return { path: [], goal: 'idle', wait: rand(0.3, 1.6), repathT: 0, sus: {}, huntT: 0, stuckT: 0, lx: 0, ly: 0, seen: {}, scanT: 0, nearKill: {} }
}

export function resetBrain(b: BotBrain) {
  b.path = []
  b.goal = 'idle'
  b.goalSpot = undefined
  b.targetId = undefined
  b.bodyId = undefined
  b.dest = undefined
  b.wait = rand(0.4, 1.8)
  b.huntT = 0
  b.seen = {}
  b.nearKill = {}
  // nghi ngờ phai dần sau mỗi cuộc họp, trừ khi tận mắt thấy
  for (const k of Object.keys(b.sus)) {
    const id = Number(k)
    if (id !== b.knownKiller) b.sus[id] *= 0.5
  }
}

const ZERO: Vec = { x: 0, y: 0 }

function goTo(p: Player, b: BotBrain, to: Vec) {
  b.dest = { ...to }
  b.path = p.alive ? findPath(p, to) : [to]
  b.repathT = 1.2
}

/** Bám theo đường; trả về hướng đi, hoặc 0 khi tới nơi */
function follow(p: Player, b: BotBrain, dt: number): Vec {
  while (b.path.length && dist(p, b.path[0]) < 14) b.path.shift()
  if (!b.path.length) return ZERO
  // kẹt: đứng yên quá lâu dù đang đi → tìm lại đường
  const moved = Math.hypot(p.x - b.lx, p.y - b.ly)
  b.lx = p.x
  b.ly = p.y
  if (moved < 30 * dt) {
    b.stuckT += dt
    if (b.stuckT > 0.8 && b.dest) {
      b.stuckT = 0
      goTo(p, b, b.dest)
      return { x: rand(-1, 1), y: rand(-1, 1) }
    }
  } else b.stuckT = 0
  const t = b.path[0]
  const dx = t.x - p.x
  const dy = t.y - p.y
  const d = Math.hypot(dx, dy) || 1
  return { x: dx / d, y: dy / d }
}

function nextTask(p: Player) {
  let best: string | undefined
  let bd = Infinity
  for (const t of p.tasks) {
    if (t.done) continue
    const d = dist(p, ALL_SPOTS[t.spotId])
    if (d < bd) {
      bd = d
      best = t.spotId
    }
  }
  return best
}

function wanderSpot(): Vec {
  if (Math.random() < 0.6) {
    const s = pick(TASKS)
    return { x: s.x + rand(-40, 40), y: s.y + rand(-40, 40) }
  }
  const r = pick(ROOMS)
  return { x: r.x + r.w / 2 + rand(-60, 60), y: r.y + r.h / 2 + rand(-60, 60) }
}

/** Số người (ngoài kẻ cắn và nạn nhân) đang nhìn thấy chỗ đó */
function witnesses(g: Game, killer: Player, victim: Player) {
  let n = 0
  for (const w of g.players) {
    if (!w.alive || w.id === killer.id || w.id === victim.id) continue
    if (isFox(killer) && isFox(w)) continue
    if (isHidden(g, killer)) return 0
    // thấy tận mắt, hoặc đứng sát vách nghe tiếng
    if (sees(g, w, victim) || sees(g, w, killer) || dist(w, victim) < 300) n++
  }
  return n
}

function pickVictim(g: Game, p: Player) {
  let best: Player | null = null
  let bd = 720
  for (const q of g.players) {
    if (!validVictim(p, q)) continue
    const d = dist(p, q)
    if (d < bd && witnesses(g, p, q) === 0) {
      bd = d
      best = q
    }
  }
  return best
}

/** chiêu riêng của bot vai đặc biệt */
function useSkill(g: Game, p: Player, b: BotBrain) {
  const s = skillOf(p)
  if (s === 'arrest' && p.skillCd <= 0 && b.goal !== 'report' && b.goal !== 'fix') {
    // đuổi theo kẻ mình tận mắt thấy cắn
    const k = b.knownKiller !== undefined ? g.players[b.knownKiller] : undefined
    if (k && k.alive && b.goal !== 'chase' && dist(p, k) < 700) {
      b.goal = 'chase'
      b.targetId = k.id
      b.path = []
      return
    }
    // đứng sát người đang bị nghi rất nặng thì bắt luôn
    const t = skillTarget(g, p)
    if (t && (b.sus[t.id] ?? 0) >= 25) trySkill(g, p)
  }
  if (s === 'disguise' && b.goal === 'hunt' && !p.disguise && p.skillCd <= 0) {
    const t = skillTarget(g, p)
    if (t && t.id !== b.targetId) trySkill(g, p)
  }
  // tàng hình ngay trước khi vồ
  if (s === 'invis' && b.goal === 'hunt' && p.skillCd <= 0 && b.targetId !== undefined && dist(p, g.players[b.targetId]) < 400) trySkill(g, p)
  // gài bẫy gần chỗ làm việc
  if (s === 'trap' && p.skillCd <= 0 && b.goal === 'task' && Math.random() < 0.02) trySkill(g, p)
  // giấu xác mình vừa cắn
  if (s === 'hidebody' && p.skillCd <= 0 && skillTarget(g, p) && Math.random() < 0.6) trySkill(g, p)
  // Thợ Săn: chỉ nổ súng khi chắc ăn (tận mắt thấy cắn, hoặc nghi rất nặng)
  if (s === 'shoot' && (p.ammo ?? 0) > 0) {
    const t = skillTarget(g, p)
    if (t && (t.id === b.knownKiller || (b.sus[t.id] ?? 0) >= 45)) trySkill(g, p)
  }
  // Nghe Lén: gắn máy ở phòng đang làm việc, thỉnh thoảng dời sang chỗ khác
  if (s === 'bug' && p.skillCd <= 0 && b.goal === 'task') {
    const mine = g.bugs.find((x) => x.owner === p.id)
    const here = skillTarget(g, p)
    if (here && (!mine || (Math.random() < 0.01 && roomAt(p.x, p.y)?.id !== mine.room))) trySkill(g, p)
  }
  // Bảo Vệ: che cho người đứng cạnh mà mình không nghi
  if (s === 'guard' && p.skillCd <= 0 && Math.random() < 0.03) {
    const t = skillTarget(g, p)
    if (t && (b.sus[t.id] ?? 0) < 20) trySkill(g, p)
  }
  // Chó Canh Cửa: thấy kẻ cắn ở gần thì khoá cửa chặn lại
  if (s === 'lockdoor' && p.skillCd <= 0) {
    const k = b.knownKiller !== undefined ? g.players[b.knownKiller] : undefined
    if (k && k.alive && dist(p, k) < 450 && seesPlayer(g, p, k)) trySkill(g, p)
  }
}

export function botUpdate(g: Game, p: Player, dt: number): Vec {
  const b = p.bot!
  b.wait -= dt
  b.repathT -= dt
  const role = ROLES[p.role]

  if (p.alive) {
    // nhớ ai đang ở đâu (chỉ những người nhìn thấy được)
    b.scanT -= dt
    if (b.scanT <= 0) {
      b.scanT = 0.4
      for (const q of g.players) if (q.alive && q.id !== p.id && seesPlayer(g, p, q)) b.seen[looksLike(g, q)] = { t: g.t, x: q.x, y: q.y }
    }
    useSkill(g, p, b)
    // thấy xác → đi báo (kẻ cắn thì thỉnh thoảng mới báo xác người khác cắn)
    if (b.goal !== 'report' && b.goal !== 'flee') {
      for (const body of g.bodies) {
        if (dist(p, body) > visionOf(p, g) - 30 || !sees(g, p, body)) continue
        if (role.canKill && (body.killerId === p.id || Math.random() > 0.4 * dt)) continue
        b.goal = 'report'
        b.bodyId = body.id
        b.path = []
        b.wait = 0
        break
      }
    }
    // sự cố: mỗi chỗ cần sửa có vài con Chó gần nhất chạy tới
    if (!role.canKill && b.goal !== 'report' && b.goal !== 'fix') {
      const need = fixNeeded(g)
      if (need.length) {
        const taken = new Set<number>()
        for (const key of need) {
          const spot = FIXSPOTS[key]
          const helpers = g.players
            .filter((q) => q.alive && q.bot && !ROLES[q.role].canKill && !taken.has(q.id))
            .sort((a, c) => dist(a, spot) - dist(c, spot))
            .slice(0, key.startsWith('pipe') ? 1 : 2)
          helpers.forEach((q) => taken.add(q.id))
          if (helpers.some((q) => q.id === p.id)) {
            b.goal = 'fix'
            b.fixKey = key
            b.path = []
            b.wait = 0
            break
          }
        }
      }
    }
    // phe Cáo thỉnh thoảng phá
    if (canSabotage(g, p) && Math.random() < 0.07 * dt) {
      const r = Math.random()
      if (r < 0.4) trySabotage(g, p, { kind: 'blackout' })
      else if (r < 0.6) {
        // khoá phòng có một con Chó đang đứng một mình
        const dogs = g.players.filter((q) => q.alive && !isFox(q))
        const room = dogs.length ? roomAt(pick(dogs).x, pick(dogs).y)?.id : undefined
        trySabotage(g, p, { kind: 'doors', room: room && room !== 'hl' ? room : pick(ROOMS.filter((x) => x.id !== 'hl')).id })
      } else trySabotage(g, p, { kind: r < 0.8 ? 'pipe' : 'fire' })
    }
    // kẻ cắn: tìm con mồi đứng một mình
    if (role.canKill && p.killCd <= 0 && (b.goal === 'task' || b.goal === 'wander' || b.goal === 'idle') && b.wait <= 0) {
      const v = pickVictim(g, p)
      if (v && Math.random() < 0.85) {
        b.goal = 'hunt'
        b.targetId = v.id
        b.huntT = 0
        b.path = []
      }
    }
  }

  switch (b.goal) {
    case 'report': {
      const body = g.bodies.find((x) => x.id === b.bodyId)
      if (!body || !p.alive) {
        b.goal = 'idle'
        return ZERO
      }
      if (b.wait > 0) return ZERO
      if (dist(p, body) < REPORT_RANGE - 20) {
        // Chó Đánh Hơi ngửi trước rồi mới báo
        if (skillOf(p) === 'sniff') trySkill(g, p)
        tryReport(g, p)
        return ZERO
      }
      if (!b.path.length || b.repathT <= 0) goTo(p, b, body)
      return follow(p, b, dt)
    }

    case 'fix': {
      const key = b.fixKey
      if (!key || !p.alive || !fixNeeded(g).includes(key)) {
        b.goal = 'idle'
        b.wait = rand(0.3, 1)
        return ZERO
      }
      const spot = FIXSPOTS[key]
      if (dist(p, spot) < FIX_RANGE - 20) {
        holdFix(g, key, dt)
        return ZERO
      }
      if (!b.path.length || b.repathT <= 0) goTo(p, b, spot)
      return follow(p, b, dt)
    }

    case 'hunt': {
      const v = b.targetId !== undefined ? g.players[b.targetId] : undefined
      b.huntT += dt
      if (!v || !validVictim(p, v) || p.killCd > 0 || b.huntT > 14 || dist(p, v) > 950) {
        b.goal = 'idle'
        b.wait = rand(0.5, 2)
        return ZERO
      }
      if (dist(p, v) < KILL_RANGE - 12) {
        // nhìn quanh lần cuối; đôi khi liều
        // đang đội lốt thì liều hơn: có ai thấy cũng chỉ thấy cái lốt
        if (witnesses(g, p, v) === 0 || Math.random() < (p.disguise ? 0.35 : 0.06)) {
          tryKill(g, p)
          // gần hang thì chui trốn
          const h = ROLES[p.role].vents && (b.goal as string) === 'flee' ? HOLES.find((h) => dist(p, h) < 420) : undefined
          if (h && Math.random() < 0.7) {
            b.goal = 'vent'
            goTo(p, b, h)
          }
        }
        else {
          b.goal = 'task'
          b.wait = rand(2, 4)
        }
        return ZERO
      }
      if (b.repathT <= 0.6 || !b.path.length) goTo(p, b, v)
      return follow(p, b, dt)
    }

    case 'vent': {
      if (!p.alive || !b.dest) {
        b.goal = 'idle'
        return ZERO
      }
      if (dist(p, b.dest) < 40) {
        tryVent(g, p)
        // đôi khi chui tiếp thêm một chặng
        if (Math.random() < 0.4) {
          p.ventCd = 0
          tryVent(g, p)
        }
        b.goal = 'task'
        b.wait = rand(1, 2.5)
        b.path = []
        return ZERO
      }
      if (!b.path.length) goTo(p, b, b.dest)
      return follow(p, b, dt)
    }

    case 'chase': {
      const v = b.targetId !== undefined ? g.players[b.targetId] : undefined
      if (!v || !v.alive || !p.alive || p.skillCd > 0 || dist(p, v) > 900) {
        b.goal = 'idle'
        return ZERO
      }
      if (dist(p, v) < KILL_RANGE - 15) {
        const t = skillTarget(g, p)
        if (t && t.id === v.id) trySkill(g, p)
        return ZERO
      }
      if (b.repathT <= 0.6 || !b.path.length) goTo(p, b, v)
      return follow(p, b, dt)
    }

    case 'flee': {
      if (!b.dest || !b.path.length) {
        if (b.dest && dist(p, b.dest) < 40) {
          b.goal = 'task'
          b.wait = rand(1, 3)
          return ZERO
        }
        let far = wanderSpot()
        for (let i = 0; i < 4; i++) {
          const c = wanderSpot()
          if (dist(p, c) > dist(p, far)) far = c
        }
        goTo(p, b, far)
      }
      return follow(p, b, dt)
    }

    case 'task': {
      if (b.wait > 0) return ZERO
      const id = b.goalSpot
      const ref = id ? p.tasks.find((t) => t.spotId === id) : undefined
      if (!id || !ref || ref.done) {
        b.goal = 'idle'
        return ZERO
      }
      const spot = ALL_SPOTS[id]
      if (dist(p, spot) < USE_RANGE - 22) {
        if (workOn(g, p, id, dt)) {
          // xong việc: đôi khi đi lòng vòng rồi mới làm tiếp
          if (Math.random() < 0.12) {
            b.goal = 'wander'
            goTo(p, b, wanderSpot())
          } else {
            b.goal = 'idle'
            b.wait = rand(0.8, 2.5)
          }
        }
        return ZERO
      }
      if (!b.path.length) goTo(p, b, { x: spot.x + rand(-12, 12), y: spot.y + rand(-12, 12) })
      return follow(p, b, dt)
    }

    case 'wander': {
      if (b.wait > 0) return ZERO
      if (!b.path.length) {
        b.goal = 'idle'
        b.wait = rand(1.5, 4)
        return ZERO
      }
      return follow(p, b, dt)
    }

    default: {
      // idle: chọn việc tiếp theo
      if (b.wait > 0) return ZERO
      // hồn ma: Chó vẫn làm việc giúp nhà, vai khác đi lang thang
      const doesTasks = p.alive || role.realTasks
      const next = doesTasks ? nextTask(p) : undefined
      if (next && (p.role !== 'meo-muop' || Math.random() < 0.5)) {
        b.goal = 'task'
        b.goalSpot = next
        b.path = []
      } else {
        b.goal = 'wander'
        goTo(p, b, wanderSpot())
      }
      return ZERO
    }
  }
}
