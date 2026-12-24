import { WORLD_W, WORLD_H, blocked, onMapChange } from './map'
import type { Vec } from './types'

/* Lưới tìm đường cho bot: ô 40 đơn vị, A* 8 hướng, rồi bỏ bớt điểm thừa. */

const CELL = 40
let GW = 0
let GH = 0
let solid = new Uint8Array(0)
let g = new Float32Array(0)
let f = new Float32Array(0)
let came = new Int32Array(0)
let state = new Uint8Array(0) // 0 chưa xét, 1 đang mở, 2 đã đóng
/** dựng lại lưới khi đổi bản đồ */
function buildGrid() {
  GW = Math.ceil(WORLD_W / CELL)
  GH = Math.ceil(WORLD_H / CELL)
  solid = new Uint8Array(GW * GH)
  g = new Float32Array(GW * GH)
  f = new Float32Array(GW * GH)
  came = new Int32Array(GW * GH)
  state = new Uint8Array(GW * GH)
  for (let gy = 0; gy < GH; gy++) {
    for (let gx = 0; gx < GW; gx++) {
      solid[gy * GW + gx] = blocked(gx * CELL + CELL / 2, gy * CELL + CELL / 2) ? 1 : 0
    }
  }
}
buildGrid()
onMapChange(buildGrid)

/** khoá / mở cửa: tính lại các ô quanh khe cửa */
export function refreshArea(r: { x: number; y: number; w: number; h: number }) {
  const pad = 60
  const x0 = Math.max(0, Math.floor((r.x - pad) / CELL))
  const x1 = Math.min(GW - 1, Math.floor((r.x + r.w + pad) / CELL))
  const y0 = Math.max(0, Math.floor((r.y - pad) / CELL))
  const y1 = Math.min(GH - 1, Math.floor((r.y + r.h + pad) / CELL))
  for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) solid[gy * GW + gx] = blocked(gx * CELL + CELL / 2, gy * CELL + CELL / 2) ? 1 : 0
}

const toCell = (v: number, max: number) => Math.max(0, Math.min(max - 1, Math.floor(v / CELL)))

function nearestFree(gx: number, gy: number): [number, number] {
  if (!solid[gy * GW + gx]) return [gx, gy]
  for (let r = 1; r < 8; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const x = gx + dx
        const y = gy + dy
        if (x >= 0 && y >= 0 && x < GW && y < GH && !solid[y * GW + x]) return [x, y]
      }
    }
  }
  return [gx, gy]
}

/** Đi thẳng được giữa hai điểm không (lấy mẫu dọc đường) */
export function clearLine(a: Vec, b: Vec) {
  const d = Math.hypot(b.x - a.x, b.y - a.y)
  const steps = Math.ceil(d / 14)
  for (let i = 1; i < steps; i++) {
    const t = i / steps
    if (blocked(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 20)) return false
  }
  return true
}


export function findPath(from: Vec, to: Vec): Vec[] {
  if (clearLine(from, to)) return [to]
  const [sx, sy] = nearestFree(toCell(from.x, GW), toCell(from.y, GH))
  const [tx, ty] = nearestFree(toCell(to.x, GW), toCell(to.y, GH))
  const start = sy * GW + sx
  const goal = ty * GW + tx
  state.fill(0)
  const open: number[] = [start]
  g[start] = 0
  f[start] = Math.hypot(tx - sx, ty - sy)
  came[start] = -1
  state[start] = 1
  let found = false
  let guard = 0
  while (open.length && guard++ < 15000) {
    let bi = 0
    for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i
    const cur = open[bi]
    open[bi] = open[open.length - 1]
    open.pop()
    if (cur === goal) {
      found = true
      break
    }
    state[cur] = 2
    const cx = cur % GW
    const cy = (cur / GW) | 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue
        const nx = cx + dx
        const ny = cy + dy
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue
        const ni = ny * GW + nx
        if (solid[ni] || state[ni] === 2) continue
        // không cắt góc qua ô đặc
        if (dx && dy && (solid[cy * GW + nx] || solid[ny * GW + cx])) continue
        const ng = g[cur] + (dx && dy ? 1.414 : 1)
        if (state[ni] !== 1 || ng < g[ni]) {
          g[ni] = ng
          f[ni] = ng + Math.hypot(tx - nx, ty - ny)
          came[ni] = cur
          if (state[ni] !== 1) {
            state[ni] = 1
            open.push(ni)
          }
        }
      }
    }
  }
  if (!found) return [to]
  const cells: Vec[] = []
  for (let c = goal; c !== -1; c = came[c]) cells.push({ x: (c % GW) * CELL + CELL / 2, y: ((c / GW) | 0) * CELL + CELL / 2 })
  cells.reverse()
  cells.push(to)
  // bỏ điểm thừa: nhảy xa nhất có thể theo đường thẳng
  const out: Vec[] = []
  let anchor = from
  let i = 0
  while (i < cells.length) {
    let j = cells.length - 1
    while (j > i && !clearLine(anchor, cells[j])) j--
    out.push(cells[j])
    anchor = cells[j]
    i = j + 1
  }
  return out
}
