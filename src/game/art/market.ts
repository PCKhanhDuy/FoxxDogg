import type { Circle, CircleKind, Prop } from '../maps/kit'
import { FONT, INK, block, circle, dk, ell, fs, line, lt, rgba, rr, shine, softShadow, type C } from './paint'
import { stool, table, tall } from './furniture'

/* Đồ đạc bản đồ Chợ Quê: sạp, thau cá, mẹt rau, kẻng, miếu, ghe… cùng bộ cọ với các bản đồ khác. */

const BAMBOO = '#d9b26a'
const BAMBOO_D = '#a8793e'
const ALU = '#c9d2d6'
const SAP = '#b98454'

/* ===================== MẢNH GHÉP ===================== */

/** sạp gỗ có chân, mặt ván ghép dọc theo chiều dài */
function sap(ctx: C, x: number, y: number, w: number, h: number, L: number, wood = SAP) {
  const ty = table(ctx, x, y, w, h, L, wood, 5)
  ctx.save()
  rr(ctx, x, ty, w, h, 5)
  ctx.clip()
  const n = Math.max(3, Math.round(h / 22))
  for (let k = 1; k < n; k++) line(ctx, [x + 2, ty + (h / n) * k, x + w - 2, ty + (h / n) * k], rgba(dk(wood, 0.45), 0.55), 1.6)
  for (let k = 0; k < n; k++) line(ctx, [x + 6, ty + (h / n) * k + 3, x + w - 6, ty + (h / n) * k + 3], rgba(lt(wood, 0.5), 0.35), 1.2)
  ctx.restore()
  rr(ctx, x, ty, w, h, 5)
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.stroke()
  return ty
}

/** quầy ốp gạch men (hàng cá, hàng thịt) */
function tiledCounter(ctx: C, x: number, y: number, w: number, h: number, L: number) {
  block(ctx, x, y, w, h, L, '#eef4f4', { r: 5, side: '#d3e2e6' })
  const fy = y + h - L
  ctx.save()
  rr(ctx, x, fy - 2, w, L + 2, 5)
  ctx.clip()
  for (let xx = x + 22; xx < x + w; xx += 22) line(ctx, [xx, fy, xx, y + h], 'rgba(110,150,165,0.45)', 1.3)
  line(ctx, [x, fy + L / 2, x + w, fy + L / 2], 'rgba(110,150,165,0.45)', 1.3)
  ctx.fillStyle = '#4d8cc4'
  ctx.fillRect(x, fy + 5, w, 5)
  ctx.restore()
  // mép inox mặt quầy
  rr(ctx, x, y - L, w, h, 5)
  ctx.strokeStyle = '#9fb3ba'
  ctx.lineWidth = 2
  ctx.stroke()
  rr(ctx, x, y - L, w, h, 5)
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.stroke()
  return y - L
}

/** mẹt tre tròn dẹt */
function met(ctx: C, cx: number, cy: number, rx: number, ry: number, shadow = true) {
  if (shadow) softShadow(ctx, () => ell(ctx, cx + 2, cy + 4, rx, ry), 5, 0.35)
  ell(ctx, cx, cy, rx, ry)
  fs(ctx, BAMBOO, 2.5)
  ctx.save()
  ell(ctx, cx, cy, rx, ry)
  ctx.clip()
  for (let k = -rx * 2; k < rx * 2; k += 6) {
    line(ctx, [cx + k, cy - ry, cx + k + ry, cy + ry], 'rgba(140,95,40,0.35)', 1.2)
    line(ctx, [cx + k, cy + ry, cx + k + ry, cy - ry], 'rgba(255,235,190,0.3)', 1.2)
  }
  ctx.restore()
  ell(ctx, cx, cy, rx - 3, ry - 3)
  ctx.strokeStyle = BAMBOO_D
  ctx.lineWidth = 3
  ctx.stroke()
  ell(ctx, cx, cy, rx, ry)
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.5
  ctx.stroke()
}

/** thúng / sọt tre tròn có thành (nhìn chéo) */
function thung(ctx: C, cx: number, cy: number, r: number, depth = 16, fill?: (cx: number, cy: number, rx: number, ry: number) => void) {
  softShadow(ctx, () => ell(ctx, cx + 2, cy + depth * 0.5 + 4, r, r * 0.55), 6, 0.36)
  const ry = r * 0.55
  ctx.beginPath()
  ctx.ellipse(cx, cy, r, ry, 0, Math.PI, 0, true)
  ctx.lineTo(cx + r * 0.9, cy + depth)
  ctx.ellipse(cx, cy + depth, r * 0.9, ry * 0.9, 0, 0, Math.PI)
  ctx.closePath()
  fs(ctx, '#c99a50', 2.5)
  ctx.save()
  ctx.clip()
  for (let k = -r; k < r; k += 5) line(ctx, [cx + k, cy, cx + k * 0.9, cy + depth + ry], 'rgba(110,70,30,0.4)', 1.3)
  ctx.fillStyle = 'rgba(80,45,20,0.2)'
  ctx.fillRect(cx + r * 0.3, cy - ry, r, depth + ry * 2)
  ctx.restore()
  ell(ctx, cx, cy, r, ry)
  fs(ctx, '#8a6234', 2.5)
  if (fill) fill(cx, cy - 1, r - 4, ry - 3)
  ctx.beginPath()
  ctx.ellipse(cx, cy, r, ry, 0, 0, Math.PI * 2)
  ctx.strokeStyle = BAMBOO_D
  ctx.lineWidth = 3.5
  ctx.stroke()
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.stroke()
}

/** đống rau lá xanh trong vùng elip */
function greens(ctx: C, cx: number, cy: number, rx: number, ry: number, R: () => number, base = '#5fae4a') {
  const n = Math.round((rx * ry) / 26) + 6
  const pts: [number, number, number][] = []
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2
    const d = Math.sqrt(R())
    pts.push([cx + Math.cos(a) * rx * d * 0.85, cy + Math.sin(a) * ry * d * 0.8, R() * Math.PI])
  }
  pts.sort((a, b) => a[1] - b[1])
  for (const [px, py, rot] of pts) {
    ell(ctx, px, py, 9, 5, rot)
    fs(ctx, R() < 0.5 ? base : R() < 0.5 ? lt(base, 0.25) : dk(base, 0.15), 1.4)
    line(ctx, [px - Math.cos(rot) * 6, py - Math.sin(rot) * 6, px + Math.cos(rot) * 6, py + Math.sin(rot) * 6], rgba(lt(base, 0.6), 0.7), 1)
  }
}

/** đống quả tròn (cà chua, chanh, cam…) */
function balls(ctx: C, cx: number, cy: number, rx: number, ry: number, R: () => number, r: number, cols: string[], stem = '#4f7a2a') {
  const pts: [number, number][] = []
  const n = Math.max(3, Math.round((rx * ry) / (r * r * 1.1)))
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2
    const d = Math.sqrt(R())
    pts.push([cx + Math.cos(a) * (rx - r * 0.6) * d, cy + Math.sin(a) * (ry - r * 0.5) * d])
  }
  pts.sort((a, b) => a[1] - b[1])
  for (const [px, py] of pts) {
    const c = cols[Math.floor(R() * cols.length)]
    circle(ctx, px, py, r)
    fs(ctx, c, 1.6)
    circle(ctx, px + r * 0.25, py + r * 0.25, r * 0.7)
    ctx.fillStyle = rgba(dk(c, 0.25), 0.35)
    ctx.fill()
    circle(ctx, px - r * 0.35, py - r * 0.35, r * 0.3)
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fill()
    if (stem) line(ctx, [px - 1, py - r + 1, px + 2, py - r - 2], stem, 1.6)
  }
}

/** ớt đỏ */
function chilis(ctx: C, cx: number, cy: number, rx: number, ry: number, R: () => number) {
  for (let i = 0; i < Math.round(rx * ry / 18); i++) {
    const px = cx + (R() - 0.5) * rx * 1.6
    const py = cy + (R() - 0.5) * ry * 1.5
    const a = R() * Math.PI
    ctx.save()
    ctx.translate(px, py)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(-7, -1.5)
    ctx.quadraticCurveTo(2, -3.5, 8, 1)
    ctx.quadraticCurveTo(2, 2.5, -7, 1.5)
    ctx.closePath()
    fs(ctx, R() < 0.8 ? '#d9342a' : '#6fae3a', 1)
    line(ctx, [-7, 0, -10, -1], '#4f7a2a', 1.5)
    ctx.restore()
  }
}

/** con cá nằm (nhìn từ trên) */
function fish(ctx: C, x: number, y: number, len: number, rot: number, col: string, belly = '#e8eef0') {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  const h = len * 0.17
  ctx.beginPath()
  ctx.moveTo(-len / 2 + 2, 0)
  ctx.lineTo(-len / 2 - len * 0.14, -h * 0.9)
  ctx.lineTo(-len / 2 - len * 0.1, 0)
  ctx.lineTo(-len / 2 - len * 0.14, h * 0.9)
  ctx.closePath()
  fs(ctx, dk(col, 0.1), 1.4)
  ctx.beginPath()
  ctx.moveTo(len / 2, 0)
  ctx.bezierCurveTo(len * 0.36, -h * 1.3, -len * 0.3, -h * 1.1, -len / 2 + 2, 0)
  ctx.bezierCurveTo(-len * 0.3, h * 1.1, len * 0.36, h * 1.3, len / 2, 0)
  ctx.closePath()
  fs(ctx, col, 1.6)
  ctx.save()
  ctx.clip()
  ctx.fillStyle = belly
  ctx.fillRect(-len, h * 0.15, len * 2, h * 2)
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.fillRect(-len * 0.3, -h * 0.7, len * 0.6, h * 0.25)
  ctx.restore()
  ctx.beginPath()
  ctx.arc(len * 0.28, 0, h * 0.85, -1.1, 1.1)
  ctx.strokeStyle = rgba(dk(col, 0.4), 0.6)
  ctx.lineWidth = 1.2
  ctx.stroke()
  circle(ctx, len * 0.36, -h * 0.25, Math.max(1.6, h * 0.28))
  fs(ctx, '#ffffff', 1)
  circle(ctx, len * 0.37, -h * 0.25, Math.max(0.8, h * 0.14))
  ctx.fillStyle = INK
  ctx.fill()
  ctx.restore()
}

/** hũ sành / lọ thuỷ tinh có nắp */
function jar(ctx: C, cx: number, by: number, r: number, hh: number, body: string, lid: string, label?: string) {
  softShadow(ctx, () => ell(ctx, cx + 2, by + 2, r, r * 0.4), 4, 0.35)
  ctx.beginPath()
  ctx.moveTo(cx - r * 0.7, by - hh)
  ctx.quadraticCurveTo(cx - r * 1.1, by - hh * 0.6, cx - r, by - hh * 0.2)
  ctx.quadraticCurveTo(cx - r * 0.9, by + r * 0.3, cx, by + r * 0.3)
  ctx.quadraticCurveTo(cx + r * 0.9, by + r * 0.3, cx + r, by - hh * 0.2)
  ctx.quadraticCurveTo(cx + r * 1.1, by - hh * 0.6, cx + r * 0.7, by - hh)
  ctx.closePath()
  fs(ctx, body, 2)
  ctx.save()
  ctx.clip()
  ctx.fillStyle = rgba(dk(body, 0.4), 0.35)
  ctx.fillRect(cx + r * 0.25, by - hh - 4, r, hh + r)
  ctx.restore()
  shine(ctx, cx - r * 0.65, by - hh * 0.75, 3, hh * 0.45, 0.5)
  if (label) {
    rr(ctx, cx - r * 0.6, by - hh * 0.55, r * 1.2, hh * 0.34, 2)
    fs(ctx, label, 1.2)
  }
  ell(ctx, cx, by - hh, r * 0.74, r * 0.3)
  fs(ctx, lid, 2)
  ell(ctx, cx, by - hh - 3, r * 0.4, r * 0.17)
  fs(ctx, lt(lid, 0.2), 1.5)
}

/** bao đứng mở miệng chứa hạt */
function openSack(ctx: C, cx: number, by: number, r: number, hh: number, grain: string, R: () => number, sack = '#efe3c6') {
  softShadow(ctx, () => ell(ctx, cx + 2, by + 3, r + 2, r * 0.45), 5, 0.35)
  ctx.beginPath()
  ctx.moveTo(cx - r, by - hh)
  ctx.quadraticCurveTo(cx - r - 5, by - hh * 0.4, cx - r + 2, by)
  ctx.quadraticCurveTo(cx, by + 6, cx + r - 2, by)
  ctx.quadraticCurveTo(cx + r + 5, by - hh * 0.4, cx + r, by - hh)
  ctx.closePath()
  fs(ctx, sack, 2.2)
  ctx.save()
  ctx.clip()
  for (let yy = by - hh; yy < by + 6; yy += 4) line(ctx, [cx - r - 6, yy, cx + r + 6, yy], 'rgba(150,120,70,0.25)', 1)
  ctx.fillStyle = 'rgba(120,90,50,0.2)'
  ctx.fillRect(cx + r * 0.3, by - hh, r, hh + 8)
  ctx.restore()
  // miệng bao cuộn
  ell(ctx, cx, by - hh, r + 3, r * 0.42)
  fs(ctx, lt(sack, 0.1), 2.2)
  ell(ctx, cx, by - hh + 1, r - 2, r * 0.32)
  fs(ctx, grain, 1.5)
  for (let i = 0; i < 14; i++) {
    const a = R() * Math.PI * 2
    const d = Math.sqrt(R())
    circle(ctx, cx + Math.cos(a) * (r - 5) * d, by - hh + 1 + Math.sin(a) * (r * 0.3 - 2) * d, 1.3)
    ctx.fillStyle = R() < 0.5 ? rgba(dk(grain, 0.3), 0.7) : rgba(lt(grain, 0.4), 0.8)
    ctx.fill()
  }
}

/** bảng giá nhỏ cắm trên hàng: khung gỗ, chữ phấn */
function priceTag(ctx: C, x: number, y: number, t: string, bg = '#2f4a3e') {
  ctx.font = `800 10px ${FONT}`
  const w = ctx.measureText(t).width + 10
  line(ctx, [x, y + 6, x, y + 18], '#7a4f2c', 2.5)
  rr(ctx, x - w / 2, y - 8, w, 15, 2)
  fs(ctx, bg, 1.6)
  ctx.fillStyle = '#fffaf0'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(t, x, y)
}

/** bảng hiệu đứng sau quầy */
function sign(ctx: C, cx: number, y: number, t: string, bg: string, fg = '#fffaf0') {
  ctx.font = `800 12px ${FONT}`
  const w = ctx.measureText(t).width + 18
  for (const s of [-1, 1]) line(ctx, [cx + s * (w / 2 - 6), y + 8, cx + s * (w / 2 - 6), y + 26], INK, 3)
  softShadow(ctx, () => rr(ctx, cx - w / 2, y - 9, w, 19, 3), 4, 0.3)
  rr(ctx, cx - w / 2, y - 10, w, 20, 3)
  fs(ctx, bg, 2.2)
  rr(ctx, cx - w / 2 + 3, y - 7, w - 6, 14, 2)
  ctx.strokeStyle = rgba(lt(bg, 0.5), 0.7)
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.fillStyle = fg
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(t, cx, y + 0.5)
}

/** nón lá nằm (nhìn từ trên) */
function nonLa(ctx: C, cx: number, cy: number, r: number) {
  softShadow(ctx, () => ell(ctx, cx + 2, cy + 3, r, r * 0.62), 5, 0.35)
  ell(ctx, cx, cy, r, r * 0.62)
  fs(ctx, '#f1dfae', 2.2)
  for (let k = 1; k < 4; k++) {
    ell(ctx, cx - k * 0.6, cy - k * 1.6, r * (1 - k * 0.24), r * 0.62 * (1 - k * 0.24))
    ctx.strokeStyle = 'rgba(160,120,60,0.55)'
    ctx.lineWidth = 1.2
    ctx.stroke()
  }
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) line(ctx, [cx - 2, cy - 5, cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.58], 'rgba(170,130,70,0.35)', 1)
  circle(ctx, cx - 2, cy - 5, 2.5)
  ctx.fillStyle = '#e8cf8a'
  ctx.fill()
  ell(ctx, cx - r * 0.35, cy - r * 0.2, r * 0.3, r * 0.12, -0.4)
  ctx.fillStyle = 'rgba(255,255,255,0.4)'
  ctx.fill()
}

/** ghế nhựa đẩu thấp */
function plasticStool(ctx: C, cx: number, cy: number, c: string) {
  softShadow(ctx, () => ell(ctx, cx + 2, cy + 3, 15, 8), 5, 0.35)
  ctx.beginPath()
  ctx.moveTo(cx - 14, cy - 14)
  ctx.lineTo(cx + 14, cy - 14)
  ctx.lineTo(cx + 12, cy + 2)
  ctx.lineTo(cx - 12, cy + 2)
  ctx.closePath()
  fs(ctx, dk(c, 0.25), 2.2)
  ctx.save()
  ctx.clip()
  ctx.fillStyle = rgba(dk(c, 0.5), 0.6)
  ctx.fillRect(cx - 5, cy - 8, 10, 12)
  ctx.restore()
  rr(ctx, cx - 15, cy - 22, 30, 14, 6)
  fs(ctx, c, 2.2)
  ell(ctx, cx, cy - 15, 4, 2)
  ctx.fillStyle = rgba(dk(c, 0.4), 0.8)
  ctx.fill()
  shine(ctx, cx - 10, cy - 20, 10, 3, 0.45)
}

/** ly trà đá */
function iceTea(ctx: C, x: number, y: number) {
  rr(ctx, x - 6, y - 14, 12, 16, 3)
  fs(ctx, 'rgba(210,235,240,0.9)', 1.6)
  rr(ctx, x - 4.5, y - 9, 9, 10, 2)
  ctx.fillStyle = '#d99a4a'
  ctx.fill()
  rr(ctx, x - 3, y - 12, 4, 4, 1)
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.fill()
  ell(ctx, x, y - 14, 6, 2.2)
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.4
  ctx.stroke()
}

/** con tôm cong nhìn từ trên */
function shrimpAt(ctx: C, x: number, y: number, rot: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.beginPath()
  ctx.arc(0, 0, 7, -0.3, Math.PI + 0.6)
  ctx.strokeStyle = INK
  ctx.lineWidth = 8
  ctx.stroke()
  ctx.strokeStyle = '#f08a5a'
  ctx.lineWidth = 5.5
  ctx.stroke()
  for (let a = 0.2; a < Math.PI + 0.4; a += 0.55) line(ctx, [Math.cos(a) * 4.5, Math.sin(a) * 4.5, Math.cos(a) * 9.5, Math.sin(a) * 9.5], 'rgba(160,50,30,0.6)', 1)
  // đuôi quạt
  const ta = Math.PI + 0.6
  ctx.beginPath()
  ctx.moveTo(Math.cos(ta) * 7, Math.sin(ta) * 7)
  ctx.lineTo(Math.cos(ta) * 7 - 5, Math.sin(ta) * 7 + 6)
  ctx.lineTo(Math.cos(ta) * 7 + 3, Math.sin(ta) * 7 + 7)
  ctx.closePath()
  fs(ctx, '#e8704a', 1.2)
  // râu
  ctx.beginPath()
  ctx.moveTo(7, -2)
  ctx.quadraticCurveTo(14, -10, 18, -4)
  ctx.strokeStyle = 'rgba(160,50,30,0.7)'
  ctx.lineWidth = 1
  ctx.stroke()
  circle(ctx, 7, -3, 1.3)
  ctx.fillStyle = INK
  ctx.fill()
  ctx.restore()
}

/** con mực ống */
function squid(ctx: C, x: number, y: number, rot: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  for (let k = -3; k <= 3; k++) line(ctx, [8, k * 1.6, 20, k * 2.6 + Math.sin(k) * 2], '#e8c8c0', 2)
  ctx.beginPath()
  ctx.moveTo(-20, 0)
  ctx.lineTo(-14, -6)
  ctx.quadraticCurveTo(0, -9, 9, -5)
  ctx.lineTo(9, 5)
  ctx.quadraticCurveTo(0, 9, -14, 6)
  ctx.closePath()
  fs(ctx, '#f4e2dc', 1.6)
  ctx.save()
  ctx.clip()
  for (let i = 0; i < 10; i++) {
    circle(ctx, -14 + i * 2.4, -3 + (i % 3) * 3, 1.3)
    ctx.fillStyle = 'rgba(170,80,90,0.55)'
    ctx.fill()
  }
  ctx.restore()
  ctx.beginPath()
  ctx.moveTo(-20, 0)
  ctx.lineTo(-26, -6)
  ctx.lineTo(-24, 0)
  ctx.lineTo(-26, 6)
  ctx.closePath()
  fs(ctx, '#f0d6d0', 1.2)
  circle(ctx, 6, -3, 1.4)
  ctx.fillStyle = INK
  ctx.fill()
  ctx.restore()
}

/** con cua buộc dây lạt */
function crab(ctx: C, x: number, y: number) {
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) line(ctx, [x + s * 10, y - 2 + k * 4, x + s * 19, y + 2 + k * 5], INK, 2.4)
    for (let k = 0; k < 3; k++) line(ctx, [x + s * 10, y - 2 + k * 4, x + s * 19, y + 2 + k * 5], '#6a7a6a', 1.2)
    line(ctx, [x + s * 9, y - 5, x + s * 15, y - 12], INK, 3)
    ell(ctx, x + s * 17, y - 14, 6, 4.5, s * 0.5)
    fs(ctx, '#5e6f60', 1.4)
  }
  ell(ctx, x, y, 13, 9)
  fs(ctx, '#5e6f60', 1.8)
  ell(ctx, x - 3, y - 3, 6, 3)
  ctx.fillStyle = 'rgba(255,255,255,0.3)'
  ctx.fill()
  line(ctx, [x - 13, y, x + 13, y], '#e8d4a0', 1.6)
  line(ctx, [x, y - 9, x, y + 9], '#e8d4a0', 1.6)
}

/** miếng thịt heo: nạc hồng, vân mỡ, bì */
function porkCut(ctx: C, x: number, y: number, k: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(k % 2 ? 0.12 : -0.08)
  ctx.beginPath()
  ctx.moveTo(-20, -10)
  ctx.quadraticCurveTo(-2, -14, 20, -10)
  ctx.quadraticCurveTo(24, 0, 19, 11)
  ctx.quadraticCurveTo(0, 14, -19, 11)
  ctx.quadraticCurveTo(-24, 0, -20, -10)
  ctx.closePath()
  fs(ctx, k === 3 ? '#d9705e' : '#e8907e', 1.8)
  ctx.save()
  ctx.clip()
  ctx.fillStyle = '#fff1e6'
  ctx.fillRect(-26, -14, 52, 6)
  ctx.fillStyle = '#f6dcc4'
  ctx.fillRect(-26, -15, 52, 3)
  ctx.beginPath()
  ctx.moveTo(-20, 2)
  ctx.quadraticCurveTo(0, -3, 20, 3)
  ctx.strokeStyle = 'rgba(255,240,230,0.9)'
  ctx.lineWidth = 2.5
  ctx.stroke()
  if (k === 3) for (let i = -2; i <= 2; i++) line(ctx, [i * 8, -6, i * 8 + 2, 10], 'rgba(255,240,230,0.9)', 2.5)
  ctx.restore()
  ctx.restore()
}

/* ===================== ĐỒ ĐẠC ===================== */

export function drawMarketProp(ctx: C, p: Prop, R: () => number): boolean {
  const { x, y, w, h, lift: L } = p
  const ty = y - L
  switch (p.kind) {
    case 'canal': {
      // bờ kè đá + mặt kênh + lục bình + hai chiếc ghe đậu + cầu ván
      const wy = y + 26
      const by = y + h - 20
      ctx.save()
      rr(ctx, x, wy, w, by - wy + 4, 0)
      ctx.clip()
      const g = ctx.createLinearGradient(0, wy, 0, by)
      g.addColorStop(0, '#3f7470')
      g.addColorStop(0.5, '#4f8a82')
      g.addColorStop(1, '#5f9a88')
      ctx.fillStyle = g
      ctx.fillRect(x, wy, w, by - wy + 4)
      // ánh chiều tà trên nước
      const sg = ctx.createLinearGradient(x, 0, x + w, 0)
      sg.addColorStop(0, 'rgba(255,190,120,0)')
      sg.addColorStop(0.5, 'rgba(255,190,120,0.18)')
      sg.addColorStop(1, 'rgba(255,190,120,0)')
      ctx.fillStyle = sg
      ctx.fillRect(x, wy, w, by - wy)
      for (let i = 0; i < 60; i++) {
        const rx = x + R() * w
        const ry = wy + 8 + R() * (by - wy - 12)
        const l = 8 + R() * 22
        line(ctx, [rx, ry, rx + l, ry], R() < 0.6 ? 'rgba(220,245,235,0.35)' : 'rgba(30,60,60,0.3)', 2)
      }
      ctx.restore()
      // lục bình trôi
      const hyacinth = (hx: number, hy: number, s: number) => {
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2 + s
          ell(ctx, hx + Math.cos(a) * 9 * s, hy + Math.sin(a) * 5 * s, 8 * s, 5.5 * s, a)
          fs(ctx, k % 2 ? '#4f9a3a' : '#6fb84a', 1.5)
        }
        for (let k = 0; k < 3; k++) {
          circle(ctx, hx - 3 + k * 3, hy - 6 - k * 2, 2.8 * s)
          fs(ctx, '#b49ae0', 1)
        }
      }
      hyacinth(x + 60, wy + 30, 1.1)
      hyacinth(x + 96, wy + 44, 0.8)
      hyacinth(x + 440, wy + 22, 1)
      hyacinth(x + w - 50, wy + 70, 1.1)
      hyacinth(x + w - 90, wy + 82, 0.8)
      // ghe: thân gỗ mũi cong, mắt ghe, hàng hoá
      const boat = (bx: number, byy: number, bw: number, bh: number, cargo: 'dua' | 'bi') => {
        softShadow(ctx, () => ell(ctx, bx + bw / 2, byy + bh / 2 + 6, bw / 2, bh / 2), 8, 0.35)
        const hull = () => {
          ctx.beginPath()
          ctx.moveTo(bx, byy + bh * 0.45)
          ctx.quadraticCurveTo(bx + bw * 0.12, byy - 2, bx + bw * 0.3, byy + 2)
          ctx.lineTo(bx + bw * 0.78, byy + 2)
          ctx.quadraticCurveTo(bx + bw * 0.96, byy + 2, bx + bw + 6, byy + bh * 0.35)
          ctx.quadraticCurveTo(bx + bw * 0.96, byy + bh, bx + bw * 0.78, byy + bh)
          ctx.lineTo(bx + bw * 0.3, byy + bh)
          ctx.quadraticCurveTo(bx + bw * 0.1, byy + bh, bx, byy + bh * 0.45)
          ctx.closePath()
        }
        // mạn ngoài
        ctx.save()
        ctx.translate(0, 8)
        hull()
        fs(ctx, '#5e3a24', 3)
        ctx.restore()
        hull()
        fs(ctx, '#8a5a36', 3)
        // lòng ghe
        ctx.save()
        hull()
        ctx.clip()
        ctx.beginPath()
        ctx.ellipse(bx + bw / 2, byy + bh / 2 + 1, bw * 0.44, bh * 0.34, 0, 0, Math.PI * 2)
        ctx.fillStyle = '#6b4228'
        ctx.fill()
        for (let k = 1; k < 6; k++) line(ctx, [bx + (bw / 6) * k, byy, bx + (bw / 6) * k, byy + bh], 'rgba(40,20,10,0.45)', 2)
        ctx.restore()
        // mép mạn sáng
        ctx.save()
        hull()
        ctx.strokeStyle = '#c99062'
        ctx.lineWidth = 2
        ctx.stroke()
        ctx.restore()
        hull()
        ctx.strokeStyle = INK
        ctx.lineWidth = 3
        ctx.stroke()
        // mắt ghe ở mũi (đỏ viền trắng)
        const ex = bx + bw - 18
        const ey = byy + bh * 0.36
        ell(ctx, ex, ey, 9, 5)
        fs(ctx, '#ffffff', 1.8)
        ell(ctx, ex + 1, ey, 6, 3.6)
        fs(ctx, '#c0302a', 0)
        circle(ctx, ex + 2, ey, 2.2)
        ctx.fillStyle = INK
        ctx.fill()
        // hàng hoá
        if (cargo === 'dua') {
          for (let k = 0; k < 9; k++) {
            const cx = bx + bw * 0.28 + (k % 5) * 18 + (k > 4 ? 9 : 0)
            const cy = byy + bh * 0.42 + (k > 4 ? 10 : 0)
            circle(ctx, cx, cy, 9)
            fs(ctx, k % 3 ? '#6fae3a' : '#86c04a', 1.8)
            circle(ctx, cx - 3, cy - 3, 3)
            ctx.fillStyle = 'rgba(255,255,255,0.35)'
            ctx.fill()
          }
          nonLa(ctx, bx + bw * 0.72, byy + bh * 0.5, 15)
        } else {
          for (let k = 0; k < 4; k++) {
            const cx = bx + bw * 0.3 + k * 24
            const cy = byy + bh * 0.48 + (k % 2) * 4
            ell(ctx, cx, cy, 12, 10)
            fs(ctx, '#e07a2e', 2)
            for (const d of [-5, 0, 5]) line(ctx, [cx + d, cy - 9, cx + d * 1.2, cy + 9], 'rgba(150,60,20,0.45)', 1.2)
            line(ctx, [cx, cy - 10, cx + 2, cy - 14], '#4f7a2a', 2.5)
          }
          // buồng chuối
          for (let k = 0; k < 4; k++) {
            ctx.beginPath()
            ctx.arc(bx + bw * 0.72, byy + bh * 0.62 - k * 5, 13, Math.PI * 1.1, Math.PI * 1.9)
            ctx.strokeStyle = INK
            ctx.lineWidth = 7
            ctx.stroke()
            ctx.strokeStyle = k % 2 ? '#d9d24a' : '#a8c84a'
            ctx.lineWidth = 4
            ctx.stroke()
          }
        }
        // mái chèo gác mạn
        line(ctx, [bx + 14, byy + bh + 2, bx + bw * 0.5, byy - 8], INK, 5)
        line(ctx, [bx + 14, byy + bh + 2, bx + bw * 0.5, byy - 8], '#c99062', 2.5)
      }
      boat(x + 40, wy + 34, 300, 60, 'dua')
      boat(x + 480, wy + 70, 280, 56, 'bi')
      // cầu ván ra bến
      const dx = x + 380
      softShadow(ctx, () => rr(ctx, dx + 4, wy + 30, 70, by - wy - 24, 3), 6, 0.35)
      for (const px of [dx + 4, dx + 60]) {
        rr(ctx, px, wy + 22, 8, by - wy - 12, 3)
        fs(ctx, '#5e3a24', 2)
      }
      for (let yy = wy + 26; yy < by - 6; yy += 15) {
        rr(ctx, dx - 2, yy, 76, 12, 2)
        fs(ctx, '#b98454', 2)
        line(ctx, [dx + 2, yy + 3, dx + 70, yy + 3], 'rgba(255,230,190,0.4)', 1.2)
      }
      // dây buộc ghe
      ctx.beginPath()
      ctx.moveTo(x + 330, wy + 60)
      ctx.quadraticCurveTo(x + 360, wy + 76, dx + 6, wy + 50)
      ctx.strokeStyle = '#e8d4a0'
      ctx.lineWidth = 1.8
      ctx.stroke()
      // cọc tre cắm dưới nước
      for (const [px, py] of [
        [x + 22, wy + 14],
        [x + 790, wy + 40],
        [x + 820, wy + 110],
      ]) {
        rr(ctx, px - 4, py - 18, 8, 30, 3)
        fs(ctx, '#8a6234', 2)
        ell(ctx, px, py + 12, 9, 3)
        ctx.strokeStyle = 'rgba(230,250,240,0.6)'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
      // bờ kè đá phía nam
      rr(ctx, x, by - 6, w, 26, 2)
      fs(ctx, '#9a9488', 3)
      ctx.save()
      rr(ctx, x, by - 6, w, 26, 2)
      ctx.clip()
      for (let xx = x; xx < x + w; xx += 34) {
        rr(ctx, xx + 2, by - 4, 30, 10, 3)
        ctx.fillStyle = '#b6b0a2'
        ctx.fill()
        rr(ctx, xx + 19, by + 8, 30, 10, 3)
        ctx.fillStyle = '#a9a294'
        ctx.fill()
      }
      ctx.fillStyle = 'rgba(255,255,255,0.25)'
      ctx.fillRect(x, by - 6, w, 3)
      ctx.restore()
      rr(ctx, x, by - 6, w, 26, 2)
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.stroke()
      return true
    }
    case 'bagac': {
      // xe ba gác máy nhìn từ trên: đầu xe máy bên phải, thùng sắt bên trái, hai bánh sau thò hai bên hông
      const cargo = x < 1500
      const bedW = w - 78
      const top = y - L + 18
      const bh = h - 22
      softShadow(ctx, () => rr(ctx, x + 2, y + 4, bedW + 6, h - 8, 10), 10, 0.36)
      softShadow(ctx, () => rr(ctx, x + bedW, y + h / 2 - 14, 74, 30, 14), 8, 0.32)
      const wx = x + bedW * 0.42
      // bánh sau phía trong (trên)
      rr(ctx, wx, top - 12, 54, 22, 9)
      fs(ctx, '#2a2530', 2.5)
      line(ctx, [wx + 8, top - 6, wx + 46, top - 6], '#55505c', 2)
      // thùng: mặt sàn + thành thấp (mặt đứng phía trước)
      rr(ctx, x, top + 12, bedW, bh, 6)
      fs(ctx, '#1f4f86', 3)
      ctx.save()
      rr(ctx, x, top + 12, bedW, bh, 6)
      ctx.clip()
      for (let xx = x + 16; xx < x + bedW; xx += 22) line(ctx, [xx, top + bh - 2, xx, top + bh + 12], 'rgba(10,20,40,0.45)', 2)
      ctx.restore()
      rr(ctx, x, top, bedW, bh, 6)
      fs(ctx, '#2f6fb5', 3)
      rr(ctx, x + 7, top + 7, bedW - 14, bh - 14, 3)
      fs(ctx, '#3d3542', 2)
      for (let k = 1; k < 5; k++) line(ctx, [x + 7 + ((bedW - 14) / 5) * k, top + 8, x + 7 + ((bedW - 14) / 5) * k, top + bh - 8], '#2a2530', 2)
      line(ctx, [x + 5, top + 3, x + bedW - 5, top + 3], 'rgba(255,255,255,0.4)', 2)
      if (cargo) {
        // bao gạo + thúng dừa
        for (const [sx, sy] of [
          [x + 14, top + 10],
          [x + 14, top + 40],
        ]) {
          rr(ctx, sx, sy, 64, 32, 12)
          fs(ctx, '#efe3c6', 2.2)
          ctx.save()
          rr(ctx, sx, sy, 64, 32, 12)
          ctx.clip()
          ctx.fillStyle = 'rgba(150,120,70,0.25)'
          ctx.fillRect(sx, sy + 20, 64, 14)
          ctx.restore()
          rr(ctx, sx + 21, sy + 10, 22, 12, 2)
          fs(ctx, '#2fa79a', 1.2)
        }
        thung(ctx, x + 120, top + bh / 2 - 4, 26, 10, (cx, cy, rx, ry) => balls(ctx, cx, cy, rx, ry, R, 7, ['#6fae3a', '#86c04a'], ''))
      } else {
        // két nước ngọt + bạt cuộn
        for (let k = 0; k < 2; k++) {
          const bx2 = x + 12 + k * 54
          block(ctx, bx2, top + 22, 48, bh - 32, 14, k ? '#f2b632' : '#2fa79a', { r: 3, noShadow: true })
          for (let s = 0; s < 3; s++)
            for (let t = 0; t < 2; t++) {
              circle(ctx, bx2 + 10 + s * 14, top + 18 + t * 16, 4.5)
              fs(ctx, '#7a4f2c', 1.2)
              circle(ctx, bx2 + 9 + s * 14, top + 17 + t * 16, 1.5)
              ctx.fillStyle = 'rgba(255,255,255,0.5)'
              ctx.fill()
            }
        }
        rr(ctx, x + 120, top + 10, 22, bh - 20, 8)
        fs(ctx, '#5f8f7a', 2)
        for (let k = 0; k < 4; k++) line(ctx, [x + 122, top + 18 + k * 11, x + 140, top + 18 + k * 11], 'rgba(30,60,50,0.5)', 1.5)
      }
      // bánh sau phía ngoài (dưới) che trước thùng
      rr(ctx, wx, top + bh + 2, 54, 22, 9)
      fs(ctx, '#2a2530', 2.5)
      line(ctx, [wx + 8, top + bh + 16, wx + 46, top + bh + 16], '#55505c', 2)
      // đầu xe máy
      const hx = x + bedW
      const cy = top + bh / 2
      rr(ctx, hx - 4, cy - 8, 18, 16, 4)
      fs(ctx, '#3d3542', 2.2)
      rr(ctx, hx + 52, cy - 7, 26, 14, 6)
      fs(ctx, '#2a2530', 2.2)
      ctx.beginPath()
      ctx.moveTo(hx + 10, cy - 17)
      ctx.quadraticCurveTo(hx + 46, cy - 21, hx + 60, cy)
      ctx.quadraticCurveTo(hx + 46, cy + 21, hx + 10, cy + 17)
      ctx.closePath()
      fs(ctx, '#c0533f', 3)
      ctx.save()
      ctx.clip()
      ctx.fillStyle = 'rgba(60,15,10,0.3)'
      ctx.fillRect(hx, cy + 5, 70, 30)
      ctx.fillStyle = 'rgba(255,255,255,0.25)'
      ctx.fillRect(hx, cy - 16, 70, 4)
      ctx.restore()
      rr(ctx, hx + 14, cy - 10, 26, 20, 9)
      fs(ctx, '#2a2530', 2.2)
      shine(ctx, hx + 18, cy - 7, 14, 3, 0.35)
      line(ctx, [hx + 50, cy - 30, hx + 50, cy + 30], INK, 7)
      line(ctx, [hx + 50, cy - 29, hx + 50, cy + 29], '#c7ced2', 3.5)
      for (const s of [-1, 1]) {
        rr(ctx, hx + 45, cy + s * 30 - 5, 10, 10, 3)
        fs(ctx, '#2a2530', 1.6)
        line(ctx, [hx + 50, cy + s * 22, hx + 58, cy + s * 34], INK, 2.2)
        ell(ctx, hx + 59, cy + s * 36, 5, 4)
        fs(ctx, '#c7ced2', 1.6)
      }
      ell(ctx, hx + 66, cy, 6, 8)
      fs(ctx, '#fff4c2', 1.8)
      return true
    }
    case 'duckcage': {
      // bội vịt tre: khung tre nan dọc, vịt trắng thò đầu, rơm lót, rổ trứng
      ell(ctx, x + w / 2, y + h - 6, w / 2 + 14, 16)
      ctx.fillStyle = 'rgba(224,181,78,0.55)'
      ctx.fill()
      for (let k = 0; k < 18; k++) line(ctx, [x - 6 + R() * (w + 12), y + h - 12 + R() * 14, x + R() * w, y + h - 6 + R() * 10], '#d9b04e', 1.6)
      const cw = w - 40
      block(ctx, x, y, cw, h, L, '#c9a45e', { r: 6, side: '#a07a3e' })
      const fy = y + h - L
      // vịt bên trong (qua nan)
      ctx.save()
      rr(ctx, x + 4, fy + 2, cw - 8, L - 6, 4)
      ctx.clip()
      ctx.fillStyle = '#5a3e24'
      ctx.fillRect(x, fy, cw, L)
      for (let k = 0; k < 4; k++) {
        const dx = x + 22 + k * ((cw - 30) / 4)
        ell(ctx, dx, fy + L - 8, 15, 11)
        fs(ctx, '#f6f4ee', 1.6)
        circle(ctx, dx + (k % 2 ? 9 : -9), fy + L - 22, 7)
        fs(ctx, '#f6f4ee', 1.6)
        ell(ctx, dx + (k % 2 ? 15 : -15), fy + L - 21, 5, 2.4)
        fs(ctx, '#f2a03a', 1.2)
        circle(ctx, dx + (k % 2 ? 11 : -11), fy + L - 24, 1.3)
        ctx.fillStyle = INK
        ctx.fill()
      }
      ctx.restore()
      for (let xx = x + 10; xx < x + cw - 4; xx += 11) line(ctx, [xx, fy + 2, xx, y + h - 3], '#e8c88a', 3)
      for (let xx = x + 10; xx < x + cw - 4; xx += 11) line(ctx, [xx + 1.6, fy + 2, xx + 1.6, y + h - 3], 'rgba(90,60,25,0.5)', 1)
      // nắp nan đan
      ctx.save()
      rr(ctx, x, ty, cw, h, 6)
      ctx.clip()
      for (let k = -h; k < cw + h; k += 10) {
        line(ctx, [x + k, ty, x + k + h, ty + h], 'rgba(120,80,30,0.45)', 2)
        line(ctx, [x + k + h, ty, x + k, ty + h], 'rgba(255,235,180,0.35)', 2)
      }
      ctx.restore()
      // một con vịt thò đầu qua nắp
      circle(ctx, x + cw * 0.6, ty + h * 0.45, 9)
      fs(ctx, '#f6f4ee', 2)
      ell(ctx, x + cw * 0.6 + 9, ty + h * 0.45 + 1, 6, 3)
      fs(ctx, '#f2a03a', 1.4)
      circle(ctx, x + cw * 0.6 + 3, ty + h * 0.45 - 3, 1.5)
      ctx.fillStyle = INK
      ctx.fill()
      // rổ trứng vịt bên cạnh
      thung(ctx, x + w - 18, y + h - 34, 18, 10, (cx, cy) => {
        for (let k = 0; k < 6; k++) {
          ell(ctx, cx - 8 + (k % 3) * 8, cy - 2 + Math.floor(k / 3) * 5, 4.5, 3.4)
          fs(ctx, '#eef0e6', 1.2)
        }
      })
      return true
    }
    case 'fishstall': {
      const t = tiledCounter(ctx, x, y, w, h, L)
      const shrimp = x > 1200
      // lá chuối lót
      ctx.save()
      rr(ctx, x + 8, t + 8, w - 90, h - 16, 6)
      ctx.clip()
      ctx.fillStyle = '#4f9a46'
      ctx.fillRect(x, t, w, h)
      for (let xx = x + 8; xx < x + w; xx += 9) line(ctx, [xx, t + 8, xx - 6, t + h], 'rgba(30,80,30,0.45)', 1.2)
      line(ctx, [x + 8, t + h / 2, x + w - 82, t + h / 2], '#8fd06e', 2)
      ctx.restore()
      rr(ctx, x + 8, t + 8, w - 90, h - 16, 6)
      ctx.strokeStyle = 'rgba(30,60,30,0.6)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      if (!shrimp) {
        const cols = ['#7d8f96', '#8a9aa0', '#9a8a6e', '#6f7f86']
        for (let k = 0; k < 7; k++) fish(ctx, x + 40 + (k % 4) * 46, t + 28 + Math.floor(k / 4) * 40, 44, (k % 2 ? 0.15 : -0.1) + (k > 3 ? Math.PI : 0), cols[k % 4])
      } else {
        // khay tôm (trái), mực (giữa), cua buộc dây (phải)
        for (let k = 0; k < 9; k++) shrimpAt(ctx, x + 26 + (k % 3) * 20 + (Math.floor(k / 3) % 2) * 8, t + 24 + Math.floor(k / 3) * 22, (k * 1.7) % 6.28)
        for (let k = 0; k < 2; k++) squid(ctx, x + 112, t + 30 + k * 40, k ? 0.2 : -0.15)
        for (let k = 0; k < 2; k++) crab(ctx, x + 160, t + 30 + k * 40)
      }
      // thớt + dao
      ell(ctx, x + w - 44, t + h / 2 + 4, 30, 24)
      fs(ctx, '#d9a96a', 2.5)
      ell(ctx, x + w - 44, t + h / 2 + 4, 20, 15)
      ctx.strokeStyle = 'rgba(140,90,40,0.4)'
      ctx.lineWidth = 1.4
      ctx.stroke()
      ctx.save()
      ctx.translate(x + w - 44, t + h / 2)
      ctx.rotate(-0.5)
      rr(ctx, -4, -16, 30, 12, 2)
      fs(ctx, '#d6dde0', 1.8)
      rr(ctx, -20, -14, 18, 8, 3)
      fs(ctx, '#3d3542', 1.6)
      ctx.restore()
      sign(ctx, x + w / 2 - 30, t + 2, shrimp ? 'TÔM · MỰC · CUA' : 'CÁ TƯƠI', shrimp ? '#2f6fb5' : '#2fa79a')
      return true
    }
    case 'fishtubs': {
      // giá gỗ thấp + 3 thau nhôm cá sống + máy sục khí
      const t = sap(ctx, x, y, w, h, L, '#8a6a4a')
      const n = 3
      const tw = (w - 60) / n
      for (let k = 0; k < n; k++) {
        const cx = x + 14 + tw * k + tw / 2
        const rx = tw / 2 - 3
        const ry = rx * 0.66
        const cy = t + h / 2 - 6
        const dep = 14
        softShadow(ctx, () => ell(ctx, cx + 2, cy + dep + 4, rx, ry), 5, 0.4)
        // thành thau
        ctx.beginPath()
        ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true)
        ctx.lineTo(cx + rx * 0.92, cy + dep)
        ctx.ellipse(cx, cy + dep, rx * 0.92, ry * 0.92, 0, 0, Math.PI)
        ctx.closePath()
        fs(ctx, dk(ALU, 0.18), 2.5)
        ctx.save()
        ctx.clip()
        const sg = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0)
        sg.addColorStop(0, 'rgba(255,255,255,0.1)')
        sg.addColorStop(0.3, 'rgba(255,255,255,0.55)')
        sg.addColorStop(0.5, 'rgba(255,255,255,0)')
        sg.addColorStop(1, 'rgba(40,50,60,0.3)')
        ctx.fillStyle = sg
        ctx.fillRect(cx - rx, cy, rx * 2, dep + ry)
        ctx.restore()
        ell(ctx, cx, cy, rx, ry)
        fs(ctx, ALU, 2.5)
        ell(ctx, cx, cy + 2, rx - 5, ry - 4)
        const g = ctx.createRadialGradient(cx - rx * 0.3, cy - ry * 0.3, 2, cx, cy, rx)
        g.addColorStop(0, '#7fb8b0')
        g.addColorStop(1, '#3f6f6a')
        ctx.fillStyle = g
        ctx.fill()
        ctx.save()
        ell(ctx, cx, cy + 2, rx - 5, ry - 4)
        ctx.clip()
        const cols = k === 0 ? ['#3d3a36', '#4a4640'] : k === 1 ? ['#c9a24a', '#b08a3a'] : ['#7d8f96', '#6a7a80']
        for (let f = 0; f < 4; f++) fish(ctx, cx - rx * 0.45 + R() * rx * 0.9, cy - ry * 0.3 + R() * ry * 0.7, 26 + R() * 8, R() * Math.PI * 2, cols[f % 2], lt(cols[f % 2], 0.4))
        for (let b = 0; b < 5; b++) {
          circle(ctx, cx - rx * 0.6 + R() * rx * 1.2, cy - ry * 0.4 + R() * ry, 1.4 + R() * 1.6)
          ctx.strokeStyle = 'rgba(230,250,250,0.75)'
          ctx.lineWidth = 1.2
          ctx.stroke()
        }
        ctx.restore()
        ell(ctx, cx - rx * 0.35, cy - ry * 0.55, rx * 0.3, 2.5)
        ctx.fillStyle = 'rgba(255,255,255,0.55)'
        ctx.fill()
        // ống sục khí
        ctx.beginPath()
        ctx.moveTo(x + w - 28, t + h - 62)
        ctx.quadraticCurveTo(cx + rx * 0.5, t - 4, cx + rx * 0.25, cy - ry * 0.1)
        ctx.strokeStyle = 'rgba(230,240,240,0.9)'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      // máy sục khí
      block(ctx, x + w - 44, t + h - 40, 34, 30, 18, '#3d3542', { r: 4, noShadow: true })
      circle(ctx, x + w - 27, t + h - 62, 3)
      ctx.fillStyle = '#7cff9a'
      ctx.fill()
      return true
    }
    case 'icebox': {
      // thùng xốp trắng chồng, băng keo xanh, thùng trên mở nắp có đá
      const box = (bx: number, by: number, bw: number, bh: number, bl: number, open: boolean, noShadow = false) => {
        block(ctx, bx, by, bw, bh, bl, '#f6f8f8', { r: 4, side: '#d6dee2', noShadow })
        const fy = by + bh - bl
        ctx.fillStyle = '#4d8cc4'
        ctx.fillRect(bx + bw / 2 - 5, fy + 1, 10, bl - 2)
        speckleDots(ctx, bx + 4, fy + 4, bw - 8, bl - 8, R)
        if (open) {
          rr(ctx, bx + 6, by - bl + 6, bw - 12, bh - 12, 3)
          fs(ctx, '#cfe8ef', 2)
          for (let k = 0; k < 12; k++) {
            rr(ctx, bx + 10 + R() * (bw - 30), by - bl + 10 + R() * (bh - 30), 10, 9, 2)
            fs(ctx, 'rgba(240,252,255,0.95)', 1.2)
          }
          fish(ctx, bx + bw / 2, by - bl + bh / 2, 40, 0.3, '#8a9aa0')
        } else {
          ctx.fillStyle = '#4d8cc4'
          ctx.fillRect(bx + bw / 2 - 5, by - bl, 10, bh)
        }
      }
      box(x, y, w, h, L * 0.55, false)
      box(x + 8, y - L * 0.55 + 4, w - 16, h - 10, L * 0.45, true, true)
      return true
    }
    case 'meatstall': {
      // quầy thịt: thớt gỗ tròn dày + dao phay, khay inox thịt; quầy nhỏ bán chả lụa, nem
      const t = tiledCounter(ctx, x, y, w, h, L)
      const big = w > 240
      const bx = x + 58
      const by = t + h / 2 + 2
      ell(ctx, bx, by + 9, 40, 28)
      fs(ctx, '#8a5a36', 2.5)
      ell(ctx, bx, by, 40, 28)
      fs(ctx, '#e0b47a', 2.5)
      for (const r of [10, 20, 30]) {
        ell(ctx, bx, by, r, r * 0.7)
        ctx.strokeStyle = 'rgba(150,100,50,0.4)'
        ctx.lineWidth = 1.2
        ctx.stroke()
      }
      ctx.save()
      ctx.translate(bx + 4, by - 4)
      ctx.rotate(0.35)
      rr(ctx, -4, -12, 34, 20, 3)
      fs(ctx, '#d6dde0', 2)
      shine(ctx, 0, -10, 24, 3, 0.6)
      rr(ctx, -24, -6, 22, 8, 3)
      fs(ctx, '#5e3a24', 1.6)
      ctx.restore()
      // khay inox
      const kx = x + 106
      const kw = big ? 104 : w - 120
      rr(ctx, kx, t + 10, kw, h - 22, 6)
      fs(ctx, ALU, 2.2)
      rr(ctx, kx + 4, t + 14, kw - 8, h - 30, 4)
      ctx.fillStyle = '#e6ecee'
      ctx.fill()
      if (big) {
        // miếng thịt ba chỉ + sườn
        for (let k = 0; k < 4; k++) porkCut(ctx, kx + 26 + (k % 2) * 50, t + 30 + Math.floor(k / 2) * 36, k)
        // cân đồng hồ
        rr(ctx, x + w - 52, t + 16, 40, 44, 6)
        fs(ctx, '#e0644c', 2)
        circle(ctx, x + w - 32, t + 36, 13)
        fs(ctx, '#fffaf0', 1.8)
        for (let a = -2.4; a <= 0.8; a += 0.5) line(ctx, [x + w - 32 + Math.cos(a) * 9, t + 36 + Math.sin(a) * 9, x + w - 32 + Math.cos(a) * 12, t + 36 + Math.sin(a) * 12], INK, 1)
        line(ctx, [x + w - 32, t + 36, x + w - 26, t + 28], '#c0302a', 1.6)
        ell(ctx, x + w - 32, t + 14, 20, 6)
        fs(ctx, ALU, 2)
      } else {
        // cây chả lụa gói lá chuối, một cây cắt lộ ruột; nem chua bó
        for (let k = 0; k < 2; k++) {
          const cx = kx + 30
          const cy = t + 30 + k * 34
          rr(ctx, cx - 24, cy - 11, 48, 22, 11)
          fs(ctx, '#4f9a46', 2)
          for (const d of [-12, 0, 12]) line(ctx, [cx + d, cy - 11, cx + d, cy + 11], '#e8d4a0', 1.8)
          line(ctx, [cx - 18, cy - 5, cx + 18, cy - 5], 'rgba(160,220,130,0.6)', 1.4)
        }
        ell(ctx, kx + kw - 20, t + 34, 12, 11)
        fs(ctx, '#f1d9c4', 2)
        ell(ctx, kx + kw - 20, t + 34, 12, 11)
        ctx.strokeStyle = '#4f9a46'
        ctx.lineWidth = 3
        ctx.stroke()
        for (let k = 0; k < 4; k++) {
          const nx = kx + kw - 34 + (k % 2) * 18
          const ny = t + 62 + Math.floor(k / 2) * 12
          rr(ctx, nx - 7, ny - 5, 14, 10, 3)
          fs(ctx, '#e8604c', 1.4)
          line(ctx, [nx - 7, ny, nx + 7, ny], '#4f9a46', 2)
        }
      }
      sign(ctx, x + w / 2, t + 2, big ? 'THỊT HEO' : 'CHẢ LỤA · NEM', '#c0533f')
      return true
    }
    case 'freezer': {
      // tủ đông nằm, nắp kính lùa, kem + đồ đông lạnh
      block(ctx, x, y, w, h, L, '#f4f7f7', { r: 8, side: '#d6dde0' })
      const fy = y + h - L
      rr(ctx, x + 10, fy + 8, w - 20, L - 18, 4)
      fs(ctx, '#e6ecee', 1.6)
      ctx.fillStyle = '#2f6fb5'
      ctx.fillRect(x + 12, fy + L - 16, w - 24, 5)
      ctx.font = `800 11px ${FONT}`
      ctx.fillStyle = '#2f6fb5'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('ĐÔNG LẠNH', x + w / 2, fy + L / 2 - 2)
      // lòng tủ qua kính
      rr(ctx, x + 10, ty + 8, w - 20, h - 18, 5)
      fs(ctx, '#bfe0ea', 2)
      ctx.save()
      rr(ctx, x + 10, ty + 8, w - 20, h - 18, 5)
      ctx.clip()
      const cols = ['#e0644c', '#f2b632', '#ffffff', '#9ad3e6', '#e8907e', '#7cc04a']
      for (let k = 0; k < 14; k++) {
        const px = x + 16 + (k % 7) * ((w - 40) / 7)
        const py = ty + 14 + Math.floor(k / 7) * 34
        rr(ctx, px, py, (w - 40) / 7 - 4, 28, 3)
        fs(ctx, cols[(k * 5) % cols.length], 1.4)
      }
      ctx.fillStyle = 'rgba(255,255,255,0.35)'
      ctx.fillRect(x + 10, ty + 8, w - 20, h - 18)
      ctx.restore()
      line(ctx, [x + w / 2, ty + 8, x + w / 2, ty + h - 10], '#c7ced2', 4)
      shine(ctx, x + 20, ty + 14, 6, h - 34, 0.55)
      shine(ctx, x + w / 2 + 12, ty + 14, 6, h - 34, 0.4)
      return true
    }
    case 'clothstall': {
      // sạp vải: các cây vải cuộn xếp tầng, đầu cuộn tròn quay ra ngoài
      const t = sap(ctx, x, y, w, h, L, '#8a5a36')
      const pats = ['#c0533f', '#2fa79a', '#f2b632', '#4d8cc4', '#9b6bd6', '#f08fb0', '#ffffff', '#5f8f7a', '#e8907e', '#3d6bb5']
      const roll = (rx: number, ry: number, rw: number, c: string, k: number) => {
        rr(ctx, rx, ry - 11, rw, 22, 10)
        fs(ctx, c, 2)
        ctx.save()
        rr(ctx, rx, ry - 11, rw, 22, 10)
        ctx.clip()
        if (k % 3 === 0) for (let xx = rx; xx < rx + rw; xx += 8) line(ctx, [xx, ry - 11, xx, ry + 11], rgba(lt(c, 0.5), 0.6), 2.5)
        else if (k % 3 === 1)
          for (let i = 0; i < rw / 7; i++) {
            circle(ctx, rx + 4 + i * 7, ry - 4 + (i % 2) * 8, 2)
            ctx.fillStyle = rgba(lt(c, 0.6), 0.9)
            ctx.fill()
          }
        ctx.fillStyle = rgba(dk(c, 0.3), 0.35)
        ctx.fillRect(rx, ry + 3, rw, 10)
        ctx.restore()
        ell(ctx, rx + rw, ry, 7, 11)
        fs(ctx, lt(c, 0.15), 2)
        circle(ctx, rx + rw, ry, 3)
        ctx.fillStyle = '#d9b98a'
        ctx.fill()
      }
      let k = 0
      for (let row = 0; row < 3; row++) {
        const ry = t + 18 + row * 24
        for (let xx = x + 10 + (row % 2) * 16; xx < x + w - 70; xx += 74) roll(xx, ry, 62, pats[k++ % pats.length], k)
      }
      // tầng trên chồng thêm
      for (let xx = x + 30; xx < x + w - 110; xx += 74) roll(xx, t + 4, 62, pats[k++ % pats.length], k)
      // thước gỗ + kéo
      line(ctx, [x + w - 60, t + h - 18, x + w - 8, t + 16], INK, 6)
      line(ctx, [x + w - 60, t + h - 18, x + w - 8, t + 16], '#f2d27a', 3.5)
      for (let s = 0; s < 6; s++) {
        const u = s / 6
        line(ctx, [x + w - 60 + u * 52, t + h - 18 - u * (h - 34), x + w - 56 + u * 52, t + h - 16 - u * (h - 34)], INK, 1)
      }
      sign(ctx, x + w / 2, t - 2, 'VẢI VÓC', '#9b6bd6')
      return true
    }
    case 'clothrack': {
      // giàn áo treo sát tường: áo bà ba nhiều màu
      for (const px of [x + 4, x + w - 12]) {
        rr(ctx, px, y - L, 8, L + h, 3)
        fs(ctx, '#7a4f2c', 2.5)
        rr(ctx, px - 6, y + h - 8, 20, 10, 3)
        fs(ctx, '#5e3a24', 2)
      }
      line(ctx, [x, y - L + 6, x + w, y - L + 6], INK, 7)
      line(ctx, [x, y - L + 6, x + w, y - L + 6], '#c7ced2', 3.5)
      const cols = ['#4d8cc4', '#ffffff', '#c0533f', '#2fa79a', '#3d3542', '#f2b632']
      const n = Math.floor((w - 20) / 30)
      for (let k = 0; k < n; k++) {
        const cx = x + 20 + k * 30
        const top = y - L + 10
        const c = cols[k % cols.length]
        line(ctx, [cx, top - 4, cx, top + 4], INK, 2)
        ctx.beginPath()
        ctx.moveTo(cx - 14, top + 6)
        ctx.lineTo(cx - 24, top + 30)
        ctx.lineTo(cx - 16, top + 34)
        ctx.lineTo(cx - 12, top + 22)
        ctx.lineTo(cx - 12, top + 64)
        ctx.lineTo(cx + 12, top + 64)
        ctx.lineTo(cx + 12, top + 22)
        ctx.lineTo(cx + 16, top + 34)
        ctx.lineTo(cx + 24, top + 30)
        ctx.lineTo(cx + 14, top + 6)
        ctx.quadraticCurveTo(cx, top + 12, cx - 14, top + 6)
        ctx.closePath()
        softShadow(ctx, () => rr(ctx, cx - 12, top + 10, 26, 56, 4), 4, 0.25)
        ctx.beginPath()
        ctx.moveTo(cx - 14, top + 6)
        ctx.lineTo(cx - 24, top + 30)
        ctx.lineTo(cx - 16, top + 34)
        ctx.lineTo(cx - 12, top + 22)
        ctx.lineTo(cx - 12, top + 64)
        ctx.lineTo(cx + 12, top + 64)
        ctx.lineTo(cx + 12, top + 22)
        ctx.lineTo(cx + 16, top + 34)
        ctx.lineTo(cx + 24, top + 30)
        ctx.lineTo(cx + 14, top + 6)
        ctx.quadraticCurveTo(cx, top + 12, cx - 14, top + 6)
        ctx.closePath()
        fs(ctx, c, 2)
        // nẹp áo bà ba + nút
        line(ctx, [cx, top + 10, cx + 3, top + 62], rgba(dk(c, 0.35), 0.7), 1.4)
        for (let b = 0; b < 4; b++) {
          circle(ctx, cx + 1 + b * 0.6, top + 20 + b * 11, 1.6)
          ctx.fillStyle = c === '#ffffff' ? '#8a6a50' : '#fffaf0'
          ctx.fill()
        }
        rr(ctx, cx + 4, top + 44, 7, 6, 1)
        ctx.strokeStyle = rgba(dk(c, 0.35), 0.7)
        ctx.lineWidth = 1.2
        ctx.stroke()
      }
      return true
    }
    case 'sewing': {
      // máy may đạp chân: chân gang uốn, bàn gỗ, đầu máy đen viền vàng, đèn cổ ngỗng
      const tw = w - 44
      softShadow(ctx, () => rr(ctx, x + 4, y + 6, tw, h - 6, 6), 10, 0.32)
      for (const lx of [x + 6, x + tw - 18]) {
        ctx.beginPath()
        ctx.moveTo(lx, ty + h)
        ctx.quadraticCurveTo(lx + 6, y + h - 10, lx, y + h)
        ctx.lineTo(lx + 12, y + h)
        ctx.quadraticCurveTo(lx + 18, y + h - 10, lx + 12, ty + h)
        ctx.closePath()
        fs(ctx, '#2a2530', 2.2)
        circle(ctx, lx + 6, y + h - 20, 5)
        ctx.strokeStyle = '#55505c'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      // bàn đạp
      rr(ctx, x + 14, y + h - 14, tw - 28, 10, 3)
      fs(ctx, '#3d3542', 2)
      for (let k = 0; k < 6; k++) line(ctx, [x + 20 + k * ((tw - 40) / 5), y + h - 12, x + 20 + k * ((tw - 40) / 5), y + h - 6], '#55505c', 1.5)
      const t = ty
      rr(ctx, x, t + 6, tw, h, 4)
      fs(ctx, '#6b4228', 2.5)
      rr(ctx, x, t, tw, h, 4)
      fs(ctx, '#a8744a', 2.5)
      line(ctx, [x + 4, t + 3, x + tw - 4, t + 3], 'rgba(255,220,170,0.45)', 2)
      // vải dưới chân vịt
      rr(ctx, x + 16, t + h / 2 - 8, 60, 34, 3)
      fs(ctx, '#f08fb0', 1.8)
      line(ctx, [x + 22, t + h / 2 + 6, x + 70, t + h / 2 + 6], '#ffffff', 1.4)
      // đầu máy
      ctx.beginPath()
      ctx.moveTo(x + 30, t + h / 2 + 2)
      ctx.lineTo(x + 30, t + 12)
      ctx.quadraticCurveTo(x + 30, t + 2, x + 42, t + 2)
      ctx.lineTo(x + 84, t + 2)
      ctx.quadraticCurveTo(x + 96, t + 2, x + 96, t + 14)
      ctx.lineTo(x + 96, t + h / 2 + 8)
      ctx.lineTo(x + 82, t + h / 2 + 8)
      ctx.lineTo(x + 82, t + 18)
      ctx.lineTo(x + 44, t + 18)
      ctx.lineTo(x + 44, t + h / 2 + 2)
      ctx.closePath()
      fs(ctx, '#2a2530', 2.5)
      line(ctx, [x + 46, t + 7, x + 80, t + 7], '#e3b04a', 2)
      line(ctx, [x + 88, t + 14, x + 88, t + 30], '#e3b04a', 1.5)
      circle(ctx, x + 101, t + 28, 8)
      fs(ctx, '#c7ced2', 2)
      circle(ctx, x + 101, t + 28, 3)
      ctx.fillStyle = '#55505c'
      ctx.fill()
      // cuộn chỉ
      rr(ctx, x + 60, t - 6, 8, 10, 2)
      fs(ctx, '#e0644c', 1.4)
      // đèn cổ ngỗng
      ctx.beginPath()
      ctx.moveTo(x + 90, t + 4)
      ctx.quadraticCurveTo(x + 92, t - 34, x + 64, t - 30)
      ctx.strokeStyle = INK
      ctx.lineWidth = 4
      ctx.stroke()
      ctx.strokeStyle = '#9aa3a8'
      ctx.lineWidth = 2
      ctx.stroke()
      ell(ctx, x + 60, t - 26, 9, 6, 0.4)
      fs(ctx, '#2f6fb5', 2)
      bulbGlow(ctx, x + 56, t - 18, 26)
      // ghế đẩu
      stool(ctx, x + tw + 22, y + h - 18, '#a8744a')
      return true
    }
    case 'clothtable': {
      const t = table(ctx, x, y, w, h, L, '#c9985a', 6)
      const cols = ['#4d8cc4', '#f2b632', '#ffffff', '#2fa79a', '#c0533f', '#9b6bd6']
      for (let s = 0; s < 3; s++) {
        for (let k = 0; k < 4; k++) {
          const c = cols[(s * 2 + k) % cols.length]
          rr(ctx, x + 18 + s * 64, t + 50 - k * 7, 54, 34, 3)
          fs(ctx, c, 1.8)
          line(ctx, [x + 22 + s * 64, t + 54 - k * 7, x + 68 + s * 64, t + 54 - k * 7], rgba(lt(c, 0.5), 0.8), 1.2)
        }
      }
      // thước dây vàng cuộn
      ctx.beginPath()
      ctx.moveTo(x + 30, t + h - 16)
      ctx.bezierCurveTo(x + 90, t + h - 4, x + 140, t + h - 30, x + 190, t + h - 14)
      ctx.strokeStyle = INK
      ctx.lineWidth = 6
      ctx.stroke()
      ctx.strokeStyle = '#f2d27a'
      ctx.lineWidth = 3.5
      ctx.stroke()
      // kéo
      ctx.save()
      ctx.translate(x + w - 40, t + 40)
      ctx.rotate(0.6)
      for (const s of [-1, 1]) {
        circle(ctx, -14, s * 6, 6)
        ctx.strokeStyle = '#e0644c'
        ctx.lineWidth = 3
        ctx.stroke()
      }
      line(ctx, [-8, -4, 18, 2], '#c7ced2', 3)
      line(ctx, [-8, 4, 18, -2], '#c7ced2', 3)
      ctx.restore()
      nonLa(ctx, x + w - 46, t + h - 30, 22)
      // phấn may
      rr(ctx, x + 200, t + 14, 14, 10, 2)
      fs(ctx, '#9ad3e6', 1.4)
      return true
    }
    case 'tollbox': {
      // bàn thu tiền nhà vệ sinh
      plasticStool(ctx, x + w / 2, y - 2, '#2f6fb5')
      const t = table(ctx, x, y, w, h, L, '#d9a96a', 5)
      rr(ctx, x + 12, t + 12, 40, 30, 4)
      fs(ctx, '#c7ced2', 2)
      rr(ctx, x + 16, t + 16, 32, 10, 2)
      fs(ctx, '#e8d4a0', 1.2)
      for (let k = 0; k < 3; k++) {
        circle(ctx, x + 72 + k * 14, t + 22, 7)
        fs(ctx, '#ffffff', 1.6)
        circle(ctx, x + 72 + k * 14, t + 22, 2.4)
        ctx.fillStyle = '#c7ced2'
        ctx.fill()
      }
      sign(ctx, x + w / 2, t + h - 4, 'VỆ SINH 2.000Đ', '#2f6fb5')
      return true
    }
    case 'vegstall': {
      // sạp tre thấp, các mẹt rau củ
      const t = sap(ctx, x, y, w, h, L, BAMBOO)
      ctx.save()
      rr(ctx, x, t, w, h, 5)
      ctx.clip()
      for (let xx = x + 8; xx < x + w; xx += 12) line(ctx, [xx, t, xx, t + h], 'rgba(140,95,40,0.3)', 1.2)
      ctx.restore()
      const mx = Math.max(2, Math.floor(w / 80))
      const my = Math.max(1, Math.floor(h / 70))
      const cw = w / mx
      const ch = h / my
      let k = Math.floor(R() * 7)
      for (let j = 0; j < my; j++)
        for (let i = 0; i < mx; i++) {
          const cx = x + cw * (i + 0.5)
          const cy = t + ch * (j + 0.5)
          const rx = cw / 2 - 6
          const ry = ch / 2 - 8
          met(ctx, cx, cy, rx, ry)
          const kind = k++ % 7
          if (kind === 0) greens(ctx, cx, cy - 2, rx - 6, ry - 5, R, '#5fae4a')
          else if (kind === 1) balls(ctx, cx, cy - 2, rx - 6, ry - 5, R, 8, ['#e0442e', '#d9342a', '#ee5a3a'])
          else if (kind === 2) chilis(ctx, cx, cy - 2, rx - 10, ry - 8, R)
          else if (kind === 3) {
            // bí đỏ
            for (let s = 0; s < 3; s++) {
              const px = cx - rx * 0.45 + s * rx * 0.45
              const py = cy - 2 + (s % 2) * 6
              ell(ctx, px, py, 13, 11)
              fs(ctx, '#e07a2e', 1.8)
              for (const d of [-5, 0, 5]) line(ctx, [px + d, py - 10, px + d * 1.2, py + 10], 'rgba(150,60,20,0.4)', 1.1)
              line(ctx, [px, py - 11, px + 2, py - 15], '#4f7a2a', 2.5)
            }
          } else if (kind === 4) {
            // cà rốt
            for (let s = 0; s < 7; s++) {
              ctx.save()
              ctx.translate(cx - rx * 0.6 + s * (rx * 1.2) / 6, cy - 2 + (s % 2) * 4)
              ctx.rotate(0.5 + (s % 3) * 0.2)
              ctx.beginPath()
              ctx.moveTo(-3.5, -10)
              ctx.lineTo(3.5, -10)
              ctx.lineTo(0, 10)
              ctx.closePath()
              fs(ctx, '#ee8a3a', 1.3)
              line(ctx, [0, -10, -3, -16], '#5fae4a', 2)
              line(ctx, [0, -10, 3, -16], '#5fae4a', 2)
              ctx.restore()
            }
          } else if (kind === 5) balls(ctx, cx, cy - 2, rx - 6, ry - 5, R, 6, ['#9ad04a', '#b8dc5a'], '')
          else greens(ctx, cx, cy - 2, rx - 6, ry - 5, R, '#3f8a3a')
        }
      priceTag(ctx, x + w - 22, t + 12, '10K')
      return true
    }
    case 'drystall':
    case 'jarstall':
    case 'ricestall': {
      const t = sap(ctx, x, y, w, h, L, p.kind === 'drystall' ? '#9a6a44' : SAP)
      if (p.kind === 'drystall') {
        // các bao bố mở miệng (gạo, đậu xanh, đậu đỏ, nấm mèo, tiêu, mè) + mẹt khô cá
        const grains = ['#f4efe0', '#9ac04a', '#a8322a', '#3d2e2a', '#2a2420', '#efe2b8', '#d9a44a']
        const n = Math.max(2, Math.floor((w - 70) / 44))
        const sw = (w - 70) / n
        for (let k = 0; k < n; k++) {
          const g = grains[Math.floor(R() * grains.length)]
          openSack(ctx, x + 8 + sw * (k + 0.5), t + h - 16, sw / 2 - 6, 34, g, R, k % 2 ? '#d9c49a' : '#e6d6ac')
        }
        const mx = x + w - 34
        const my = t + h / 2
        met(ctx, mx, my, 28, 30)
        for (let k = 0; k < 4; k++) {
          ctx.save()
          ctx.translate(mx - 8 + (k % 2) * 16, my - 12 + Math.floor(k / 2) * 22)
          ctx.rotate(Math.PI / 2 + (k % 2 ? 0.15 : -0.1))
          ctx.beginPath()
          ctx.moveTo(-12, 0)
          ctx.quadraticCurveTo(-2, -7, 10, -2)
          ctx.lineTo(14, -5)
          ctx.lineTo(13, 0)
          ctx.lineTo(14, 5)
          ctx.lineTo(10, 2)
          ctx.quadraticCurveTo(-2, 7, -12, 0)
          ctx.closePath()
          fs(ctx, k % 2 ? '#d9a050' : '#e8b864', 1.4)
          line(ctx, [-8, 0, 8, 0], 'rgba(140,80,30,0.5)', 1)
          ctx.restore()
        }
      } else if (p.kind === 'jarstall') {
        // hũ mắm, chum mắm, vá múc
        const n = Math.floor((w - 60) / 30)
        for (let row = 0; row < 2; row++)
          for (let k = 0; k < n; k++) {
            const cx = x + 22 + k * 30 + row * 12
            const by = t + 28 + row * 32
            const kind = (k + row) % 3
            if (kind === 0) jar(ctx, cx, by, 11, 22, 'rgba(200,170,110,0.95)', '#c0533f', '#fffaf0')
            else if (kind === 1) jar(ctx, cx, by, 11, 20, '#8a5232', '#5e3a24')
            else jar(ctx, cx, by, 10, 24, 'rgba(170,110,70,0.95)', '#f2b632', '#f2d27a')
          }
        // chum mắm lớn mở nắp
        const cx = x + w - 30
        const by = t + h - 10
        jar(ctx, cx, by, 22, 40, '#7a4628', '#5e3a24')
        ell(ctx, cx, by - 40, 15, 6)
        fs(ctx, '#6b4a2b', 1.5)
        line(ctx, [cx + 4, by - 42, cx + 20, by - 64], INK, 4)
        line(ctx, [cx + 4, by - 42, cx + 20, by - 64], '#c7ced2', 2)
        priceTag(ctx, x + 16, t + h - 20, 'MẮM')
      } else {
        // thúng gạo, lon sữa bò làm đấu đong, bảng giá
        const grains = ['#f6f2e6', '#efe2c4', '#d9b48a']
        const n = Math.max(2, Math.floor(w / 78))
        const sw = w / n
        for (let k = 0; k < n; k++) {
          const cx = x + sw * (k + 0.5)
          thung(ctx, cx, t + h / 2 - 4, sw / 2 - 6, 14, (ccx, ccy, rx, ry) => {
            ell(ctx, ccx, ccy, rx, ry)
            ctx.fillStyle = grains[k % 3]
            ctx.fill()
            for (let i = 0; i < 30; i++) {
              circle(ctx, ccx + (R() - 0.5) * rx * 1.6, ccy + (R() - 0.5) * ry * 1.4, 0.9)
              ctx.fillStyle = 'rgba(160,130,80,0.6)'
              ctx.fill()
            }
            // lon đong
            rr(ctx, ccx + rx * 0.2, ccy - 8, 12, 12, 2)
            fs(ctx, '#c7ced2', 1.4)
            ctx.fillStyle = '#e0644c'
            ctx.fillRect(ccx + rx * 0.2 + 1, ccy - 4, 10, 4)
          })
          priceTag(ctx, cx - sw / 2 + 16, t + 8, ['15K', '22K', '18K'][k % 3])
        }
      }
      return true
    }
    case 'fruitstall': {
      // sạp trái cây dọc: chuối, xoài, thanh long, bưởi, chôm chôm
      const t = sap(ctx, x, y, w, h, L, BAMBOO)
      const rows = Math.floor(h / 48)
      for (let r = 0; r < rows; r++) {
        const cy = t + 24 + r * 48
        met(ctx, x + w / 2, cy, w / 2 - 6, 20, false)
        const k = r % 4
        if (k === 0) {
          for (let s = 0; s < 4; s++) {
            ctx.beginPath()
            ctx.arc(x + w / 2, cy + 6 - s * 4, 18, Math.PI * 1.15, Math.PI * 1.85)
            ctx.strokeStyle = INK
            ctx.lineWidth = 7
            ctx.stroke()
            ctx.strokeStyle = '#ffd24a'
            ctx.lineWidth = 4
            ctx.stroke()
          }
        } else if (k === 1) {
          // thanh long
          for (let s = 0; s < 3; s++) {
            const px = x + 24 + s * 24
            ell(ctx, px, cy, 11, 9)
            fs(ctx, '#e0447a', 1.6)
            for (const a of [-0.8, 0.8, 2.4]) {
              ell(ctx, px + Math.cos(a) * 9, cy + Math.sin(a) * 7, 4, 2, a)
              fs(ctx, '#7cc04a', 1)
            }
          }
        } else if (k === 2) balls(ctx, x + w / 2, cy, w / 2 - 12, 14, R, 9, ['#a8c84a', '#9ab84a'], '#4f7a2a')
        else {
          // chôm chôm
          for (let s = 0; s < 6; s++) {
            const px = x + 20 + (s % 3) * 28
            const py = cy - 4 + Math.floor(s / 3) * 9
            circle(ctx, px, py, 7)
            fs(ctx, '#d9342a', 1.4)
            for (let a = 0; a < Math.PI * 2; a += 0.8) line(ctx, [px + Math.cos(a) * 6, py + Math.sin(a) * 6, px + Math.cos(a) * 9, py + Math.sin(a) * 9], '#6fae3a', 1)
          }
        }
      }
      return true
    }
    case 'chestall': {
      // quầy chè: tủ kính phía trước chứa thố chè, mặt quầy có nồi, ly, thùng đá
      block(ctx, x, y, w, h, L, '#e6efe8', { r: 6, side: '#2fa79a' })
      const fy = y + h - L
      rr(ctx, x + 8, fy + 5, w - 16, L - 12, 3)
      fs(ctx, '#cfe8ef', 2)
      const pots = ['#a8322a', '#9ac04a', '#f6f2e6', '#3d2e2a', '#f2d27a', '#e8907e']
      for (let k = 0; k < 6; k++) {
        const px = x + 22 + k * ((w - 44) / 5)
        rr(ctx, px - 10, fy + 12, 20, L - 24, 4)
        fs(ctx, '#ffffff', 1.4)
        rr(ctx, px - 8, fy + 16, 16, L - 30, 3)
        ctx.fillStyle = pots[k]
        ctx.fill()
      }
      shine(ctx, x + 14, fy + 8, w - 28, 3, 0.6)
      ctx.font = `800 11px ${FONT}`
      // mặt quầy
      for (let k = 0; k < 3; k++) {
        const cx = x + 34 + k * 46
        const cy = ty + 34
        ell(ctx, cx, cy + 8, 18, 11)
        fs(ctx, '#9aa3a8', 2)
        ell(ctx, cx, cy, 18, 11)
        fs(ctx, '#c7ced2', 2)
        ell(ctx, cx, cy, 13, 7.5)
        ctx.fillStyle = pots[k * 2]
        ctx.fill()
      }
      // thùng đá đỏ + ly
      rr(ctx, x + w - 52, ty + 10, 40, 36, 6)
      fs(ctx, '#2f6fb5', 2.2)
      rr(ctx, x + w - 48, ty + 14, 32, 10, 3)
      fs(ctx, '#ffffff', 1.4)
      for (let k = 0; k < 5; k++) iceTea(ctx, x + 26 + k * 20, ty + h - 12)
      sign(ctx, x + w / 2, ty - 1, 'CHÈ BÀ BA', '#2fa79a')
      return true
    }
    case 'coalstove': {
      // bếp than tổ ong + nồi chè lớn + chồng than + quạt nan
      softShadow(ctx, () => rr(ctx, x + 4, y + 6, w, h, 10), 10, 0.34)
      const sx = x + 50
      const sy = y + h - 10
      // thân bếp lò đất
      ctx.beginPath()
      ctx.moveTo(sx - 34, sy - L)
      ctx.lineTo(sx + 34, sy - L)
      ctx.lineTo(sx + 30, sy)
      ctx.quadraticCurveTo(sx, sy + 8, sx - 30, sy)
      ctx.closePath()
      fs(ctx, '#b8603e', 3)
      ctx.save()
      ctx.clip()
      ctx.fillStyle = 'rgba(60,20,10,0.3)'
      ctx.fillRect(sx + 10, sy - L, 40, L + 10)
      line(ctx, [sx - 34, sy - L + 10, sx + 34, sy - L + 10], '#9aa3a8', 4)
      ctx.restore()
      // cửa lò có lửa
      rr(ctx, sx - 12, sy - 22, 24, 16, 6)
      fs(ctx, '#2a1a14', 2)
      const g = ctx.createRadialGradient(sx, sy - 14, 1, sx, sy - 14, 12)
      g.addColorStop(0, '#ffd24a')
      g.addColorStop(1, '#e0442e')
      ctx.fillStyle = g
      rr(ctx, sx - 9, sy - 19, 18, 10, 4)
      ctx.fill()
      // nồi chè
      const py = sy - L - 6
      rr(ctx, sx - 34, py - 26, 68, 30, 10)
      fs(ctx, '#aab4b9', 2.5)
      line(ctx, [sx - 44, py - 20, sx - 34, py - 20], INK, 6)
      line(ctx, [sx + 34, py - 20, sx + 44, py - 20], INK, 6)
      ell(ctx, sx, py - 26, 34, 16)
      fs(ctx, '#c7ced2', 2.5)
      ell(ctx, sx, py - 26, 28, 12)
      ctx.fillStyle = '#7a3a2a'
      ctx.fill()
      for (let k = 0; k < 8; k++) {
        circle(ctx, sx - 18 + R() * 36, py - 30 + R() * 8, 2.5)
        ctx.fillStyle = '#a8322a'
        ctx.fill()
      }
      line(ctx, [sx + 8, py - 28, sx + 30, py - 56], INK, 5)
      line(ctx, [sx + 8, py - 28, sx + 30, py - 56], '#d9a96a', 3)
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'
      ctx.lineWidth = 3
      for (const d of [-12, 4]) {
        ctx.beginPath()
        ctx.moveTo(sx + d, py - 40)
        ctx.bezierCurveTo(sx + d - 8, py - 52, sx + d + 8, py - 62, sx + d, py - 74)
        ctx.stroke()
      }
      // chồng than tổ ong
      for (let k = 0; k < 3; k++) {
        const cx = x + w - 34
        const cy = y + h - 16 - k * 14
        rr(ctx, cx - 18, cy - 6, 36, 14, 5)
        fs(ctx, '#2f2a33', 2)
        ell(ctx, cx, cy - 6, 18, 7)
        fs(ctx, '#3d3542', 2)
        for (let s = 0; s < 7; s++) {
          circle(ctx, cx - 9 + (s % 4) * 6 + (s > 3 ? 3 : 0), cy - 8 + (s > 3 ? 4 : 0), 1.6)
          ctx.fillStyle = '#15121a'
          ctx.fill()
        }
      }
      // quạt nan
      ctx.save()
      ctx.translate(x + w - 80, y + h - 20)
      ctx.rotate(-0.4)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, 22, -Math.PI * 0.85, -Math.PI * 0.15)
      ctx.closePath()
      fs(ctx, BAMBOO, 2)
      for (let a = -0.8; a <= -0.2; a += 0.12) line(ctx, [0, 0, Math.cos(a * Math.PI) * 20, Math.sin(a * Math.PI) * 20], 'rgba(140,95,40,0.5)', 1)
      line(ctx, [0, 0, 0, 14], '#8a6234', 4)
      ctx.restore()
      return true
    }
    case 'lowtable': {
      // bàn nhựa thấp + ghế đẩu nhựa + ly trà đá, chén chè
      const cols = ['#2f6fb5', '#2fa79a', '#f2b632', '#2f6fb5']
      const tx = x + 30
      const tw = w - 60
      const tyy = y + 30
      const th = h - 60
      plasticStool(ctx, x + w / 2 - 30, y + 18, cols[0])
      plasticStool(ctx, x + w / 2 + 30, y + 18, cols[1])
      plasticStool(ctx, x + 14, y + h / 2 + 10, cols[2])
      const t = table(ctx, tx, tyy, tw, th, L, '#4d8cc4', 6)
      ctx.save()
      rr(ctx, tx, t, tw, th, 6)
      ctx.clip()
      for (let xx = tx + 6; xx < tx + tw; xx += 10) line(ctx, [xx, t, xx, t + th], 'rgba(255,255,255,0.12)', 3)
      ctx.restore()
      iceTea(ctx, tx + 22, t + 26)
      iceTea(ctx, tx + tw - 22, t + th - 10)
      ell(ctx, tx + tw / 2, t + th / 2, 13, 9)
      fs(ctx, '#ffffff', 1.6)
      ell(ctx, tx + tw / 2, t + th / 2 - 1, 9, 6)
      ctx.fillStyle = '#9ac04a'
      ctx.fill()
      line(ctx, [tx + tw / 2 + 2, t + th / 2 - 2, tx + tw / 2 + 16, t + th / 2 - 10], '#c7ced2', 2.5)
      rr(ctx, tx + 10, t + th - 22, 18, 14, 3)
      fs(ctx, '#ffffff', 1.4)
      plasticStool(ctx, x + w - 14, y + h / 2 + 10, cols[3])
      plasticStool(ctx, x + w / 2, y + h + 4, cols[(Math.floor(x / 100) + 1) % 3])
      return true
    }
    case 'shopshelf': {
      // kệ tạp hoá: mì gói, nước mắm, nước ngọt, bánh kẹo
      const fy = tall(ctx, x, y, w, h, L, '#8a5a36', 14, 4)
      rr(ctx, x + 6, fy + 4, w - 12, L - 8, 2)
      ctx.fillStyle = '#4a2e1e'
      ctx.fill()
      const rows = 4
      const rh = (L - 8) / rows
      for (let r = 0; r < rows; r++) {
        const by = fy + 4 + (r + 1) * rh
        let xx = x + 9
        while (xx < x + w - 14) {
          const kind = (r + Math.floor(R() * 3)) % 4
          if (kind === 0) {
            // mì gói
            const c = ['#e0644c', '#f2b632', '#2fa79a'][Math.floor(R() * 3)]
            for (let s = 0; s < 3 && xx < x + w - 24; s++) {
              rr(ctx, xx, by - rh + 8, 14, rh - 10, 2)
              fs(ctx, c, 1.4)
              ctx.fillStyle = '#ffffff'
              ctx.fillRect(xx + 3, by - rh + 13, 8, 3)
              xx += 15
            }
          } else if (kind === 1) {
            // chai nước mắm
            for (let s = 0; s < 3 && xx < x + w - 20; s++) {
              rr(ctx, xx, by - rh + 12, 10, rh - 14, 3)
              fs(ctx, 'rgba(190,120,50,0.95)', 1.4)
              rr(ctx, xx + 3, by - rh + 7, 4, 6, 1)
              fs(ctx, '#e0644c', 1)
              ctx.fillStyle = '#fffaf0'
              ctx.fillRect(xx + 1.5, by - rh + 20, 7, 5)
              xx += 12
            }
          } else if (kind === 2) {
            // lon nước ngọt
            for (let s = 0; s < 4 && xx < x + w - 18; s++) {
              rr(ctx, xx, by - 18, 9, 16, 2)
              fs(ctx, s % 2 ? '#c0302a' : '#4d8cc4', 1.3)
              xx += 10
            }
          } else {
            // bịch bánh
            const c = ['#9b6bd6', '#f08fb0', '#7cc04a'][Math.floor(R() * 3)]
            rr(ctx, xx, by - rh + 10, 24, rh - 12, 6)
            fs(ctx, c, 1.4)
            circle(ctx, xx + 12, by - rh / 2 + 2, 4)
            ctx.fillStyle = '#fffaf0'
            ctx.fill()
            xx += 26
          }
          xx += 3
        }
        rr(ctx, x + 3, by - 3, w - 6, 6, 1)
        fs(ctx, '#a8744a', 1.6)
      }
      return true
    }
    case 'shopcounter': {
      // tủ kính quầy: hũ kẹo trên mặt, máy tính, quạt
      block(ctx, x, y, w, h, L, '#cfe8ef', { r: 5, side: '#8a5a36' })
      const fy = y + h - L
      rr(ctx, x + 8, fy + 5, w - 16, L - 12, 3)
      fs(ctx, '#bfe0ea', 1.8)
      for (let k = 0; k < 7; k++) {
        rr(ctx, x + 14 + k * 26, fy + 12, 20, L - 24, 3)
        fs(ctx, ['#f2b632', '#e0644c', '#2fa79a', '#9b6bd6'][k % 4], 1.3)
      }
      shine(ctx, x + 12, fy + 8, w - 24, 3, 0.6)
      // mặt kính
      rr(ctx, x + 6, ty + 6, w - 12, h - 12, 4)
      ctx.fillStyle = 'rgba(255,255,255,0.35)'
      ctx.fill()
      for (let k = 0; k < 3; k++) {
        const cx = x + 30 + k * 34
        jar(ctx, cx, ty + h / 2 + 10, 12, 26, 'rgba(220,240,245,0.85)', '#e0644c')
        for (let s = 0; s < 4; s++) {
          circle(ctx, cx - 5 + (s % 2) * 9, ty + h / 2 - 2 + Math.floor(s / 2) * 7, 3)
          ctx.fillStyle = ['#e0644c', '#f2b632', '#2fa79a', '#9b6bd6'][(s + k) % 4]
          ctx.fill()
        }
      }
      rr(ctx, x + w - 56, ty + 18, 28, 36, 4)
      fs(ctx, '#3d3542', 1.8)
      rr(ctx, x + w - 52, ty + 22, 20, 8, 2)
      fs(ctx, '#bfe8a0', 1)
      for (let s = 0; s < 6; s++) {
        rr(ctx, x + w - 52 + (s % 3) * 7, ty + 34 + Math.floor(s / 3) * 8, 5, 5, 1)
        ctx.fillStyle = '#c7ced2'
        ctx.fill()
      }
      return true
    }
    case 'thantai': {
      // bàn thờ Thần Tài – Ông Địa đặt sát đất
      const c = '#b0302a'
      block(ctx, x, y, w, h, L * 0.45, '#8a2a22', { r: 4, side: '#6e1e18' })
      const t0 = y - L * 0.45
      // khám thờ
      const kx = x + 8
      const kw = w - 16
      rr(ctx, kx, t0 - L * 0.65, kw, L * 0.65 + 8, 3)
      fs(ctx, c, 2.5)
      rr(ctx, kx + 8, t0 - L * 0.55, kw - 16, L * 0.5, 2)
      fs(ctx, '#3a1410', 2)
      // tượng
      for (const s of [-1, 1]) {
        circle(ctx, kx + kw / 2 + s * 10, t0 - L * 0.42, 6)
        fs(ctx, '#f2d27a', 1.4)
        rr(ctx, kx + kw / 2 + s * 10 - 7, t0 - L * 0.36, 14, 14, 4)
        fs(ctx, s < 0 ? '#e3b04a' : '#c0533f', 1.4)
      }
      // mái cong
      ctx.beginPath()
      ctx.moveTo(kx - 10, t0 - L * 0.62)
      ctx.quadraticCurveTo(kx + kw / 2, t0 - L * 0.62 - 26, kx + kw + 10, t0 - L * 0.62)
      ctx.lineTo(kx + kw - 4, t0 - L * 0.66 + 4)
      ctx.lineTo(kx + 4, t0 - L * 0.66 + 4)
      ctx.closePath()
      fs(ctx, '#e3b04a', 2.5)
      // bát nhang + nhang + đèn
      ell(ctx, x + w / 2, t0 + h * 0.55, 10, 5)
      fs(ctx, '#d9c8a6', 1.8)
      for (const d of [-3, 0, 3]) {
        line(ctx, [x + w / 2 + d, t0 + h * 0.55, x + w / 2 + d * 1.4, t0 + h * 0.55 - 20], '#c0533f', 1.6)
        circle(ctx, x + w / 2 + d * 1.4, t0 + h * 0.55 - 21, 1.6)
        ctx.fillStyle = '#ffb05a'
        ctx.fill()
      }
      for (const s of [-1, 1]) bulbGlow(ctx, x + w / 2 + s * 26, t0 + h * 0.4, 16, '#ff7a4a')
      // dĩa trái cây
      balls(ctx, x + 18, t0 + h * 0.6, 10, 6, R, 4, ['#f2b632', '#e0644c'], '')
      return true
    }
    case 'sackpile': {
      // bao gạo chất thành đống ba tầng
      softShadow(ctx, () => rr(ctx, x + 4, y + h - 40, w - 8, 44, 20), 10, 0.34)
      const sack = (sx: number, sy: number, sw: number, sh: number, logo: string) => {
        ctx.beginPath()
        ctx.moveTo(sx + 8, sy)
        ctx.quadraticCurveTo(sx + sw / 2, sy - 7, sx + sw - 8, sy)
        ctx.quadraticCurveTo(sx + sw + 6, sy + sh / 2, sx + sw - 4, sy + sh)
        ctx.quadraticCurveTo(sx + sw / 2, sy + sh + 6, sx + 4, sy + sh)
        ctx.quadraticCurveTo(sx - 6, sy + sh / 2, sx + 8, sy)
        ctx.closePath()
        fs(ctx, '#efe6cc', 2.5)
        ctx.save()
        ctx.clip()
        for (let yy = sy; yy < sy + sh + 6; yy += 4) line(ctx, [sx - 6, yy, sx + sw + 6, yy], 'rgba(160,130,80,0.22)', 1)
        ctx.fillStyle = 'rgba(150,120,70,0.25)'
        ctx.fillRect(sx, sy + sh * 0.62, sw, sh)
        ctx.restore()
        rr(ctx, sx + sw / 2 - 16, sy + sh / 2 - 7, 32, 14, 3)
        fs(ctx, logo, 1.4)
        ctx.font = `800 8px ${FONT}`
        ctx.fillStyle = '#fffaf0'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('GẠO', sx + sw / 2, sy + sh / 2)
        line(ctx, [sx + 10, sy + 3, sx + sw - 10, sy + 3], 'rgba(120,90,50,0.6)', 2)
      }
      const sw = w / 3
      const sh = h * 0.42
      const logos = ['#2fa79a', '#c0533f', '#2f6fb5']
      for (let k = 0; k < 3; k++) sack(x + k * sw + 2, y + h - sh - 4, sw - 4, sh, logos[k])
      for (let k = 0; k < 2; k++) sack(x + sw * 0.5 + k * sw + 2, y + h - sh * 2 - 12, sw - 4, sh, logos[(k + 1) % 3])
      sack(x + sw + 2, y + h - sh * 3 - 20, sw - 4, sh, logos[0])
      return true
    }
    case 'handcart': {
      // xe đẩy hàng: sàn ván, tay đẩy, bốn bánh nhỏ, chở thùng
      softShadow(ctx, () => rr(ctx, x + 4, y + h - 50, w - 40, 50, 8), 8, 0.32)
      for (const [wx, wy] of [
        [x + 14, y + h - 12],
        [x + w - 56, y + h - 12],
      ]) {
        circle(ctx, wx, wy, 10)
        fs(ctx, '#2a2530', 2.2)
        circle(ctx, wx, wy, 3.5)
        ctx.fillStyle = '#9aa3a8'
        ctx.fill()
      }
      const t = y + h - L - 18
      rr(ctx, x, t + 6, w - 40, h - 26, 4)
      fs(ctx, '#3d3542', 2.5)
      rr(ctx, x, t, w - 40, h - 26, 4)
      fs(ctx, '#b98454', 2.5)
      for (let yy = t + 12; yy < t + h - 30; yy += 12) line(ctx, [x + 3, yy, x + w - 43, yy], 'rgba(90,55,30,0.5)', 1.5)
      // tay đẩy ống sắt
      line(ctx, [x + w - 40, t + 4, x + w - 8, t - 26], INK, 7)
      line(ctx, [x + w - 40, t + h - 30, x + w - 8, t + h - 60], INK, 7)
      line(ctx, [x + w - 40, t + 4, x + w - 8, t - 26], '#9aa3a8', 3.5)
      line(ctx, [x + w - 40, t + h - 30, x + w - 8, t + h - 60], '#9aa3a8', 3.5)
      line(ctx, [x + w - 8, t - 26, x + w - 8, t + h - 60], INK, 8)
      line(ctx, [x + w - 8, t - 26, x + w - 8, t + h - 60], '#e0644c', 4)
      block(ctx, x + 12, t + h - 34, 56, 44, 24, '#d4a465', { r: 3, noShadow: true })
      ctx.fillStyle = '#e8d4a8'
      ctx.fillRect(x + 36, t + h - 34 - 24 + 2, 8, 40)
      block(ctx, x + 76, t + h - 36, 44, 36, 20, '#c99556', { r: 3, noShadow: true })
      return true
    }
    case 'crates': {
      // sọt gỗ cà chua + két nhựa
      const crate = (cx: number, cy: number, cw: number, ch: number, cl: number, top: (t: number) => void, plastic?: string, noShadow = false) => {
        block(ctx, cx, cy, cw, ch, cl, plastic ?? '#c99a5e', { r: 3, noShadow, side: plastic ? dk(plastic, 0.25) : '#a07440' })
        const fy = cy + ch - cl
        if (!plastic) {
          for (let k = 1; k < 3; k++) line(ctx, [cx + 3, fy + (cl / 3) * k, cx + cw - 3, fy + (cl / 3) * k], 'rgba(80,45,20,0.55)', 2)
        } else {
          for (let k = 0; k < Math.floor(cw / 14); k++) {
            rr(ctx, cx + 6 + k * 14, fy + 6, 8, cl - 12, 2)
            ctx.fillStyle = rgba(dk(plastic, 0.45), 0.7)
            ctx.fill()
          }
        }
        ctx.save()
        rr(ctx, cx + 5, cy - cl + 5, cw - 10, ch - 10, 2)
        ctx.clip()
        ctx.fillStyle = '#5e3a24'
        ctx.fillRect(cx, cy - cl, cw, ch)
        top(cy - cl)
        ctx.restore()
      }
      crate(x, y + 10, 100, h - 10, L * 0.55, (t) => balls(ctx, x + 50, t + (h - 10) / 2, 46, (h - 10) / 2 - 4, R, 8, ['#e0442e', '#d9342a', '#ee5a3a']))
      crate(x + 108, y + 30, 100, h - 30, L * 0.5, (t) => balls(ctx, x + 158, t + (h - 30) / 2, 46, (h - 30) / 2 - 4, R, 9, ['#f2b632', '#e8a030']), '#2f6fb5')
      crate(x + 10, y + 10 - L * 0.55 + 6, 84, h - 34, L * 0.45, (t) => balls(ctx, x + 52, t + (h - 34) / 2, 38, (h - 34) / 2 - 4, R, 7, ['#9ad04a', '#7cc04a']), '#f2b632', true)
      return true
    }
    case 'keng': {
      // giá kẻng: hai cột gỗ, xà ngang có mái tôn nhỏ, quả kẻng (vỏ bom cũ) treo xích, thanh gõ
      const cx = x + w / 2
      softShadow(ctx, () => rr(ctx, x - 6, y + 4, w + 16, h, 14), 14, 0.36)
      const wood = '#7a4a2e'
      for (const px of [x - 2, x + w - 12]) {
        rr(ctx, px, ty - 50, 14, L + 50 + h - 6, 4)
        fs(ctx, wood, 3)
        line(ctx, [px + 4, ty - 44, px + 4, y + h - 12], 'rgba(255,220,170,0.35)', 2)
        rr(ctx, px - 6, y + h - 10, 26, 12, 3)
        fs(ctx, dk(wood, 0.2), 2.5)
      }
      // mái tôn nhỏ
      ctx.beginPath()
      ctx.moveTo(x - 22, ty - 52)
      ctx.lineTo(cx, ty - 76)
      ctx.lineTo(x + w + 22, ty - 52)
      ctx.lineTo(x + w + 16, ty - 44)
      ctx.lineTo(x - 16, ty - 44)
      ctx.closePath()
      fs(ctx, '#7f8f96', 3)
      for (let k = -5; k <= 5; k++) line(ctx, [cx + k * 11, ty - 74 + Math.abs(k) * 2.2, cx + k * 14, ty - 46], 'rgba(40,50,60,0.35)', 1.5)
      rr(ctx, x - 10, ty - 48, w + 20, 12, 4)
      fs(ctx, dk(wood, 0.1), 3)
      // xích
      for (let k = 0; k < 4; k++) {
        ell(ctx, cx, ty - 32 + k * 7, 3, 4.5)
        ctx.strokeStyle = INK
        ctx.lineWidth = 2
        ctx.stroke()
      }
      // quả kẻng
      const ky = ty - 6
      ctx.beginPath()
      ctx.moveTo(cx - 13, ky)
      ctx.lineTo(cx + 13, ky)
      ctx.quadraticCurveTo(cx + 17, ky + 30, cx + 14, ky + 54)
      ctx.quadraticCurveTo(cx, ky + 66, cx - 14, ky + 54)
      ctx.quadraticCurveTo(cx - 17, ky + 30, cx - 13, ky)
      ctx.closePath()
      fs(ctx, '#55606a', 3.5)
      ctx.save()
      ctx.clip()
      ctx.fillStyle = 'rgba(255,255,255,0.22)'
      ctx.fillRect(cx - 11, ky, 6, 70)
      ctx.fillStyle = 'rgba(20,20,30,0.35)'
      ctx.fillRect(cx + 5, ky, 14, 70)
      ctx.fillStyle = 'rgba(160,90,40,0.35)'
      ctx.fillRect(cx - 16, ky + 38, 34, 6)
      ctx.restore()
      for (const yy of [ky + 14, ky + 40]) line(ctx, [cx - 14, yy, cx + 14, yy], 'rgba(30,30,40,0.6)', 2)
      rr(ctx, cx - 9, ky - 6, 18, 8, 3)
      fs(ctx, '#3d3542', 2)
      // thanh gõ treo bên
      line(ctx, [x + w - 6, ty - 36, x + w + 4, ty + 34], INK, 7)
      line(ctx, [x + w - 6, ty - 36, x + w + 4, ty + 34], '#9aa3a8', 3.5)
      // bảng KẺNG
      sign(ctx, x + 18, y + h - 28, 'KẺNG', '#c0533f')
      return true
    }
    case 'mieu': {
      // miếu Ông Địa gốc đa: bệ gạch, tường vàng, mái ngói đỏ cong
      const c = '#f2d27a'
      block(ctx, x - 6, y + 6, w + 12, h - 6, 18, '#b4573e', { r: 4, side: '#8a3a2a' })
      const by = y + h - 18
      // thân miếu
      rr(ctx, x + 6, by - L - 12, w - 12, L - 4, 3)
      fs(ctx, c, 2.8)
      ctx.save()
      rr(ctx, x + 6, by - L - 12, w - 12, L - 4, 3)
      ctx.clip()
      ctx.fillStyle = 'rgba(150,90,30,0.25)'
      ctx.fillRect(x + w * 0.6, by - L - 12, w, L)
      ctx.restore()
      // khám trong
      rr(ctx, x + w / 2 - 18, by - L + 4, 36, L - 26, 3)
      fs(ctx, '#3a1410', 2.2)
      circle(ctx, x + w / 2, by - L + 18, 7)
      fs(ctx, '#e3b04a', 1.5)
      bulbGlow(ctx, x + w / 2, by - L + 20, 26, '#ff8a4a')
      // câu đối đỏ
      for (const s of [-1, 1]) {
        rr(ctx, x + w / 2 + s * 30 - 5, by - L + 2, 10, L - 24, 2)
        fs(ctx, '#c0302a', 1.4)
      }
      // mái ngói
      ctx.beginPath()
      ctx.moveTo(x - 10, by - L - 6)
      ctx.quadraticCurveTo(x - 4, by - L - 16, x + 8, by - L - 20)
      ctx.lineTo(x + w / 2, by - L - 40)
      ctx.lineTo(x + w - 8, by - L - 20)
      ctx.quadraticCurveTo(x + w + 4, by - L - 16, x + w + 10, by - L - 6)
      ctx.lineTo(x + w - 2, by - L - 10)
      ctx.lineTo(x + 2, by - L - 10)
      ctx.closePath()
      fs(ctx, '#b8442e', 3)
      ctx.save()
      ctx.clip()
      for (let k = -8; k <= 8; k++) line(ctx, [x + w / 2 + k * 8, by - L - 40, x + w / 2 + k * 11, by - L - 4], 'rgba(90,25,15,0.4)', 1.5)
      ctx.restore()
      circle(ctx, x + w / 2, by - L - 42, 5)
      fs(ctx, '#e3b04a', 1.8)
      // bát nhang trước miếu
      ell(ctx, x + w / 2, y + h - 2, 12, 6)
      fs(ctx, '#d9c8a6', 2)
      for (const d of [-4, 0, 4]) {
        line(ctx, [x + w / 2 + d, y + h - 4, x + w / 2 + d * 1.5, y + h - 26], '#c0533f', 1.6)
        circle(ctx, x + w / 2 + d * 1.5, y + h - 27, 1.6)
        ctx.fillStyle = '#ffb05a'
        ctx.fill()
      }
      return true
    }
    case 'ganh': {
      // gánh hàng rong đặt xuống đất: đòn gánh tre, hai thúng xôi/bánh, nón lá
      const r = h / 2 + 4
      thung(ctx, x + r, y + h / 2, r, 16, (cx, cy, rx, ry) => {
        ell(ctx, cx, cy, rx, ry)
        ctx.fillStyle = '#4f9a46'
        ctx.fill()
        for (let k = 0; k < 5; k++) {
          rr(ctx, cx - rx * 0.6 + k * rx * 0.28, cy - 6 + (k % 2) * 4, 12, 10, 3)
          fs(ctx, ['#f2d27a', '#ffffff', '#9ac04a'][k % 3], 1.2)
        }
      })
      thung(ctx, x + w - r, y + h / 2, r, 16, (cx, cy, rx, ry) => {
        ell(ctx, cx, cy, rx, ry)
        ctx.fillStyle = '#efe6cc'
        ctx.fill()
        balls(ctx, cx, cy, rx, ry, R, 6, ['#f2b632', '#e8a030', '#9ad04a'], '')
      })
      // dây quang + đòn gánh
      for (const cx of [x + r, x + w - r]) {
        line(ctx, [cx - r * 0.7, y + h / 2 - 4, cx, y - 26], '#7a4f2c', 1.6)
        line(ctx, [cx + r * 0.7, y + h / 2 - 4, cx, y - 26], '#7a4f2c', 1.6)
      }
      line(ctx, [x + 4, y - 22, x + w - 4, y - 30], INK, 8)
      line(ctx, [x + 4, y - 22, x + w - 4, y - 30], '#d9b26a', 5)
      line(ctx, [x + 8, y - 24, x + w - 8, y - 31], 'rgba(255,240,200,0.6)', 1.5)
      nonLa(ctx, x + w / 2, y + h - 6, 18)
      return true
    }
    case 'pa': {
      // bàn phát thanh: amply, micro, đài cát-sét; loa phóng thanh trên cột
      // cột loa
      rr(ctx, x + w - 20, ty - 90, 8, 96, 3)
      fs(ctx, '#9aa3a8', 2)
      for (const s of [-1, 1]) {
        ctx.save()
        ctx.translate(x + w - 16, ty - 80)
        ctx.scale(s, 1)
        ctx.beginPath()
        ctx.moveTo(2, -4)
        ctx.lineTo(30, -16)
        ctx.lineTo(32, 14)
        ctx.lineTo(2, 4)
        ctx.closePath()
        fs(ctx, '#d6dde0', 2.2)
        ell(ctx, 31, -1, 4, 15)
        fs(ctx, '#3d3542', 2)
        ctx.restore()
      }
      const t = table(ctx, x, y, w - 30, h, L, '#a8744a', 5)
      // amply (khối đen, núm vặn ở mặt trước)
      block(ctx, x + 8, t + 30, 70, h - 42, 18, '#2a2530', { r: 3, noShadow: true })
      const af = t + 30 + h - 42 - 18
      for (let k = 0; k < 4; k++) {
        circle(ctx, x + 18 + k * 14, af + 9, 3.5)
        fs(ctx, '#c7ced2', 1.2)
      }
      circle(ctx, x + 72, af + 9, 2)
      ctx.fillStyle = '#7cff9a'
      ctx.fill()
      for (let k = 0; k < 4; k++) line(ctx, [x + 16, t + 18 + k * 5, x + 70, t + 18 + k * 5], 'rgba(255,255,255,0.12)', 1.5)
      // đài cát-sét
      rr(ctx, x + 84, t + h - 34, 40, 22, 4)
      fs(ctx, '#c0533f', 1.8)
      for (const d of [0, 22]) {
        circle(ctx, x + 93 + d, t + h - 23, 5)
        fs(ctx, '#3d3542', 1.2)
      }
      // micro trên chân
      ell(ctx, x + 104, t + 34, 9, 5)
      fs(ctx, '#3d3542', 1.6)
      line(ctx, [x + 104, t + 34, x + 108, t + 10], INK, 3)
      rr(ctx, x + 103, t + 0, 11, 14, 5)
      fs(ctx, '#9aa3a8', 1.8)
      // dây điện
      ctx.beginPath()
      ctx.moveTo(x + 78, t + 26)
      ctx.bezierCurveTo(x + 100, t + 50, x + 130, t + 30, x + w - 16, t - 10)
      ctx.strokeStyle = INK
      ctx.lineWidth = 2
      ctx.stroke()
      return true
    }
  }
  return false
}

function speckleDots(ctx: C, x: number, y: number, w: number, h: number, R: () => number) {
  ctx.fillStyle = 'rgba(160,175,180,0.5)'
  for (let i = 0; i < (w * h) / 60; i++) {
    circle(ctx, x + R() * w, y + R() * h, 0.9)
    ctx.fill()
  }
}

function bulbGlow(ctx: C, x: number, y: number, r: number, col = '#ffd890') {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r)
  g.addColorStop(0, rgba(col, 0.6))
  g.addColorStop(1, rgba(col, 0))
  ctx.fillStyle = g
  circle(ctx, x, y, r)
  ctx.fill()
  circle(ctx, x, y, 3)
  ctx.fillStyle = '#fff4d0'
  ctx.fill()
}

/* ===================== ĐỒ TRÒN ===================== */

export function drawMarketCircle(ctx: C, c: Circle & { kind: CircleKind }, R: () => number): boolean {
  const { x, y, r } = c
  switch (c.kind) {
    case 'met': {
      met(ctx, x, y - 4, r, r * 0.62)
      const k = Math.floor(x / 100) % 3
      if (k === 0) greens(ctx, x, y - 6, r - 8, r * 0.62 - 6, R, '#5fae4a')
      else if (k === 1) balls(ctx, x, y - 6, r - 8, r * 0.62 - 6, R, 7, ['#f2b632', '#9ad04a'], '')
      else {
        // hành tím + tỏi
        for (let i = 0; i < 12; i++) {
          const px = x + (R() - 0.5) * r * 1.3
          const py = y - 6 + (R() - 0.5) * r * 0.7
          ell(ctx, px, py, 6, 5)
          fs(ctx, i % 3 ? '#a8546a' : '#f4efe0', 1.3)
        }
      }
      return true
    }
    case 'candong': {
      // cân đồng hồ trên ghế đẩu
      softShadow(ctx, () => ell(ctx, x + 2, y + 4, r, r * 0.5), 6, 0.36)
      rr(ctx, x - r * 0.8, y - 26, r * 1.6, 28, 5)
      fs(ctx, '#e0644c', 2.5)
      ctx.save()
      rr(ctx, x - r * 0.8, y - 26, r * 1.6, 28, 5)
      ctx.clip()
      ctx.fillStyle = 'rgba(80,20,15,0.3)'
      ctx.fillRect(x + r * 0.2, y - 26, r, 30)
      ctx.restore()
      circle(ctx, x, y - 14, r * 0.55)
      fs(ctx, '#fffaf0', 2)
      for (let a = -2.4; a <= 0.8; a += 0.4) line(ctx, [x + Math.cos(a) * r * 0.42, y - 14 + Math.sin(a) * r * 0.42, x + Math.cos(a) * r * 0.5, y - 14 + Math.sin(a) * r * 0.5], INK, 1)
      line(ctx, [x, y - 14, x + 6, y - 21], '#c0302a', 1.6)
      ell(ctx, x, y - 30, r, r * 0.4)
      fs(ctx, ALU, 2.5)
      ell(ctx, x, y - 30, r * 0.7, r * 0.26)
      ctx.strokeStyle = 'rgba(90,100,110,0.5)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      fish(ctx, x, y - 32, 30, 0.2, '#8a9aa0')
      return true
    }
    case 'thot': {
      // khúc gỗ làm thớt, dao phay cắm
      softShadow(ctx, () => ell(ctx, x + 3, y + 4, r * 1.05, r * 0.55), 8, 0.38)
      const hh = 34
      rr(ctx, x - r, y - hh, r * 2, hh, r * 0.4)
      fs(ctx, '#8a5a36', 3)
      ctx.save()
      rr(ctx, x - r, y - hh, r * 2, hh, r * 0.4)
      ctx.clip()
      for (let k = 0; k < 6; k++) {
        const bx = x - r + 6 + R() * (r * 2 - 12)
        line(ctx, [bx, y - hh + 8, bx + (R() - 0.5) * 4, y - 2], 'rgba(50,25,10,0.45)', 2)
      }
      ctx.fillStyle = 'rgba(40,20,10,0.25)'
      ctx.fillRect(x + r * 0.3, y - hh, r, hh)
      ctx.restore()
      ell(ctx, x, y - hh, r, r * 0.55)
      fs(ctx, '#e0b47a', 3)
      for (const k of [0.3, 0.55, 0.8]) {
        ell(ctx, x, y - hh, r * k, r * 0.55 * k)
        ctx.strokeStyle = 'rgba(150,100,50,0.45)'
        ctx.lineWidth = 1.3
        ctx.stroke()
      }
      // dao cắm
      ctx.beginPath()
      ctx.moveTo(x - 6, y - hh - 2)
      ctx.lineTo(x + 20, y - hh - 2)
      ctx.lineTo(x + 22, y - hh - 24)
      ctx.lineTo(x - 4, y - hh - 22)
      ctx.closePath()
      fs(ctx, '#d6dde0', 2)
      shine(ctx, x - 2, y - hh - 20, 18, 3, 0.6)
      rr(ctx, x + 2, y - hh - 38, 8, 16, 3)
      fs(ctx, '#5e3a24', 1.8)
      return true
    }
    case 'gatepost': {
      // cột cổng chợ xây gạch, đỉnh có đèn lồng
      softShadow(ctx, () => rr(ctx, x - r - 2, y - r * 0.4, r * 2 + 8, r, 6), 8, 0.4)
      const hh = 104
      rr(ctx, x - r, y - hh, r * 2, hh + 4, 3)
      fs(ctx, '#c46e4a', 3)
      ctx.save()
      rr(ctx, x - r, y - hh, r * 2, hh + 4, 3)
      ctx.clip()
      for (let yy = y - hh; yy < y + 4; yy += 9) {
        line(ctx, [x - r, yy, x + r, yy], 'rgba(255,220,200,0.3)', 1.5)
        for (let xx = x - r + ((Math.round(yy / 9) % 2) * 9); xx < x + r; xx += 18) line(ctx, [xx, yy, xx, yy + 9], 'rgba(80,25,15,0.4)', 1.4)
      }
      ctx.fillStyle = 'rgba(60,20,10,0.28)'
      ctx.fillRect(x + r * 0.35, y - hh, r, hh + 4)
      ctx.restore()
      rr(ctx, x - r - 5, y - hh - 10, r * 2 + 10, 12, 3)
      fs(ctx, '#e8dcc6', 2.5)
      // đèn lồng đỏ trên đỉnh
      const ly = y - hh - 30
      const g = ctx.createRadialGradient(x, ly, 2, x, ly, 46)
      g.addColorStop(0, 'rgba(255,170,100,0.45)')
      g.addColorStop(1, 'rgba(255,170,100,0)')
      ctx.fillStyle = g
      circle(ctx, x, ly, 46)
      ctx.fill()
      ell(ctx, x, ly, 14, 13)
      fs(ctx, '#d9402e', 2.5)
      ell(ctx, x, ly, 6, 13)
      ctx.strokeStyle = 'rgba(255,200,120,0.6)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      rr(ctx, x - 7, ly - 15, 14, 5, 1)
      fs(ctx, '#e3b04a', 1.5)
      rr(ctx, x - 7, ly + 11, 14, 5, 1)
      fs(ctx, '#e3b04a', 1.5)
      return true
    }
  }
  return false
}

