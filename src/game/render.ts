import { ALL_SPOTS, BELL, CANOPIES, DOORS, FIXSPOTS, HOLES, lockedDoors, roomById } from './map'
import { ROLES } from './roles'
import { BELL_RANGE, BREAKER_RANGE, FIX_RANGE, HOLE_RANGE, canBell, dist, fixNeeded, isFox, isHidden, looksLike, me, nearTask, sees, visionOf } from './sim'
import { SPR_FOOT, SPR_H, SPR_W, type Sprites } from './sprites'
import { canopySprite, type PropSprite } from './houseArt'
import { visibilityPolygon } from './vision'
import type { Game, Player } from './types'

export interface Camera {
  x: number
  y: number
  s: number
}

const fog = document.createElement('canvas')

/* khói bụi khi chui hang / hoá trang */
const puffs: { x: number; y: number; t: number; c: string }[] = []
export function addPuff(x: number, y: number, t: number, c: string) {
  puffs.push({ x, y, t, c })
  if (puffs.length > 20) puffs.shift()
}
/* vết cào khi có người bị cắn */
const slashes: { x: number; y: number; t: number }[] = []
export function addSlash(x: number, y: number, t: number) {
  slashes.push({ x, y, t })
  if (slashes.length > 8) slashes.shift()
}
function drawSlashes(ctx: CanvasRenderingContext2D, now: number) {
  for (let i = slashes.length - 1; i >= 0; i--) {
    const s = slashes[i]
    const k = (now - s.t) / 0.55
    if (k > 1) {
      slashes.splice(i, 1)
      continue
    }
    if (k < 0) continue
    ctx.save()
    ctx.translate(s.x, s.y - 40)
    ctx.globalAlpha = 1 - k * k
    ctx.strokeStyle = '#ff5a4a'
    ctx.lineCap = 'round'
    ctx.lineWidth = 7 * (1 - k * 0.5)
    const grow = Math.min(1, k * 4)
    for (let j = -1; j <= 1; j++) {
      ctx.beginPath()
      ctx.moveTo(-34 + j * 14, -30)
      ctx.lineTo(-34 + j * 14 + 60 * grow, -30 + 60 * grow)
      ctx.stroke()
    }
    ctx.restore()
  }
}

function drawPuffs(ctx: CanvasRenderingContext2D, now: number) {
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i]
    const k = (now - p.t) / 0.7
    if (k > 1 || k < 0) {
      if (k > 1) puffs.splice(i, 1)
      continue
    }
    ctx.globalAlpha = 1 - k
    ctx.fillStyle = p.c
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI * 2
      const r = 12 + k * 46
      ctx.beginPath()
      ctx.arc(p.x + Math.cos(a) * r, p.y - 10 + Math.sin(a) * r * 0.6 - k * 20, 12 * (1 - k * 0.5), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
}

export function zoomFor(vw: number, vh: number) {
  // điện thoại dọc vẫn thấy đủ rộng, màn to không bị quá xa
  return Math.max(0.75, Math.min(1.1, Math.min(vw, vh) / 520))
}

/** Người xem có thấy được người kia không */
function canSee(g: Game, viewer: Player, q: Player) {
  if (q.id === viewer.id) return true
  if (!viewer.alive) return true // hồn ma thấy hết
  if (!q.alive) return false // người sống không thấy hồn ma
  if (isHidden(g, q) && !(isFox(viewer) && isFox(q))) return false
  return dist(viewer, q) < visionOf(viewer, g) + 30 && sees(g, viewer, { x: q.x, y: q.y - 10 })
}

function drawChar(ctx: CanvasRenderingContext2D, g: Game, q: Player, spr: Sprites) {
  const foxNow = isFox(q) && g.t < q.revealUntil
  const img = foxNow ? spr.fox : spr.dog[looksLike(g, q)]
  const ghost = !q.alive
  const ph = q.walkT * 11
  const bob = q.moving ? Math.abs(Math.sin(ph)) * 6 : Math.sin(g.t * 2.2 + q.id) * 1.2
  const tilt = q.moving ? Math.sin(ph) * 0.07 : 0
  ctx.save()
  ctx.translate(q.x, q.y)
  if (!ghost) {
    ctx.fillStyle = 'rgba(30,15,10,0.24)'
    ctx.beginPath()
    ctx.ellipse(0, 0, 24 - bob * 0.8, 7, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = ghost ? 0.42 : isHidden(g, q) ? 0.3 : 1
  const float = ghost ? Math.sin(g.t * 2 + q.id) * 4 + 8 : 0
  ctx.translate(0, -bob - float)
  // vừa trồi lên khỏi hang
  const pop = g.t - q.ventT
  if (pop >= 0 && pop < 0.35) {
    const k = pop / 0.35
    ctx.translate(0, (1 - k) * 30)
    ctx.scale(0.4 + k * 0.6, 0.4 + k * 0.6)
  }
  ctx.rotate(tilt)
  ctx.scale(-q.facing, 1)
  if (foxNow) {
    // loé nguyên hình: phóng to nhẹ
    const k = 1 + Math.max(0, q.revealUntil - g.t - 1) * 0.6
    ctx.scale(k, k)
  }
  ctx.drawImage(img, -SPR_W / 2, -SPR_FOOT, SPR_W, SPR_H)
  ctx.restore()
  // lá chắn của Chó Bảo Vệ
  if (q.alive && q.guardUntil > g.t) {
    const v = me(g)
    if (!v.alive || v.id === q.id || v.id === q.guardBy) {
      const k = (Math.sin(g.t * 4) + 1) / 2
      ctx.beginPath()
      ctx.ellipse(q.x, q.y - 34, 40, 52, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(127,208,255,${0.1 + k * 0.08})`
      ctx.fill()
      ctx.strokeStyle = `rgba(127,208,255,${0.55 + k * 0.3})`
      ctx.lineWidth = 3
      ctx.stroke()
    }
  }
  // dính bẫy: sao quay trên đầu
  if (q.stunUntil > g.t && q.alive) {
    for (let i = 0; i < 3; i++) {
      const a = g.t * 6 + (i * Math.PI * 2) / 3
      ctx.fillStyle = '#ffd25e'
      ctx.beginPath()
      ctx.arc(q.x + Math.cos(a) * 20, q.y - SPR_FOOT - 4 + Math.sin(a) * 6, 5, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

/** cửa đang khoá: song sắt + ổ khoá */
function drawLockedDoors(ctx: CanvasRenderingContext2D) {
  for (const d of DOORS) {
    if (!lockedDoors.has(d.id)) continue
    ctx.fillStyle = '#7a4a2e'
    ctx.strokeStyle = '#2a1d27'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(d.x, d.y, d.w, d.h, 4)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = '#5b3a24'
    ctx.lineWidth = 2
    const n = 5
    for (let i = 1; i < n; i++) {
      ctx.beginPath()
      if (d.horizontal) {
        ctx.moveTo(d.x + (d.w * i) / n, d.y + 3)
        ctx.lineTo(d.x + (d.w * i) / n, d.y + d.h - 3)
      } else {
        ctx.moveTo(d.x + 3, d.y + (d.h * i) / n)
        ctx.lineTo(d.x + d.w - 3, d.y + (d.h * i) / n)
      }
      ctx.stroke()
    }
    const cx = d.x + d.w / 2
    const cy = d.y + d.h / 2
    ctx.fillStyle = '#f2c14e'
    ctx.strokeStyle = '#2a1d27'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.roundRect(cx - 9, cy - 6, 18, 15, 3)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx, cy - 6, 6, Math.PI, 0)
    ctx.stroke()
  }
}

/** lửa ở bếp, nước phun ở van */
function drawCrisis(ctx: CanvasRenderingContext2D, g: Game) {
  const c = g.crisis
  if (!c) return
  if (c.kind === 'fire') {
    const f = FIXSPOTS.fire
    for (let i = 0; i < 7; i++) {
      const ph = g.t * 8 + i * 1.7
      // ngọn lửa bốc trên mặt bếp ga (ngay trên chỗ đứng dập lửa)
      const x = f.x - 40 + i * 18 + Math.sin(ph) * 4
      const h = 40 + Math.sin(ph * 1.3) * 14 + (i % 2) * 12
      const y = f.y - 110
      const grad = ctx.createLinearGradient(x, y, x, y - h)
      grad.addColorStop(0, 'rgba(255,90,40,0.95)')
      grad.addColorStop(0.6, 'rgba(255,190,60,0.85)')
      grad.addColorStop(1, 'rgba(255,240,160,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(x - 12, y)
      ctx.quadraticCurveTo(x - 10, y - h * 0.6, x, y - h)
      ctx.quadraticCurveTo(x + 10, y - h * 0.6, x + 12, y)
      ctx.closePath()
      ctx.fill()
    }
  } else {
    for (const k of ['pipeA', 'pipeB']) {
      const f = FIXSPOTS[k]
      const done = c.doneAt[k] && g.t - c.doneAt[k] < 8
      if (done) continue
      ctx.fillStyle = 'rgba(90,176,224,0.35)'
      ctx.beginPath()
      ctx.ellipse(f.x, f.y + 20, 70 + Math.sin(g.t * 2) * 6, 30, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#9fd8f0'
      for (let i = 0; i < 10; i++) {
        const ph = (g.t * 1.6 + i / 10) % 1
        const a = -Math.PI / 2 + (i - 5) * 0.18
        ctx.globalAlpha = 1 - ph
        ctx.beginPath()
        ctx.arc(f.x + Math.cos(a) * ph * 60, f.y - 30 + Math.sin(a) * ph * 50 + ph * ph * 60, 4, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
  }
}

/** mũi tên nhỏ quanh chân chỉ tới việc gần nhất còn lại */
function drawTaskArrow(ctx: CanvasRenderingContext2D, viewer: Player) {
  if (viewer.role === 'meo-muop' && !viewer.alive) return
  if (nearTask(viewer)) return
  let best: { x: number; y: number } | null = null
  let bd = Infinity
  for (const t of viewer.tasks) {
    if (t.done) continue
    const s = ALL_SPOTS[t.spotId]
    const d = dist(viewer, s)
    if (d < bd) {
      bd = d
      best = s
    }
  }
  if (!best || bd < 240) return
  const a = Math.atan2(best.y - viewer.y, best.x - viewer.x)
  const r = 58
  ctx.save()
  ctx.translate(viewer.x + Math.cos(a) * r, viewer.y - 18 + Math.sin(a) * r * 0.7)
  ctx.rotate(a)
  ctx.globalAlpha = 0.85
  ctx.fillStyle = '#ffd25e'
  ctx.strokeStyle = '#3a2418'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(14, 0)
  ctx.lineTo(-6, -10)
  ctx.lineTo(-2, 0)
  ctx.lineTo(-6, 10)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

function drawBody(ctx: CanvasRenderingContext2D, g: Game, x: number, y: number, id: number, spr: Sprites) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = 'rgba(30,15,10,0.3)'
  ctx.beginPath()
  ctx.ellipse(0, 4, 40, 12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.save()
  ctx.rotate(-Math.PI / 2)
  ctx.globalAlpha = 0.92
  ctx.drawImage(spr.dog[id], -SPR_FOOT + 6, -SPR_W / 2, SPR_W, SPR_H)
  ctx.restore()
  // sao xoay trên đầu
  for (let i = 0; i < 3; i++) {
    const a = g.t * 3 + (i * Math.PI * 2) / 3
    ctx.fillStyle = '#ffd25e'
    ctx.strokeStyle = '#3a2418'
    ctx.lineWidth = 2
    ctx.beginPath()
    const sx = -30 + Math.cos(a) * 16
    const sy = -20 + Math.sin(a) * 6
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 2.6 : 6
      const aa = (k * Math.PI) / 5 - Math.PI / 2
      ctx.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}

function nameTag(ctx: CanvasRenderingContext2D, g: Game, q: Player, viewer: Player) {
  const ally = isFox(viewer) && isFox(q) && q.id !== viewer.id
  const y = q.y - SPR_FOOT - 14 - (q.alive ? 0 : 10)
  ctx.font = '700 15px "Be Vietnam Pro", system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 4
  ctx.strokeStyle = 'rgba(30,18,24,0.85)'
  ctx.globalAlpha = q.alive ? 1 : 0.6
  // đồng bọn Cáo và chính mình thấy tên thật, người khác thấy tên cái lốt
  const lookId = looksLike(g, q)
  const name = lookId !== q.id && (ally || q.id === viewer.id) ? `${q.name} (lốt ${g.players[lookId].name})` : g.players[lookId].name
  ctx.strokeText(name, q.x, y)
  ctx.fillStyle = ally ? '#ff8a65' : q.id === viewer.id ? '#ffe9a8' : '#ffffff'
  ctx.fillText(name, q.x, y)
  ctx.globalAlpha = 1
}

function progressRing(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.beginPath()
  ctx.arc(x, y, 16, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(30,18,24,0.75)'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x, y, 12, -Math.PI / 2, -Math.PI / 2 + t * Math.PI * 2)
  ctx.strokeStyle = '#ffd25e'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.stroke()
}

/** chế độ nhẹ cho máy yếu: lớp sương vẽ nửa độ phân giải, làm mịn ảnh mức thấp */
let lite = false
export function setRenderLite(v: boolean) {
  lite = v
}
export const renderLite = () => lite

export function render(ctx: CanvasRenderingContext2D, g: Game, cam: Camera, world: HTMLCanvasElement, props: PropSprite[], spr: Sprites, vw: number, vh: number, dpr: number) {
  const viewer = me(g)
  const s = cam.s
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillStyle = '#2a1d2c'
  ctx.fillRect(0, 0, vw * dpr, vh * dpr)
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (vw / 2 - cam.x * s), dpr * (vh / 2 - cam.y * s))
  ctx.imageSmoothingQuality = lite ? 'low' : 'high'

  // nền: chỉ cắt phần đang nhìn thấy
  const vx = cam.x - vw / 2 / s
  const vy = cam.y - vh / 2 / s
  const vwW = vw / s
  const vhW = vh / s
  // cắt khung nguồn nằm gọn trong ảnh nền (Safari không vẽ nếu khung tràn ra ngoài)
  const sx = Math.max(0, vx)
  const sy = Math.max(0, vy)
  const sw = Math.min(world.width, vx + vwW) - sx
  const sh = Math.min(world.height, vy + vhW) - sy
  if (sw > 0 && sh > 0) ctx.drawImage(world, sx, sy, sw, sh, sx, sy, sw, sh)

  // việc của mình: vòng sáng nhấp nháy
  const pulse = (Math.sin(g.t * 5) + 1) / 2
  for (const t of viewer.tasks) {
    if (t.done) continue
    if (viewer.role === 'meo-muop' && !viewer.alive) continue
    const s2 = ALL_SPOTS[t.spotId]
    ctx.beginPath()
    ctx.ellipse(s2.x, s2.y + 6, 30 + pulse * 6, 14 + pulse * 3, 0, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(255,210,94,${0.55 + pulse * 0.45})`
    ctx.lineWidth = 4
    ctx.stroke()
    // mũi tên nhún
    const ay = s2.y - 34 - pulse * 8
    ctx.beginPath()
    ctx.moveTo(s2.x - 9, ay - 10)
    ctx.lineTo(s2.x + 9, ay - 10)
    ctx.lineTo(s2.x, ay)
    ctx.closePath()
    ctx.fillStyle = '#ffd25e'
    ctx.fill()
    ctx.strokeStyle = '#3a2418'
    ctx.lineWidth = 2.5
    ctx.stroke()
  }
  // chuông sáng lên khi đứng gần
  if (canBell(g, viewer)) {
    ctx.beginPath()
    ctx.arc(BELL.x, BELL.y, BELL_RANGE - 20 + pulse * 6, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(255,138,101,${0.5 + pulse * 0.4})`
    ctx.lineWidth = 5
    ctx.stroke()
  }

  // hang Cáo sáng lên cho ai chui được
  if (viewer.alive && ROLES[viewer.role].vents) {
    for (const h of HOLES) {
      if (dist(viewer, h) > 260) continue
      ctx.beginPath()
      ctx.ellipse(h.x, h.y + 3, HOLE_RANGE - 12 + pulse * 5, 28 + pulse * 3, 0, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(255,111,89,${0.45 + pulse * 0.45})`
      ctx.lineWidth = 4
      ctx.stroke()
    }
  }
  // chỗ cần sửa nhấp nháy (cầu dao, van, bếp)
  for (const k of fixNeeded(g)) {
    const f = FIXSPOTS[k]
    ctx.beginPath()
    ctx.arc(f.x, f.y, (k === 'breaker' ? BREAKER_RANGE : FIX_RANGE) - 15 + pulse * 8, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(255,210,94,${0.5 + pulse * 0.5})`
    ctx.lineWidth = 5
    ctx.stroke()
  }
  // bẫy: chỉ phe Cáo thấy
  if (isFox(viewer)) {
    for (const t of g.traps) {
      ctx.save()
      ctx.translate(t.x, t.y)
      ctx.strokeStyle = 'rgba(255,111,89,0.85)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(0, 0, 22, 0, Math.PI * 2)
      ctx.stroke()
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        ctx.beginPath()
        ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14)
        ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24)
        ctx.stroke()
      }
      ctx.restore()
    }
  }
  drawLockedDoors(ctx)
  // máy nghe lén của mình: nhấp nháy giữa phòng
  for (const bug of g.bugs) {
    if (bug.owner !== viewer.id) continue
    const r = roomById(bug.room)
    if (!r) continue
    const bx = r.x + r.w / 2
    const by = r.y + 34
    const blink = Math.sin(g.t * 6) > 0
    ctx.fillStyle = '#3f3570'
    ctx.strokeStyle = '#2a1d27'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.roundRect(bx - 14, by - 9, 28, 18, 5)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(bx + 8, by - 9)
    ctx.lineTo(bx + 14, by - 22)
    ctx.stroke()
    ctx.fillStyle = blink ? '#ff6f59' : '#7a3a3a'
    ctx.beginPath()
    ctx.arc(bx - 5, by, 4, 0, Math.PI * 2)
    ctx.fill()
  }
  if (g.phase === 'play' && viewer.tasks.some((t) => !t.done)) drawTaskArrow(ctx, viewer)

  // xác
  for (const b of g.bodies) {
    if (viewer.alive && (dist(viewer, b) > visionOf(viewer, g) + 40 || !sees(g, viewer, b))) continue
    drawBody(ctx, g, b.x, b.y, b.id, spr)
  }

  // đồ đạc + nhân vật xếp chung theo chiều sâu
  type Item = { y: number; draw: () => void }
  const items: Item[] = []
  for (const pr of props) {
    if (pr.x > vx + vwW || pr.y > vy + vhW || pr.x + pr.img.width < vx || pr.y + pr.img.height < vy) continue
    items.push({ y: pr.sortY, draw: () => ctx.drawImage(pr.img, pr.x, pr.y) })
  }
  const shown = g.players.filter((q) => canSee(g, viewer, q))
  for (const q of shown) items.push({ y: q.y, draw: () => drawChar(ctx, g, q, spr) })
  items.sort((a, b) => a.y - b.y)
  for (const it of items) it.draw()

  drawCrisis(ctx, g)
  drawPuffs(ctx, g.t)
  drawSlashes(ctx, g.t)

  // tán cây
  for (const c of CANOPIES) {
    if (c.x + c.r < vx || c.x - c.r > vx + vwW || c.y + c.r < vy || c.y - c.r > vy + vhW) continue
    const img = canopySprite(c.r, c.kind)
    const under = Math.hypot(viewer.x - c.x, viewer.y - c.y) < c.r
    ctx.globalAlpha = under ? 0.38 : 0.97
    ctx.drawImage(img, c.x - img.width / 2, c.y - img.height / 2)
  }
  ctx.globalAlpha = 1

  for (const q of shown) {
    nameTag(ctx, g, q, viewer)
    if (q.working && q.id === viewer.id) {
      const spot = ALL_SPOTS[q.working.spotId]
      progressRing(ctx, q.x, q.y - SPR_FOOT - 40, Math.min(1, q.working.t / spot.dur))
    }
  }

  // sương tối ngoài tầm nhìn (hồn ma thì thấy hết)
  if (viewer.alive) {
    // mép sương vốn mờ nên máy yếu vẽ nửa độ phân giải cũng không thấy khác
    const fd = lite ? dpr * 0.5 : dpr
    const W = Math.ceil(vw * fd)
    const H = Math.ceil(vh * fd)
    if (fog.width !== W || fog.height !== H) {
      fog.width = W
      fog.height = H
    }
    const f = fog.getContext('2d')!
    f.globalCompositeOperation = 'source-over'
    f.clearRect(0, 0, W, H)
    f.fillStyle = g.blackout ? 'rgba(8,6,18,0.94)' : 'rgba(22,14,34,0.86)'
    f.fillRect(0, 0, W, H)
    const eye = { x: viewer.x, y: viewer.y - 14 }
    const toScr = (x: number, y: number): [number, number] => [fd * (vw / 2 + (x - cam.x) * s), fd * (vh / 2 + (y - cam.y) * s)]
    const [px, py] = toScr(eye.x, eye.y)
    const vis = visionOf(viewer, g)
    const R = vis * s * fd
    const grad = f.createRadialGradient(px, py, R * 0.55, px, py, R)
    grad.addColorStop(0, 'rgba(0,0,0,1)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    f.globalCompositeOperation = 'destination-out'
    f.fillStyle = grad
    // vùng nhìn thấy bị tường chắn
    const poly = visibilityPolygon(eye, vis)
    f.beginPath()
    poly.forEach((v, i) => {
      // đẩy mép ra 26px để thấy được mặt tường
      const dx = v.x - eye.x
      const dy = v.y - eye.y
      const d = Math.hypot(dx, dy) || 1
      const k = Math.min(vis, d + 26) / d
      const [x, y] = toScr(eye.x + dx * k, eye.y + dy * k)
      if (i) f.lineTo(x, y)
      else f.moveTo(x, y)
    })
    f.closePath()
    f.fill()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(fog, 0, 0, W, H, 0, 0, W * (dpr / fd), H * (dpr / fd))
  } else {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = 'rgba(60,70,120,0.18)'
    ctx.fillRect(0, 0, vw * dpr, vh * dpr)
  }
}

export function roleOf(p: Player) {
  return ROLES[p.role]
}
