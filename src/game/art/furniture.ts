import { INK, block, bevel, circle, dk, ell, fs, line, lt, rgba, rr, shine, softShadow, type C } from './paint'

/* Mảnh ghép đồ đạc dùng lại: bàn có chân, ghế, khối cao sát tường, sách, chậu cây nhỏ… */

export const WOOD = '#b98454'
export const WOOD_D = '#8a5a3a'
export const WOOD_L = '#d9a96a'
export const CREAM = '#f6efe2'
export const WHITE = '#f4f7f7'
export const METAL = '#a9b4ba'
export const DARK = '#3d3542'
export const CORAL = '#e0644c'
export const TEAL = '#2fa79a'
export const MUSTARD = '#f2b632'
export const BLUE = '#4d8cc4'
export const LEAF = '#5fae4a'
export const BOOKS = ['#e0644c', '#2fa79a', '#f2b632', '#4d8cc4', '#9b6bd6', '#f08fb0', '#7cc04a', '#e8dcc0', '#c0533f', '#3d6bb5']

/** đồ cao sát tường: mặt trước cao L, mặt trên chỉ hở một dải mỏng (mắt nhìn chéo từ dưới) */
export function tall(ctx: C, x: number, y: number, w: number, h: number, L: number, color: string, topD = 16, r = 5) {
  const fy = y + h - L
  softShadow(ctx, () => rr(ctx, x - 2, y + h - 14, w + 10, 20, 8), 7, 0.42)
  rr(ctx, x, fy, w, L, r)
  fs(ctx, color)
  bevel(ctx, x, fy, w, L, r, color, 0.9)
  ctx.fillStyle = rgba(dk(color, 0.4), 0.55)
  ctx.fillRect(x + 3, y + h - 7, w - 6, 5)
  rr(ctx, x, fy, w, L, r)
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.stroke()
  rr(ctx, x - 2, fy - topD, w + 4, topD + 4, r)
  fs(ctx, lt(color, 0.14))
  line(ctx, [x + 4, fy - topD + 4, x + w - 4, fy - topD + 4], rgba(lt(color, 0.6), 0.8), 2)
  return fy
}

/** bàn có bốn chân, mặt bàn dày 8 */
export function table(ctx: C, x: number, y: number, w: number, h: number, L: number, top: string, r = 8, shadow = true) {
  const ty = y - L
  if (shadow) softShadow(ctx, () => rr(ctx, x + 6, y + 4, w - 6, h - 4, r), 14, 0.3)
  const leg = dk(top, 0.32)
  for (const lx of [x + 8, x + w - 22]) {
    rr(ctx, lx, ty + h - 4, 14, L + 4, 3)
    fs(ctx, leg, 2.5)
  }
  rr(ctx, x, ty + 7, w, h, r)
  fs(ctx, dk(top, 0.22))
  rr(ctx, x, ty, w, h, r)
  fs(ctx, top)
  bevel(ctx, x, ty, w, h, r, top)
  rr(ctx, x, ty, w, h, r)
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.stroke()
  return ty
}

/** ghế tựa. face = hướng người ngồi nhìn về: 'n' tựa lưng phía nam (gần mắt), 's' tựa phía bắc */
export function chair(ctx: C, cx: number, cy: number, face: 'n' | 's' | 'e' | 'w', c: string, seat?: string) {
  const s = 36
  const back = () => {
    if (face === 's') {
      rr(ctx, cx - s / 2, cy - s / 2 - 46, s, 32, 6)
      fs(ctx, c, 2.5)
      rr(ctx, cx - s / 2 + 6, cy - s / 2 - 40, s - 12, 9, 3)
      fs(ctx, lt(c, 0.25), 0)
    }
  }
  back()
  if (face === 'w') {
    rr(ctx, cx + s / 2 - 8, cy - s / 2 - 42, 12, s + 32, 5)
    fs(ctx, c, 2.5)
  }
  block(ctx, cx - s / 2, cy - s / 2, s, s, 16, seat ?? c, { r: 6, lw: 2.5 })
  if (seat) {
    rr(ctx, cx - s / 2 + 5, cy - s / 2 - 13, s - 10, s - 12, 6)
    fs(ctx, lt(seat, 0.12), 0)
  }
  if (face === 'e') {
    rr(ctx, cx - s / 2 - 4, cy - s / 2 - 42, 12, s + 32, 5)
    fs(ctx, c, 2.5)
  }
  if (face === 'n') {
    rr(ctx, cx - s / 2, cy + s / 2 - 46, s, 34, 6)
    fs(ctx, c, 2.5)
    rr(ctx, cx - s / 2 + 6, cy + s / 2 - 40, s - 12, 9, 3)
    fs(ctx, lt(c, 0.25), 0)
  }
}

/** ghế đẩu tròn */
export function stool(ctx: C, cx: number, cy: number, c: string) {
  softShadow(ctx, () => ell(ctx, cx + 2, cy + 4, 18, 9), 6, 0.35)
  rr(ctx, cx - 14, cy - 18, 28, 20, 5)
  fs(ctx, dk(c, 0.3), 2.5)
  ell(ctx, cx, cy - 18, 17, 10)
  fs(ctx, c, 2.5)
  ell(ctx, cx - 4, cy - 21, 7, 3)
  ctx.fillStyle = 'rgba(255,255,255,0.3)'
  ctx.fill()
}

/** một hàng sách đứng trên kệ, từ x0 tới x1, đáy y, cao tối đa hh */
export function bookRow(ctx: C, x0: number, x1: number, y: number, hh: number, R: () => number, gapChance = 0.12) {
  let xx = x0
  while (xx < x1 - 6) {
    if (R() < gapChance) {
      // sách nằm nghiêng hoặc đồ trang trí
      const k = R()
      if (k < 0.5 && xx + 22 < x1) {
        ctx.save()
        ctx.translate(xx + 4, y)
        ctx.rotate(-0.38)
        rr(ctx, 0, -hh + 4, 8, hh - 4, 2)
        fs(ctx, BOOKS[Math.floor(R() * BOOKS.length)], 1.6)
        ctx.restore()
        xx += 16
      } else if (xx + 26 < x1) {
        // chồng sách nằm
        for (let s = 0; s < 3; s++) {
          rr(ctx, xx, y - 6 - s * 6, 22 - s * 2, 6, 1.5)
          fs(ctx, BOOKS[Math.floor(R() * BOOKS.length)], 1.4)
        }
        xx += 26
      } else xx += 8
      continue
    }
    const bw = 6 + Math.floor(R() * 6)
    const bh = hh * (0.66 + R() * 0.34)
    const c = BOOKS[Math.floor(R() * BOOKS.length)]
    rr(ctx, xx, y - bh, bw, bh, 1.5)
    fs(ctx, c, 1.6)
    ctx.fillStyle = rgba(lt(c, 0.6), 0.8)
    ctx.fillRect(xx + 1.5, y - bh * 0.75, bw - 3, 2)
    ctx.fillStyle = rgba(dk(c, 0.4), 0.5)
    ctx.fillRect(xx + bw - 2.5, y - bh + 2, 1.5, bh - 4)
    xx += bw + 1
  }
}

/** chậu cây nhỏ đặt trên mặt bàn */
export function miniPlant(ctx: C, x: number, y: number, s = 1, pot = '#d0703f') {
  rr(ctx, x - 8 * s, y - 12 * s, 16 * s, 14 * s, 3 * s)
  fs(ctx, pot, 2)
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k - 2) * 0.55
    ell(ctx, x + Math.cos(a) * 9 * s, y - 14 * s + Math.sin(a) * 10 * s, 4 * s, 9 * s, a + Math.PI / 2)
    fs(ctx, k % 2 ? LEAF : '#7cc04a', 1.6)
  }
}

/** cốc nhìn từ trên */
export function mug(ctx: C, x: number, y: number, c: string, drink = '#6b3f22') {
  rr(ctx, x + 8, y - 3, 7, 7, 3)
  fs(ctx, c, 1.8)
  circle(ctx, x, y, 8)
  fs(ctx, c, 2)
  circle(ctx, x, y - 0.5, 5)
  ctx.fillStyle = drink
  ctx.fill()
}

/** tờ giấy / vở mở */
export function paper(ctx: C, x: number, y: number, w: number, h: number, rot: number, c = '#fffdf6', lines = true) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  rr(ctx, -w / 2, -h / 2, w, h, 2)
  fs(ctx, c, 1.8)
  if (lines) {
    ctx.strokeStyle = 'rgba(90,120,170,0.45)'
    ctx.lineWidth = 1.3
    for (let yy = -h / 2 + 6; yy < h / 2 - 3; yy += 5) {
      ctx.beginPath()
      ctx.moveTo(-w / 2 + 4, yy)
      ctx.lineTo(w / 2 - 4, yy)
      ctx.stroke()
    }
  }
  ctx.restore()
}

/** sách mở trên bàn */
export function openBook(ctx: C, x: number, y: number, rot: number, cover: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  rr(ctx, -24, -15, 48, 30, 3)
  fs(ctx, cover, 2)
  rr(ctx, -21, -13, 21, 26, 2)
  fs(ctx, '#fffaf0', 1.5)
  rr(ctx, 0, -13, 21, 26, 2)
  fs(ctx, '#f7f0e0', 1.5)
  ctx.strokeStyle = 'rgba(60,40,30,0.35)'
  ctx.lineWidth = 1.2
  for (let k = 0; k < 4; k++) {
    for (const sx of [-18, 3]) {
      ctx.beginPath()
      ctx.moveTo(sx, -8 + k * 5)
      ctx.lineTo(sx + 15, -8 + k * 5)
      ctx.stroke()
    }
  }
  ctx.restore()
}

/** đèn bàn có chao, ánh vàng loang */
export function lamp(ctx: C, x: number, y: number, shade = '#f4d7a8', glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y - 6, 2, x, y - 6, 46)
    g.addColorStop(0, 'rgba(255,226,150,0.55)')
    g.addColorStop(1, 'rgba(255,226,150,0)')
    ctx.fillStyle = g
    circle(ctx, x, y - 6, 46)
    ctx.fill()
  }
  ell(ctx, x, y + 2, 10, 5)
  fs(ctx, '#8a6a4a', 2)
  rr(ctx, x - 2, y - 14, 4, 16, 2)
  fs(ctx, '#8a6a4a', 1.5)
  ctx.beginPath()
  ctx.moveTo(x - 9, y - 30)
  ctx.lineTo(x + 9, y - 30)
  ctx.lineTo(x + 14, y - 12)
  ctx.lineTo(x - 14, y - 12)
  ctx.closePath()
  fs(ctx, shade, 2.2)
  ell(ctx, x, y - 30, 9, 3)
  fs(ctx, lt(shade, 0.4), 1.6)
  shine(ctx, x - 9, y - 26, 4, 11, 0.45)
}

/** khung ảnh để bàn */
export function photoFrame(ctx: C, x: number, y: number, w: number, h: number, frame = '#c9985a', pic = '#9fd3e6') {
  rr(ctx, x, y, w, h, 2)
  fs(ctx, frame, 2)
  rr(ctx, x + 3, y + 3, w - 6, h - 6, 1)
  ctx.fillStyle = pic
  ctx.fill()
  ctx.fillStyle = '#7cc04a'
  ctx.fillRect(x + 3, y + h * 0.62, w - 6, h * 0.38 - 3)
}

/** gối */
export function pillow(ctx: C, x: number, y: number, w: number, h: number, c = '#ffffff') {
  ctx.beginPath()
  ctx.moveTo(x + 6, y + 2)
  ctx.quadraticCurveTo(x + w / 2, y + 6, x + w - 6, y + 2)
  ctx.quadraticCurveTo(x + w + 2, y + h / 2, x + w - 6, y + h - 2)
  ctx.quadraticCurveTo(x + w / 2, y + h - 6, x + 6, y + h - 2)
  ctx.quadraticCurveTo(x - 2, y + h / 2, x + 6, y + 2)
  ctx.closePath()
  fs(ctx, c, 2.5)
  ctx.save()
  ctx.clip()
  ctx.fillStyle = rgba(dk(c, 0.25), 0.4)
  ctx.fillRect(x, y + h * 0.66, w, h)
  ctx.restore()
  ctx.beginPath()
  ctx.moveTo(x + w * 0.3, y + h * 0.5)
  ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.42, x + w * 0.7, y + h * 0.52)
  ctx.strokeStyle = rgba(dk(c, 0.3), 0.6)
  ctx.lineWidth = 1.6
  ctx.stroke()
}

/** tay nắm tủ */
export function knob(ctx: C, x: number, y: number) {
  circle(ctx, x, y, 3.5)
  fs(ctx, '#f2c14e', 1.6)
}

/** xe đạp nhìn từ trên (dọc) */
export function bicycle(ctx: C, x: number, y: number, h: number, frame: string) {
  // bánh
  for (const wy of [y + 2, y + h - 54]) {
    rr(ctx, x - 7, wy, 14, 52, 7)
    fs(ctx, '#2a2530', 2.5)
    line(ctx, [x, wy + 7, x, wy + 45], '#8a8590', 2)
  }
  line(ctx, [x, y + 28, x, y + h - 28], INK, 10)
  line(ctx, [x, y + 28, x, y + h - 28], frame, 6)
  line(ctx, [x - 2, y + 34, x - 2, y + h - 34], 'rgba(255,255,255,0.35)', 2)
  // ghi đông
  line(ctx, [x - 26, y + 32, x + 26, y + 32], INK, 7)
  line(ctx, [x - 25, y + 32, x + 25, y + 32], '#c7ced2', 3.5)
  for (const s of [-1, 1]) {
    rr(ctx, x + s * 26 - 6, y + 27, 12, 10, 3)
    fs(ctx, '#3a3340', 1.8)
  }
  // yên
  ell(ctx, x, y + h * 0.62, 10, 15)
  fs(ctx, '#3a3340', 2.2)
  shine(ctx, x - 5, y + h * 0.6 - 9, 3, 9, 0.4)
  // bàn đạp
  for (const s of [-1, 1]) {
    rr(ctx, x + s * 14 - 5, y + h * 0.48, 10, 7, 2)
    fs(ctx, '#3a3340', 1.6)
  }
  // giỏ trước
  rr(ctx, x - 17, y - 2, 34, 26, 5)
  fs(ctx, '#d4a465', 2.2)
  ctx.strokeStyle = 'rgba(90,60,30,0.45)'
  ctx.lineWidth = 1.4
  for (let k = 1; k < 5; k++) {
    ctx.beginPath()
    ctx.moveTo(x - 17 + k * 6.8, y)
    ctx.lineTo(x - 17 + k * 6.8, y + 22)
    ctx.stroke()
  }
  // baga sau
  rr(ctx, x - 10, y + h - 48, 20, 18, 3)
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.5
  ctx.stroke()
}
