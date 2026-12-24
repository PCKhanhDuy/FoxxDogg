import { WALLS, lockedDoors, lockedRects, onMapChange } from './map'
import type { Vec } from './types'

/* Tầm nhìn bị tường chắn: kiểm tra đường ngắm + dựng đa giác vùng nhìn thấy. */

interface Seg {
  ax: number
  ay: number
  bx: number
  by: number
  // khung bao để lọc nhanh
  minx: number
  miny: number
  maxx: number
  maxy: number
}

function rectSegs(r: { x: number; y: number; w: number; h: number }, out: Seg[]) {
  const pts: [number, number][] = [
    [r.x, r.y],
    [r.x + r.w, r.y],
    [r.x + r.w, r.y + r.h],
    [r.x, r.y + r.h],
  ]
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = pts[i]
    const [bx, by] = pts[(i + 1) % 4]
    out.push({ ax, ay, bx, by, minx: Math.min(ax, bx), miny: Math.min(ay, by), maxx: Math.max(ax, bx), maxy: Math.max(ay, by) })
  }
}
const SEGS: Seg[] = []
/** tường + cửa đang khoá (cửa đóng thì chắn mắt) */
let doorKey = ''
let ALL: Seg[] = SEGS
function buildSegs() {
  SEGS.length = 0
  for (const r of WALLS) rectSegs(r, SEGS)
  doorKey = ''
  ALL = SEGS
}
buildSegs()
onMapChange(buildSegs)
function segs() {
  const key = [...lockedDoors].sort().join(',')
  if (key !== doorKey) {
    doorKey = key
    ALL = SEGS.slice()
    for (const r of lockedRects()) rectSegs(r, ALL)
  }
  return ALL
}

function cross(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number) {
  // đoạn AB cắt đoạn CD?
  const d1x = bx - ax
  const d1y = by - ay
  const d2x = dx - cx
  const d2y = dy - cy
  const den = d1x * d2y - d1y * d2x
  if (Math.abs(den) < 1e-9) return false
  const t = ((cx - ax) * d2y - (cy - ay) * d2x) / den
  const u = ((cx - ax) * d1y - (cy - ay) * d1x) / den
  return t > 0.0001 && t < 0.9999 && u >= 0 && u <= 1
}

/** Hai điểm có nhìn thấy nhau không (chỉ tường chắn, đồ đạc không chắn) */
export function lineOfSight(a: Vec, b: Vec) {
  const minx = Math.min(a.x, b.x)
  const maxx = Math.max(a.x, b.x)
  const miny = Math.min(a.y, b.y)
  const maxy = Math.max(a.y, b.y)
  for (const s of segs()) {
    if (s.maxx < minx || s.minx > maxx || s.maxy < miny || s.miny > maxy) continue
    if (cross(a.x, a.y, b.x, b.y, s.ax, s.ay, s.bx, s.by)) return false
  }
  return true
}

/** Khoảng cách tia đầu tiên chạm tường */
function castRay(ox: number, oy: number, dx: number, dy: number, maxD: number, segs: Seg[]) {
  let best = maxD
  for (const s of segs) {
    const ex = s.bx - s.ax
    const ey = s.by - s.ay
    const den = dx * ey - dy * ex
    if (Math.abs(den) < 1e-9) continue
    const t = ((s.ax - ox) * ey - (s.ay - oy) * ex) / den
    const u = ((s.ax - ox) * dy - (s.ay - oy) * dx) / den
    if (t > 0 && t < best && u >= 0 && u <= 1) best = t
  }
  return best
}

/** Đa giác vùng nhìn thấy quanh điểm o, bán kính R */
export function visibilityPolygon(o: Vec, R: number): Vec[] {
  const near = segs().filter((s) => s.maxx > o.x - R && s.minx < o.x + R && s.maxy > o.y - R && s.miny < o.y + R)
  const angles: number[] = []
  const N = 72
  for (let i = 0; i < N; i++) angles.push((i / N) * Math.PI * 2)
  for (const s of near) {
    for (const [x, y] of [
      [s.ax, s.ay],
      [s.bx, s.by],
    ]) {
      if (Math.hypot(x - o.x, y - o.y) > R * 1.05) continue
      const T = Math.PI * 2
      const a = (Math.atan2(y - o.y, x - o.x) + T) % T // cùng khoảng 0…2π với tia đều, kẻo đa giác gập thành vệt tối
      angles.push(a - 0.0008, a, a + 0.0008)
    }
  }
  angles.sort((a, b) => a - b)
  const out: Vec[] = []
  for (const a of angles) {
    const dx = Math.cos(a)
    const dy = Math.sin(a)
    const d = castRay(o.x, o.y, dx, dy, R, near)
    out.push({ x: o.x + dx * d, y: o.y + dy * d })
  }
  return out
}
