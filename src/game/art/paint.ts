/* Bộ cọ chung cho bản đồ: viền nâu đậm như nhân vật, đổ bóng mềm, khối 3/4 hai tông. */

export const INK = '#3a2418'
export type C = CanvasRenderingContext2D

export function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cache = new Map<string, [number, number, number]>()
function rgb(c: string): [number, number, number] {
  const hit = cache.get(c)
  if (hit) return hit
  let h = c.replace('#', '')
  if (h.length === 3) h = h.replace(/./g, (m) => m + m)
  const v: [number, number, number] = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
  cache.set(c, v)
  return v
}
const hx = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')
/** trộn hai màu hex */
export function mix(a: string, b: string, t: number) {
  const A = rgb(a)
  const B = rgb(b)
  return '#' + hx(A[0] + (B[0] - A[0]) * t) + hx(A[1] + (B[1] - A[1]) * t) + hx(A[2] + (B[2] - A[2]) * t)
}
/** tối đi (ngả nâu tím ấm, không ngả đen xám) */
export const dk = (c: string, t = 0.22) => mix(c, '#2b1620', t)
/** sáng lên (ngả kem) */
export const lt = (c: string, t = 0.25) => mix(c, '#fffaf0', t)
export const rgba = (c: string, a: number) => {
  const [r, g, b] = rgb(c)
  return `rgba(${r},${g},${b},${a})`
}

export function rr(ctx: C, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)))
}
export function circle(ctx: C, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2)
}
export function ell(ctx: C, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath()
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2)
}
export function fs(ctx: C, fill: string, lw = 3, stroke = INK) {
  ctx.fillStyle = fill
  ctx.fill()
  if (lw > 0) {
    ctx.lineWidth = lw
    ctx.strokeStyle = stroke
    ctx.stroke()
  }
}
export function line(ctx: C, pts: number[], color: string, lw: number) {
  ctx.beginPath()
  ctx.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1])
  ctx.strokeStyle = color
  ctx.lineWidth = lw
  ctx.stroke()
}

/** bóng mềm dưới vật: vẽ hình ra xa rồi kéo bóng về (chạy được cả Safari, không cần ctx.filter) */
export function softShadow(ctx: C, path: () => void, blur = 12, alpha = 0.3) {
  ctx.save()
  const m = ctx.getTransform()
  ctx.shadowColor = `rgba(38,18,26,${alpha})`
  ctx.shadowBlur = blur * Math.hypot(m.a, m.b)
  ctx.shadowOffsetX = 20000 * m.a
  ctx.shadowOffsetY = 20000 * m.b
  ctx.translate(-20000, 0)
  path()
  ctx.fillStyle = '#000'
  ctx.fill()
  ctx.restore()
}

/** viền sáng mép trên–trái + tối mép dưới–phải bên trong hình vừa tạo (gọi sau khi đã vẽ path) */
export function bevel(ctx: C, x: number, y: number, w: number, h: number, r: number, base: string, k = 1) {
  ctx.save()
  rr(ctx, x, y, w, h, r)
  ctx.clip()
  rr(ctx, x + 3, y + 3, w + 30, h + 30, r)
  ctx.strokeStyle = rgba(lt(base, 0.55), 0.85 * k)
  ctx.lineWidth = 3
  ctx.stroke()
  rr(ctx, x - 30, y - 30, w + 27, h + 27, r)
  ctx.strokeStyle = rgba(dk(base, 0.3), 0.55 * k)
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.restore()
}

export interface BlockOpt {
  r?: number
  side?: string
  /** không đổ bóng (vật nằm trên vật khác) */
  noShadow?: boolean
  lw?: number
}

/** Khối 3/4: chân chiếm [x,y,w,h] trên sàn, mặt trên nâng `lift`, mặt trước cao `lift` */
export function block(ctx: C, x: number, y: number, w: number, h: number, lift: number, top: string, o: BlockOpt = {}) {
  const r = o.r ?? 8
  const lw = o.lw ?? 3
  const side = o.side ?? dk(top, 0.3)
  if (!o.noShadow) {
    softShadow(ctx, () => rr(ctx, x + 3, y + 5, w, h, r), 10, 0.34)
    softShadow(ctx, () => rr(ctx, x - 2, y + h - 10, w + 10, 14, 7), 6, 0.3)
  }
  if (lift > 0) {
    rr(ctx, x, y + h - lift - r, w, lift + r, r)
    fs(ctx, side, lw)
    // đáy tối + mép sáng ngay dưới mặt trên
    ctx.save()
    rr(ctx, x, y + h - lift - r, w, lift + r, r)
    ctx.clip()
    ctx.fillStyle = rgba(dk(side, 0.35), 0.6)
    ctx.fillRect(x, y + h - Math.min(7, lift * 0.3), w, 8)
    ctx.fillStyle = rgba(lt(side, 0.3), 0.5)
    ctx.fillRect(x + 4, y + h - lift + 1, 5, lift - 8)
    ctx.restore()
    rr(ctx, x, y + h - lift - r, w, lift + r, r)
    ctx.strokeStyle = INK
    ctx.lineWidth = lw
    ctx.stroke()
  }
  rr(ctx, x, y - lift, w, h, r)
  fs(ctx, top, lw)
  bevel(ctx, x, y - lift, w, h, r, top)
  rr(ctx, x, y - lift, w, h, r)
  ctx.strokeStyle = INK
  ctx.lineWidth = lw
  ctx.stroke()
}

/** vệt bóng loáng nhỏ */
export function shine(ctx: C, x: number, y: number, w: number, h: number, a = 0.35) {
  ctx.fillStyle = `rgba(255,255,255,${a})`
  rr(ctx, x, y, w, h, Math.min(w, h) / 2)
  ctx.fill()
}

/** ô có viền: rr + fs + bevel */
export function panel(ctx: C, x: number, y: number, w: number, h: number, r: number, fill: string, lw = 2.5) {
  rr(ctx, x, y, w, h, r)
  fs(ctx, fill, lw)
  bevel(ctx, x, y, w, h, r, fill, 0.8)
  rr(ctx, x, y, w, h, r)
  ctx.strokeStyle = INK
  ctx.lineWidth = lw
  ctx.stroke()
}

export const FONT = '"Be Vietnam Pro", system-ui, sans-serif'
