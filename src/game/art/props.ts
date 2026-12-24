import type { Prop } from '../maps/kit'
import { FONT, INK, block, bevel, circle, dk, ell, fs, line, lt, mix, panel, rgba, rr, shine, softShadow, type C } from './paint'
import {
  BLUE,
  BOOKS,
  CORAL,
  CREAM,
  DARK,
  LEAF,
  METAL,
  MUSTARD,
  TEAL,
  WHITE,
  WOOD,
  WOOD_D,
  WOOD_L,
  bicycle,
  bookRow,
  chair,
  knob,
  lamp,
  miniPlant,
  mug,
  openBook,
  paper,
  photoFrame,
  pillow,
  stool,
  table,
  tall,
} from './furniture'
import { drawMarketProp } from './market'

/* Vẽ từng món đồ. Toạ độ: chân đồ chiếm [x,y,w,h] trên sàn; mặt trên nâng lên `lift`. */

function drawers(ctx: C, x: number, y: number, w: number, h: number, n: number, c: string) {
  const dh = h / n
  for (let k = 0; k < n; k++) {
    panel(ctx, x, y + k * dh + 2, w, dh - 4, 3, lt(c, 0.08), 2)
    rr(ctx, x + w / 2 - 9, y + k * dh + dh / 2 - 2.5, 18, 5, 2.5)
    fs(ctx, '#f2c14e', 1.5)
  }
}

function doors(ctx: C, x: number, y: number, w: number, h: number, n: number, c: string, glass = false) {
  const dw = w / n
  for (let k = 0; k < n; k++) {
    panel(ctx, x + k * dw + 2, y, dw - 4, h, 3, glass ? '#cfe8ef' : lt(c, 0.06), 2)
    if (!glass) {
      rr(ctx, x + k * dw + 8, y + 6, dw - 16, h - 12, 2)
      ctx.strokeStyle = rgba(dk(c, 0.35), 0.5)
      ctx.lineWidth = 1.5
      ctx.stroke()
    } else shine(ctx, x + k * dw + 7, y + 5, 4, h - 14, 0.6)
    knob(ctx, x + k * dw + (k % 2 ? 8 : dw - 8), y + h / 2)
  }
}

function plate(ctx: C, x: number, y: number, r: number, food?: string) {
  ell(ctx, x, y, r, r * 0.8)
  fs(ctx, '#fbfbf7', 2)
  ell(ctx, x, y, r * 0.66, r * 0.52)
  ctx.strokeStyle = 'rgba(120,170,200,0.6)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  if (food) {
    ell(ctx, x, y - 1, r * 0.55, r * 0.42)
    ctx.fillStyle = food
    ctx.fill()
  }
}

function riceBowl(ctx: C, x: number, y: number) {
  ell(ctx, x, y, 11, 9)
  fs(ctx, '#f1f6f8', 2)
  ell(ctx, x, y - 1.5, 8, 6)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.strokeStyle = '#5b8fc4'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.ellipse(x, y + 1, 10, 7.5, 0, 0.2, Math.PI - 0.2)
  ctx.stroke()
}

function chopsticks(ctx: C, x: number, y: number, rot: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  line(ctx, [-14, -2, 14, -1], '#5b3a24', 3)
  line(ctx, [-14, 2, 14, 2], '#5b3a24', 3)
  line(ctx, [-14, -2, 14, -1], '#e8c48a', 1.5)
  line(ctx, [-14, 2, 14, 2], '#e8c48a', 1.5)
  ctx.restore()
}

function fruit(ctx: C, x: number, y: number, r: number, c: string) {
  circle(ctx, x, y, r)
  fs(ctx, c, 1.8)
  circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.3)
  ctx.fillStyle = 'rgba(255,255,255,0.45)'
  ctx.fill()
}

function teddy(ctx: C, x: number, y: number, s = 1, c = '#c98b5a') {
  for (const dx of [-11, 11]) {
    circle(ctx, x + dx * s, y - 11 * s, 6 * s)
    fs(ctx, c, 2)
  }
  ell(ctx, x, y + 14 * s, 13 * s, 11 * s)
  fs(ctx, c, 2.2)
  circle(ctx, x, y, 13 * s)
  fs(ctx, c, 2.2)
  ell(ctx, x, y + 4 * s, 6 * s, 4.5 * s)
  fs(ctx, lt(c, 0.45), 1.4)
  ctx.fillStyle = INK
  for (const dx of [-5, 5]) {
    circle(ctx, x + dx * s, y - 3 * s, 1.8 * s)
    ctx.fill()
  }
  circle(ctx, x, y + 2.5 * s, 2 * s)
  ctx.fill()
}

/** vải hoa văn ô kẻ / sọc trên vùng đã clip */
function stripes(ctx: C, x: number, y: number, w: number, h: number, c: string, gap: number, lw: number, diag = 0) {
  ctx.strokeStyle = c
  ctx.lineWidth = lw
  for (let k = -h; k < w + h; k += gap) {
    ctx.beginPath()
    ctx.moveTo(x + k, y)
    ctx.lineTo(x + k + diag * h, y + h)
    ctx.stroke()
  }
}

export function drawProp(ctx: C, p: Prop, R: () => number, mapId: string) {
  if (drawMarketProp(ctx, p, R)) return
  const { x, y, w, h, lift: L } = p
  const ty = y - L
  switch (p.kind) {
    /* ---------------- PHÒNG NGỦ ---------------- */
    case 'bed': {
      const wood = '#94603c'
      // đầu giường
      softShadow(ctx, () => rr(ctx, x - 4, y + 4, w + 8, h, 14), 14, 0.34)
      const hb = y - 60
      for (const px of [x - 12, x + w - 8]) {
        rr(ctx, px, hb - 8, 20, 84, 8)
        fs(ctx, dk(wood, 0.12))
        circle(ctx, px + 10, hb - 8, 9)
        fs(ctx, lt(wood, 0.1), 2.5)
      }
      panel(ctx, x - 2, hb, w + 4, 66, 12, wood, 3)
      for (let k = 0; k < 2; k++) panel(ctx, x + 14 + k * (w / 2 - 4), hb + 12, w / 2 - 24, 32, 8, lt(wood, 0.14), 2)
      // khung + nệm
      block(ctx, x, y + 14, w, h - 14, 20, wood, { r: 10, noShadow: true })
      block(ctx, x + 8, y + 6, w - 16, h - 22, 34, '#f8f4ec', { r: 14, noShadow: true })
      const mt = y + 6 - 34
      pillow(ctx, x + 22, mt + 8, w / 2 - 32, 50)
      pillow(ctx, x + w / 2 + 10, mt + 8, w / 2 - 32, 50, '#fdf3e6')
      // chăn lật mép
      const by = mt + 74
      const bot = y + h - 14
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(x + 4, by + 8)
      ctx.quadraticCurveTo(x + w / 2, by - 4, x + w - 4, by + 10)
      ctx.lineTo(x + w - 2, bot - 8)
      ctx.quadraticCurveTo(x + w / 2, bot + 4, x + 2, bot - 8)
      ctx.closePath()
      fs(ctx, '#5aa9c9', 3)
      ctx.clip()
      // phần buông xuống mặt trước
      ctx.fillStyle = rgba('#3f86a6', 0.9)
      ctx.fillRect(x, y + h - 14 - 34 - 4, w, 60)
      stripes(ctx, x, by, w, bot - by, 'rgba(255,255,255,0.16)', 26, 3, 0.6)
      stripes(ctx, x + w, by, -w, bot - by, 'rgba(255,255,255,0.1)', 26, 3, -0.6)
      // nếp nhăn
      ctx.strokeStyle = 'rgba(30,70,100,0.35)'
      ctx.lineWidth = 2.5
      for (const [a, b] of [
        [0.25, 0.35],
        [0.62, 0.5],
        [0.4, 0.7],
      ]) {
        ctx.beginPath()
        ctx.moveTo(x + w * a, by + (bot - by) * b)
        ctx.quadraticCurveTo(x + w * (a + 0.08), by + (bot - by) * (b - 0.08), x + w * (a + 0.2), by + (bot - by) * b)
        ctx.stroke()
      }
      ctx.restore()
      // mép ga gấp
      ctx.beginPath()
      ctx.moveTo(x + 4, by + 8)
      ctx.quadraticCurveTo(x + w / 2, by - 4, x + w - 4, by + 10)
      ctx.lineTo(x + w - 4, by + 30)
      ctx.quadraticCurveTo(x + w / 2, by + 20, x + 4, by + 28)
      ctx.closePath()
      fs(ctx, '#f4fbfd', 2.5)
      line(ctx, [x + 14, by + 20, x + w - 14, by + 22], 'rgba(90,169,201,0.5)', 2)
      // khăn vắt cuối giường
      rr(ctx, x + 2, bot - 74, w - 4, 34, 8)
      fs(ctx, MUSTARD, 2.5)
      ctx.save()
      rr(ctx, x + 2, bot - 74, w - 4, 34, 8)
      ctx.clip()
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = k % 2 ? 'rgba(224,100,76,0.7)' : 'rgba(255,255,255,0.45)'
        ctx.fillRect(x + 2, bot - 70 + k * 8, w, 3)
      }
      ctx.restore()
      break
    }
    case 'nightstand': {
      block(ctx, x, y, w, h, L, '#a8714a', { r: 6 })
      const fy = y + h - L
      rr(ctx, x + 7, fy + 5, w - 14, L - 12, 3)
      ctx.strokeStyle = rgba(INK, 0.6)
      ctx.lineWidth = 2
      ctx.stroke()
      rr(ctx, x + w / 2 - 8, fy + L / 2 - 4, 16, 5, 2.5)
      fs(ctx, '#f2c14e', 1.5)
      rr(ctx, x + 8, ty + h - 26, 22, 15, 2)
      fs(ctx, BOOKS[3], 1.8)
      lamp(ctx, x + w / 2 + 8, ty + h / 2 + 2)
      break
    }
    case 'wardrobe': {
      const c = '#9c6a44'
      const fy = tall(ctx, x, y, w, h, L, c, 18)
      doors(ctx, x + 6, fy + 6, w - 12, L - 22, 2, c)
      // gương ở cánh trái
      rr(ctx, x + 18, fy + 16, (w - 12) / 2 - 30, L - 44, 4)
      fs(ctx, '#cfe8ef', 2)
      shine(ctx, x + 24, fy + 20, 5, L - 56, 0.7)
      line(ctx, [x + 34, fy + 22, x + 50, fy + 38], 'rgba(255,255,255,0.8)', 2.5)
      // chân tủ
      for (const fx of [x + 10, x + w - 20]) {
        rr(ctx, fx, y + h - 6, 10, 8, 2)
        fs(ctx, dk(c, 0.3), 2)
      }
      // hộp trên nóc
      rr(ctx, x + w - 80, fy - 34, 54, 22, 3)
      fs(ctx, '#d4a465', 2.5)
      ctx.fillStyle = '#e8d4a8'
      ctx.fillRect(x + w - 58, fy - 33, 10, 20)
      break
    }
    case 'vanity': {
      // bàn trang điểm + gương đứng + ghế đẩu
      const c = '#efe2cf'
      rr(ctx, x + w / 2 - 34, ty - 62, 68, 66, 30)
      fs(ctx, '#c9985a')
      rr(ctx, x + w / 2 - 27, ty - 55, 54, 54, 25)
      fs(ctx, '#cfe8ef', 2.5)
      shine(ctx, x + w / 2 - 18, ty - 46, 7, 24, 0.7)
      block(ctx, x, y, w, h, L, c, { r: 6 })
      drawers(ctx, x + 8, y + h - L + 4, w - 16, L - 10, 1, c)
      for (const [cx, c2, hh] of [
        [x + 18, '#f08fb0', 18],
        [x + 30, '#9b6bd6', 13],
        [x + w - 24, '#ffffff', 16],
      ] as const) {
        rr(ctx, cx - 4, ty + 18 - hh, 9, hh + 4, 3)
        fs(ctx, c2, 1.8)
      }
      ell(ctx, x + w / 2 + 6, ty + h - 26, 12, 7)
      fs(ctx, '#f2c14e', 1.8)
      stool(ctx, x + w / 2, y + h + 26, '#f08fb0')
      break
    }
    case 'dresser': {
      const c = '#a8714a'
      block(ctx, x, y, w, h, L, c, { r: 5 })
      drawers(ctx, x + 6, y + h - L + 4, w - 12, L - 10, 3, c)
      photoFrame(ctx, x + 12, ty + 2, 26, 32)
      miniPlant(ctx, x + w - 22, ty + 34)
      rr(ctx, x + 46, ty + 24, 26, 16, 4)
      fs(ctx, '#e0644c', 1.8)
      break
    }

    /* ---------------- PHÒNG TẮM ---------------- */
    case 'bathtub': {
      const c = '#f6f9f9'
      block(ctx, x, y, w, h, L, c, { r: 46, side: '#d4dfe2' })
      // chân sư tử
      for (const fx of [x + 26, x + w - 40]) {
        rr(ctx, fx, y + h - 8, 14, 10, 4)
        fs(ctx, '#e3b44a', 2)
      }
      rr(ctx, x + 14, ty + 12, w - 28, h - 26, 36)
      fs(ctx, '#e4f1f3', 2.5)
      rr(ctx, x + 22, ty + 20, w - 44, h - 40, 30)
      const g = ctx.createLinearGradient(0, ty + 20, 0, ty + h - 20)
      g.addColorStop(0, '#9fdcec')
      g.addColorStop(1, '#68bcd5')
      ctx.fillStyle = g
      ctx.fill()
      ctx.strokeStyle = rgba('#3f8fa8', 0.6)
      ctx.lineWidth = 2
      ctx.stroke()
      // bọt
      for (let k = 0; k < 16; k++) {
        const bx = x + 40 + R() * (w * 0.5)
        const bb = ty + 30 + R() * (h - 62)
        circle(ctx, bx, bb, 5 + R() * 9)
        fs(ctx, '#ffffff', 1.4, 'rgba(80,150,180,0.6)')
      }
      // vịt cao su
      ell(ctx, x + w - 110, ty + h / 2 + 6, 14, 10)
      fs(ctx, '#ffd24a', 2)
      circle(ctx, x + w - 100, ty + h / 2 - 6, 8)
      fs(ctx, '#ffd24a', 2)
      ell(ctx, x + w - 91, ty + h / 2 - 5, 5, 3)
      fs(ctx, '#ff8a3d', 1.5)
      circle(ctx, x + w - 101, ty + h / 2 - 8, 1.6)
      ctx.fillStyle = INK
      ctx.fill()
      // vòi
      rr(ctx, x + w - 34, ty + h / 2 - 14, 18, 28, 6)
      fs(ctx, METAL, 2.5)
      rr(ctx, x + w - 52, ty + h / 2 - 4, 22, 8, 4)
      fs(ctx, '#d6dde0', 2)
      for (const dy of [-10, 10]) {
        circle(ctx, x + w - 25, ty + h / 2 + dy, 4)
        fs(ctx, dy < 0 ? '#e0644c' : '#4d8cc4', 1.5)
      }
      break
    }
    case 'toilet': {
      const cx = x + w / 2
      softShadow(ctx, () => ell(ctx, cx + 3, y + h - 22, w / 2 - 2, 28), 10, 0.3)
      block(ctx, x + 6, y, w - 12, 30, 46, WHITE, { r: 8, noShadow: true, side: '#d6e0e3' })
      circle(ctx, cx, y - 46 + 15, 6)
      fs(ctx, '#c9d3d6', 1.8)
      rr(ctx, cx - 16, y + 44, 32, h - 52, 12)
      fs(ctx, '#dbe4e7', 2.5)
      ell(ctx, cx, y + 54, w / 2 - 3, 34)
      fs(ctx, WHITE)
      ell(ctx, cx, y + 56, w / 2 - 14, 24)
      fs(ctx, '#e3eef1', 2)
      ell(ctx, cx, y + 60, w / 2 - 22, 16)
      ctx.fillStyle = '#a7d9e6'
      ctx.fill()
      shine(ctx, cx - 26, y + 36, 6, 22, 0.8)
      break
    }
    case 'sink': {
      // bàn lavabo dọc tường phải
      const c = '#ece4d6'
      block(ctx, x, y, w, h, L, c, { r: 8 })
      const fy = y + h - L
      doors(ctx, x + 6, fy + 4, w - 12, L - 10, 2, '#c9b392')
      ell(ctx, x + w / 2 - 4, ty + h / 2, 26, 42)
      fs(ctx, WHITE, 2.5)
      ell(ctx, x + w / 2 - 4, ty + h / 2 + 2, 19, 33)
      fs(ctx, '#d6eef4', 2)
      circle(ctx, x + w / 2 - 4, ty + h / 2 + 8, 3)
      fs(ctx, METAL, 1.5)
      rr(ctx, x + w - 22, ty + h / 2 - 6, 14, 12, 4)
      fs(ctx, METAL, 2)
      rr(ctx, x + w - 36, ty + h / 2 - 2, 16, 5, 2)
      fs(ctx, '#d6dde0', 1.5)
      // cốc bàn chải + xà bông
      rr(ctx, x + 12, ty + 16, 18, 20, 5)
      fs(ctx, '#7fc8e6', 2)
      line(ctx, [x + 17, ty + 18, x + 13, ty + 4], '#e0644c', 3)
      line(ctx, [x + 24, ty + 18, x + 27, ty + 6], '#2fa79a', 3)
      rr(ctx, x + 12, ty + h - 40, 20, 14, 6)
      fs(ctx, '#f08fb0', 2)
      rr(ctx, x + w - 26, ty + h - 44, 12, 24, 4)
      fs(ctx, '#fff', 1.8)
      break
    }
    case 'towelshelf': {
      block(ctx, x, y, w, h, L, '#c9a77a', { r: 5 })
      const cols = ['#ffffff', '#7fc8e6', '#f08fb0', '#ffffff', '#f2b632']
      for (let k = 0; k < 5; k++) {
        const cy = ty + 16 + k * ((h - 26) / 5)
        rr(ctx, x + 6, cy - 9, w - 12, 18, 9)
        fs(ctx, cols[k], 2)
        circle(ctx, x + w - 14, cy, 6)
        ctx.strokeStyle = rgba(dk(cols[k], 0.35), 0.8)
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
      break
    }

    /* ---------------- THƯ PHÒNG / VĂN PHÒNG ---------------- */
    case 'desk': {
      chair(ctx, x + w * 0.45, y + h + 8, 'n', '#7a4a2e', '#3d6bb5')
      const t = table(ctx, x, y, w, h, L, '#b98454', 6)
      // hộc tủ bên phải
      rr(ctx, x + w - 70, t + h - 2, 62, L + 2, 4)
      fs(ctx, dk('#b98454', 0.18), 2.5)
      for (let k = 0; k < 2; k++) {
        rr(ctx, x + w - 60, t + h + 4 + k * 18, 42, 13, 3)
        fs(ctx, '#c9935e', 1.8)
        knob(ctx, x + w - 39, t + h + 10 + k * 18)
      }
      lamp(ctx, x + 30, t + 40)
      openBook(ctx, x + w * 0.45, t + h / 2 + 4, -0.06, '#3d6bb5')
      paper(ctx, x + 70, t + h - 28, 30, 38, 0.25)
      for (let k = 0; k < 3; k++) {
        rr(ctx, x + w - 70, t + 14 + k * 9 - 0, 50 - k * 4, 9, 2)
        fs(ctx, BOOKS[k + 2], 1.6)
      }
      mug(ctx, x + w - 30, t + h - 26, '#e0644c')
      // ống bút
      rr(ctx, x + w * 0.72, t + 18, 14, 16, 4)
      fs(ctx, '#2fa79a', 1.8)
      line(ctx, [x + w * 0.72 + 4, t + 18, x + w * 0.72 + 1, t + 6], '#f2b632', 2.5)
      line(ctx, [x + w * 0.72 + 9, t + 18, x + w * 0.72 + 12, t + 8], '#e0644c', 2.5)
      break
    }
    case 'bookshelf': {
      const c = '#7d4f31'
      const fy = tall(ctx, x, y, w, h, L, c, 16)
      const rows = Math.max(2, Math.floor((L - 14) / 32))
      const rh = (L - 14) / rows
      rr(ctx, x + 7, fy + 6, w - 14, L - 14, 3)
      ctx.fillStyle = dk(c, 0.35)
      ctx.fill()
      for (let k = 0; k < rows; k++) {
        const by = fy + 6 + (k + 1) * rh
        bookRow(ctx, x + 10, x + w - 10, by - 2, rh - 6, R)
        rr(ctx, x + 5, by - 3, w - 10, 6, 2)
        fs(ctx, lt(c, 0.12), 1.8)
      }
      // đồ trên nóc
      miniPlant(ctx, x + 24, fy - 4, 0.9)
      rr(ctx, x + w - 56, fy - 20, 34, 14, 2)
      fs(ctx, BOOKS[1], 1.8)
      break
    }
    case 'bookshelfV': {
      // kệ thấp dọc tường, nhìn từ trên thấy gáy trên của sách
      const c = '#7d4f31'
      block(ctx, x, y, w, h, L, c, { r: 5 })
      rr(ctx, x + 6, ty + 6, w - 12, h - 12, 3)
      ctx.fillStyle = dk(c, 0.35)
      ctx.fill()
      let yy = ty + 9
      while (yy < ty + h - 14) {
        const bh = 6 + Math.floor(R() * 6)
        const col = BOOKS[Math.floor(R() * BOOKS.length)]
        const bw = w - 18 - R() * 14
        rr(ctx, x + 8, yy, bw, bh, 1.5)
        fs(ctx, col, 1.5)
        ctx.fillStyle = '#f3ead6'
        ctx.fillRect(x + 8 + bw - 6, yy + 1.5, 4, bh - 3)
        yy += bh + 1.5
        if (R() < 0.08) yy += 6
      }
      const fy = y + h - L
      bookRow(ctx, x + 8, x + w - 8, y + h - 6, L - 14, R, 0)
      line(ctx, [x + 4, fy + 2, x + w - 4, fy + 2], lt(c, 0.2), 2)
      break
    }
    case 'armchair': {
      const c = mapId === 'truong' ? '#5f8f7a' : '#c9665a'
      softShadow(ctx, () => rr(ctx, x + 2, y + 4, w, h, 22), 12, 0.32)
      rr(ctx, x + 6, y - L - 26, w - 12, 52, 22)
      fs(ctx, dk(c, 0.08))
      bevel(ctx, x + 6, y - L - 26, w - 12, 52, 22, dk(c, 0.08))
      rr(ctx, x + 6, y - L - 26, w - 12, 52, 22)
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.stroke()
      block(ctx, x + 6, y + 14, w - 12, h - 14, 24, c, { r: 14, noShadow: true })
      rr(ctx, x + 22, y - 6, w - 44, h - 46, 12)
      fs(ctx, lt(c, 0.14), 2.5)
      shine(ctx, x + 28, y - 1, 22, 5, 0.4)
      for (const ax of [x - 2, x + w - 24]) {
        block(ctx, ax, y + 8, 26, h - 8, 34, mix(c, '#2b1620', 0.05), { r: 12, noShadow: true })
      }
      break
    }
    case 'sidetable': {
      const c = '#a8714a'
      softShadow(ctx, () => ell(ctx, x + w / 2 + 3, y + h / 2 + 4, w / 2, h / 2 - 4), 10, 0.3)
      rr(ctx, x + w / 2 - 5, ty + h / 2, 10, L, 3)
      fs(ctx, dk(c, 0.3), 2.5)
      ell(ctx, x + w / 2, y + h - 8, 18, 7)
      fs(ctx, dk(c, 0.2), 2.5)
      ell(ctx, x + w / 2, ty + h / 2 + 5, w / 2, h / 2 - 4)
      fs(ctx, dk(c, 0.2))
      ell(ctx, x + w / 2, ty + h / 2, w / 2, h / 2 - 4)
      fs(ctx, c)
      ell(ctx, x + w / 2 - 6, ty + h / 2 - 6, w / 4, h / 8)
      ctx.fillStyle = 'rgba(255,255,255,0.18)'
      ctx.fill()
      if (mapId === 'nha' && y > 900) lamp(ctx, x + w / 2, ty + h / 2 + 6)
      else {
        mug(ctx, x + w / 2 - 8, ty + h / 2 + 4, '#f6efe2')
        rr(ctx, x + w / 2 + 2, ty + h / 2 - 10, 18, 13, 2)
        fs(ctx, BOOKS[4], 1.6)
      }
      break
    }

    /* ---------------- PHÒNG BÉ ---------------- */
    case 'kidbed': {
      const c = '#f3a9bd'
      softShadow(ctx, () => rr(ctx, x - 2, y + 4, w + 6, h, 14), 12, 0.32)
      const hb = y - 50
      panel(ctx, x - 4, hb, w + 8, 56, 24, c, 3)
      for (let k = 0; k < 3; k++) {
        circle(ctx, x + w / 2 + (k - 1) * 40, hb + 22, 9)
        fs(ctx, ['#ffd36b', '#9ad3e6', '#b9e68a'][k], 2)
      }
      block(ctx, x, y + 10, w, h - 10, 18, c, { r: 12, noShadow: true })
      block(ctx, x + 8, y + 4, w - 16, h - 18, 30, '#fffaf4', { r: 14, noShadow: true })
      const mt = y + 4 - 30
      pillow(ctx, x + 22, mt + 8, w - 44, 42)
      const by = mt + 62
      const bot = y + h - 16
      rr(ctx, x + 4, by, w - 8, bot - by, 14)
      fs(ctx, '#ffd36b', 3)
      ctx.save()
      rr(ctx, x + 4, by, w - 8, bot - by, 14)
      ctx.clip()
      ctx.fillStyle = 'rgba(214,150,40,0.45)'
      ctx.fillRect(x, y + h - 16 - 34, w, 50)
      ctx.fillStyle = '#ffffff'
      for (let k = 0; k < 10; k++) {
        const sx = x + 22 + R() * (w - 44)
        const sy = by + 26 + R() * (bot - by - 40)
        ctx.beginPath()
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 ? 3 : 7
          const a = (i * Math.PI) / 5 - Math.PI / 2
          ctx.lineTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad)
        }
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()
      rr(ctx, x + 4, by, w - 8, 18, 9)
      fs(ctx, '#fff4d6', 2.5)
      teddy(ctx, x + w - 46, mt + 32, 1)
      // thanh chắn
      rr(ctx, x - 6, y - 20, 12, h - 10, 6)
      fs(ctx, lt(c, 0.2), 2.5)
      break
    }
    case 'toybox': {
      const c = '#5ab0e0'
      // nắp mở dựng phía sau
      rr(ctx, x + 4, ty - 34, w - 8, 40, 8)
      fs(ctx, dk(c, 0.08))
      ctx.fillStyle = '#ffd36b'
      ctx.fillRect(x + 10, ty - 22, w - 20, 8)
      block(ctx, x, y, w, h, L, c, { r: 8 })
      const fy = y + h - L
      ctx.fillStyle = '#ffd36b'
      ctx.fillRect(x + 3, fy + L / 2 - 4, w - 6, 8)
      for (let k = 0; k < 4; k++) {
        circle(ctx, x + 22 + k * 32, fy + L / 2, 5)
        fs(ctx, ['#e0644c', '#7cc04a', '#f08fb0', '#ffffff'][k], 1.5)
      }
      rr(ctx, x + 10, ty + 8, w - 20, h - 18, 6)
      ctx.fillStyle = dk(c, 0.4)
      ctx.fill()
      // đồ chơi thò ra
      circle(ctx, x + 34, ty + 24, 15)
      fs(ctx, '#e0644c', 2.5)
      line(ctx, [x + 20, ty + 24, x + 48, ty + 24], '#fff', 3)
      rr(ctx, x + 60, ty + 12, 26, 26, 4)
      fs(ctx, MUSTARD, 2.5)
      ctx.font = `800 16px ${FONT}`
      ctx.fillStyle = INK
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('A', x + 73, ty + 26)
      rr(ctx, x + 92, ty + 30, 30, 18, 6)
      fs(ctx, '#7cc04a', 2.2)
      circle(ctx, x + 98, ty + 48, 5)
      fs(ctx, DARK, 1.5)
      circle(ctx, x + 116, ty + 48, 5)
      fs(ctx, DARK, 1.5)
      teddy(ctx, x + w - 22, ty + 8, 0.6, '#f2b080')
      break
    }
    case 'kiddesk': {
      stool(ctx, x + 60, y + h + 22, '#9ad3e6')
      stool(ctx, x + 140, y + h + 22, '#f08fb0')
      const t = table(ctx, x, y, w, h, L, '#ffd36b', 10)
      paper(ctx, x + 60, t + 34, 56, 40, 0.12, '#ffffff', false)
      // tranh vẽ bằng sáp
      ctx.save()
      ctx.translate(x + 60, t + 34)
      ctx.rotate(0.12)
      circle(ctx, -12, -6, 7)
      ctx.fillStyle = '#f2b632'
      ctx.fill()
      line(ctx, [-24, 12, -8, 2, 6, 12, 22, 0], '#7cc04a', 3)
      ctx.restore()
      for (let k = 0; k < 5; k++) {
        ctx.save()
        ctx.translate(x + 120 + k * 11, t + 26 + (k % 2) * 6)
        ctx.rotate(0.2 - k * 0.1)
        rr(ctx, -3, -14, 7, 28, 2)
        fs(ctx, ['#e0644c', '#2fa79a', '#4d8cc4', '#9b6bd6', '#7cc04a'][k], 1.5)
        ctx.restore()
      }
      lamp(ctx, x + w - 22, t + 40, '#9ad3e6')
      break
    }
    case 'kidshelf': {
      const c = '#f6efe2'
      block(ctx, x, y, w, h, L, c, { r: 6 })
      const cols = ['#e0644c', '#2fa79a', '#f2b632', '#9b6bd6']
      for (let k = 0; k < 4; k++) {
        const by = ty + 8 + k * ((h - 16) / 4)
        rr(ctx, x + 7, by, w - 14, (h - 16) / 4 - 6, 5)
        fs(ctx, cols[k], 2)
        rr(ctx, x + 12, by + 5, w - 24, (h - 16) / 4 - 16, 3)
        ctx.fillStyle = rgba(dk(cols[k], 0.4), 0.6)
        ctx.fill()
      }
      teddy(ctx, x + w / 2, ty + 24, 0.7, '#f2b080')
      circle(ctx, x + w / 2, ty + h - 34, 11)
      fs(ctx, '#ffffff', 2)
      line(ctx, [x + w / 2 - 11, ty + h - 34, x + w / 2 + 11, ty + h - 34], '#4d8cc4', 2.5)
      break
    }

    /* ---------------- BẾP ---------------- */
    case 'counter': {
      const fy = y + h - L
      block(ctx, x, y, w, h, L, '#e9dfd0', { r: 5, side: '#7ea58f' })
      // cửa tủ dưới
      const n = Math.round(w / 64)
      for (let k = 0; k < n; k++) {
        const dx = x + 4 + k * ((w - 8) / n)
        panel(ctx, dx + 2, fy + 5, (w - 8) / n - 4, L - 12, 3, '#8fb7a0', 2)
        rr(ctx, dx + (w - 8) / n / 2 - 8, fy + 10, 16, 4, 2)
        fs(ctx, '#e3e8ea', 1.4)
      }
      // mặt đá: vân
      ctx.fillStyle = 'rgba(160,140,120,0.18)'
      for (let k = 0; k < 40; k++) {
        circle(ctx, x + 8 + R() * (w - 16), ty + 6 + R() * (h - 12), 1 + R() * 1.8)
        ctx.fill()
      }
      // nồi cơm điện
      const rc = x + 56
      softShadow(ctx, () => ell(ctx, rc + 2, ty + 46, 24, 12), 6, 0.3)
      rr(ctx, rc - 24, ty + 14, 48, 34, 14)
      fs(ctx, '#ffffff', 2.5)
      ell(ctx, rc, ty + 20, 22, 14)
      fs(ctx, '#f3f0ea', 2.5)
      circle(ctx, rc, ty + 18, 5)
      fs(ctx, '#f08fb0', 1.6)
      rr(ctx, rc - 8, ty + 36, 16, 6, 2)
      fs(ctx, '#e0644c', 1.4)
      // thớt + rau
      rr(ctx, x + 96, ty + 16, 40, 30, 5)
      fs(ctx, '#d9a96a', 2)
      fruit(ctx, x + 108, ty + 30, 6, '#e0644c')
      ell(ctx, x + 124, ty + 28, 8, 5, 0.4)
      fs(ctx, '#7cc04a', 1.5)
      // chậu rửa
      const sx = x + 150
      rr(ctx, sx, ty + 10, 110, 56, 10)
      fs(ctx, '#cfd9dd', 2.5)
      rr(ctx, sx + 8, ty + 16, 94, 44, 8)
      const g = ctx.createLinearGradient(0, ty + 16, 0, ty + 60)
      g.addColorStop(0, '#9fb3ba')
      g.addColorStop(1, '#c8d6da')
      ctx.fillStyle = g
      ctx.fill()
      circle(ctx, sx + 55, ty + 44, 4)
      fs(ctx, '#6f7f86', 1.5)
      rr(ctx, sx + 48, ty + 2, 14, 12, 4)
      fs(ctx, METAL, 2)
      line(ctx, [sx + 55, ty + 8, sx + 55, ty + 24], INK, 5)
      line(ctx, [sx + 55, ty + 8, sx + 55, ty + 24], '#d6dde0', 2.5)
      // chén trong chậu
      for (let k = 0; k < 2; k++) riceBowl(ctx, sx + 24 + k * 16, ty + 40 - k * 4)
      // giá úp chén
      rr(ctx, sx + 116, ty + 12, 44, 50, 4)
      fs(ctx, '#dfe5e7', 2)
      for (let k = 0; k < 4; k++) {
        ell(ctx, sx + 138, ty + 20 + k * 11, 17, 5)
        fs(ctx, '#ffffff', 1.5)
      }
      // bếp ga
      if (w > 400) {
        const gx = x + 338
        rr(ctx, gx, ty + 8, 150, 62, 8)
        fs(ctx, '#2f2a33', 2.5)
        shine(ctx, gx + 6, ty + 12, 40, 4, 0.2)
        for (const bx of [gx + 38, gx + 112]) {
          circle(ctx, bx, ty + 38, 20)
          ctx.strokeStyle = '#6a6470'
          ctx.lineWidth = 4
          ctx.stroke()
          for (let a = 0; a < 6; a++) {
            const an = (a / 6) * Math.PI * 2
            line(ctx, [bx + Math.cos(an) * 8, ty + 38 + Math.sin(an) * 8, bx + Math.cos(an) * 20, ty + 38 + Math.sin(an) * 20], '#8a8590', 2.5)
          }
          circle(ctx, bx, ty + 38, 6)
          ctx.fillStyle = '#4a4550'
          ctx.fill()
        }
        // nồi trên bếp
        const px = gx + 112
        softShadow(ctx, () => circle(ctx, px + 2, ty + 40, 22), 5, 0.4)
        line(ctx, [px - 30, ty + 30, px - 20, ty + 30], INK, 6)
        line(ctx, [px + 20, ty + 30, px + 30, ty + 30], INK, 6)
        rr(ctx, px - 22, ty + 18, 44, 30, 10)
        fs(ctx, '#c7ced2', 2.5)
        ell(ctx, px, ty + 20, 22, 12)
        fs(ctx, '#dde3e6', 2.5)
        circle(ctx, px, ty + 18, 4)
        fs(ctx, DARK, 1.5)
        for (let k = 0; k < 2; k++) {
          rr(ctx, gx + 50 + k * 30, ty + 58, 10, 10, 5)
          fs(ctx, '#c7ced2', 1.5)
        }
      }
      break
    }
    case 'fridge': {
      const c = '#e6eef0'
      const fy = tall(ctx, x, y, w, h, L, c, 16, 8)
      line(ctx, [x + 4, fy + L * 0.36, x + w - 4, fy + L * 0.36], INK, 3)
      for (const [yy, hh] of [
        [fy + 10, L * 0.36 - 22],
        [fy + L * 0.36 + 10, L * 0.4],
      ]) {
        rr(ctx, x + w - 18, yy, 7, hh, 3)
        fs(ctx, METAL, 2)
      }
      shine(ctx, x + 8, fy + 8, 5, L * 0.3, 0.6)
      shine(ctx, x + 8, fy + L * 0.42, 5, L * 0.4, 0.6)
      // nam châm + giấy nhắc
      paper(ctx, x + 34, fy + L * 0.58, 22, 26, -0.1, '#fff8c8', false)
      circle(ctx, x + 34, fy + L * 0.58 - 12, 4)
      fs(ctx, '#e0644c', 1.5)
      circle(ctx, x + 60, fy + L * 0.5, 5)
      fs(ctx, '#2fa79a', 1.5)
      rr(ctx, x + 52, fy + L * 0.7, 12, 12, 3)
      fs(ctx, MUSTARD, 1.5)
      // giỏ trên nóc
      rr(ctx, x + 14, fy - 30, 46, 18, 6)
      fs(ctx, '#d4a465', 2.5)
      fruit(ctx, x + 26, fy - 32, 7, '#f2b632')
      fruit(ctx, x + 42, fy - 30, 7, '#e0644c')
      break
    }
    case 'island': {
      const c = '#c48c58'
      block(ctx, x, y, w, h, L, '#e9dfd0', { r: 8, side: '#8fb7a0' })
      const fy = y + h - L
      for (let k = 0; k < 3; k++) {
        panel(ctx, x + 6 + k * ((w - 12) / 3), fy + 5, (w - 12) / 3 - 4, L - 12, 3, '#8fb7a0', 2)
      }
      // thớt gỗ lớn
      rr(ctx, x + 18, ty + 18, 92, 62, 8)
      fs(ctx, c, 2.5)
      shine(ctx, x + 24, ty + 22, 40, 4, 0.35)
      for (let k = 0; k < 4; k++) {
        circle(ctx, x + 40 + k * 14, ty + 50, 6)
        fs(ctx, '#ff8a3d', 1.4)
      }
      line(ctx, [x + 32, ty + 70, x + 96, ty + 62], INK, 5)
      line(ctx, [x + 32, ty + 70, x + 70, ty + 65], '#d6dde0', 3)
      // rổ trái cây
      const bx = x + w - 56
      softShadow(ctx, () => circle(ctx, bx + 2, ty + 54, 34), 6, 0.35)
      circle(ctx, bx, ty + 50, 34)
      fs(ctx, '#d4a465', 2.5)
      circle(ctx, bx, ty + 50, 27)
      ctx.strokeStyle = 'rgba(120,80,40,0.5)'
      ctx.lineWidth = 2
      ctx.stroke()
      for (const [fx, fy2, cc, r] of [
        [-12, -8, '#ff8a3d', 10],
        [10, -10, '#7cc04a', 10],
        [0, 10, '#f2c14e', 11],
        [-16, 12, '#e0644c', 9],
        [16, 10, '#9b6bd6', 7],
      ] as const)
        fruit(ctx, bx + fx, ty + 50 + fy2, r, cc)
      break
    }
    case 'pantry': {
      const c = '#b98454'
      block(ctx, x, y, w, h, L, c, { r: 5 })
      rr(ctx, x + 6, ty + 6, w - 12, h - 12, 3)
      ctx.fillStyle = dk(c, 0.3)
      ctx.fill()
      // hũ, chai, bao
      let yy = ty + 22
      let k = 0
      while (yy < ty + h - 18) {
        const kind = k % 4
        if (kind === 0 || kind === 2) {
          circle(ctx, x + w / 2 - 10, yy, 11)
          fs(ctx, '#e8f3f5', 2)
          circle(ctx, x + w / 2 - 10, yy, 7)
          fs(ctx, kind ? '#c0533f' : '#f2b632', 1.5)
          circle(ctx, x + w / 2 + 14, yy + 6, 8)
          fs(ctx, '#8fd3e3', 1.8)
        } else if (kind === 1) {
          rr(ctx, x + 10, yy - 12, w - 20, 26, 10)
          fs(ctx, '#efe1c2', 2)
          ctx.fillStyle = '#c0533f'
          ctx.fillRect(x + 16, yy - 2, w - 32, 5)
        } else {
          for (let q = 0; q < 3; q++) {
            circle(ctx, x + 18 + q * 14, yy, 7)
            fs(ctx, '#b07ad0', 1.5)
          }
        }
        yy += 40
        k++
      }
      break
    }

    /* ---------------- PHÒNG ĂN / KHÁCH ---------------- */
    case 'dtable': {
      const cc = '#8a5a3a'
      const seat = '#c9665a'
      const n = Math.max(2, Math.round((w - 40) / 90))
      const step = (w - 40) / n
      for (let k = 0; k < n; k++) chair(ctx, x + 20 + step * (k + 0.5), y - 18, 's', cc, seat)
      chair(ctx, x - 26, y + h / 2, 'e', cc, seat)
      chair(ctx, x + w + 26, y + h / 2, 'w', cc, seat)
      const t = table(ctx, x, y, w, h, L, '#b77a4a', 10)
      // khăn trải giữa bàn
      rr(ctx, x + 30, t + h / 2 - 26, w - 60, 52, 6)
      fs(ctx, '#f6efe2', 2)
      ctx.save()
      rr(ctx, x + 30, t + h / 2 - 26, w - 60, 52, 6)
      ctx.clip()
      stripes(ctx, x + 30, t + h / 2 - 26, w - 60, 52, 'rgba(224,100,76,0.25)', 14, 4)
      ctx.restore()
      // mâm cơm
      for (let k = 0; k < n; k++) {
        const cx = x + 20 + step * (k + 0.5)
        riceBowl(ctx, cx, t + 22)
        chopsticks(ctx, cx + 22, t + 22, Math.PI / 2)
        riceBowl(ctx, cx, t + h - 22)
        chopsticks(ctx, cx + 22, t + h - 22, Math.PI / 2)
      }
      plate(ctx, x + w / 2 - 46, t + h / 2, 22, '#e8a24a')
      plate(ctx, x + w / 2 + 46, t + h / 2, 20, '#7cc04a')
      ell(ctx, x + w / 2, t + h / 2, 16, 13)
      fs(ctx, '#f1f6f8', 2)
      ell(ctx, x + w / 2, t + h / 2 - 1, 12, 9)
      ctx.fillStyle = '#e9b85a'
      ctx.fill()
      for (let k = 0; k < n; k++) chair(ctx, x + 20 + step * (k + 0.5), y + h + 28, 'n', cc, seat)
      break
    }
    case 'cabinet': {
      const c = '#7d4f31'
      const fy = tall(ctx, x, y, w, h, L, c, 16)
      const gh = L * 0.58
      doors(ctx, x + 6, fy + 6, w - 12, gh, 2, c, true)
      // chén đĩa sau kính
      for (const dx of [0, (w - 12) / 2]) {
        for (let k = 0; k < 2; k++) {
          const sy = fy + 18 + k * (gh / 2)
          ell(ctx, x + 6 + dx + (w - 12) / 4, sy + 6, (w - 12) / 4 - 12, 7)
          fs(ctx, '#ffffff', 1.6)
          ell(ctx, x + 6 + dx + (w - 12) / 4, sy + 6, (w - 12) / 4 - 22, 3.5)
          ctx.strokeStyle = '#5b8fc4'
          ctx.lineWidth = 1.4
          ctx.stroke()
        }
      }
      drawers(ctx, x + 6, fy + gh + 10, w - 12, L - gh - 18, 1, c)
      break
    }
    case 'tv': {
      // kệ tivi + tivi màn phẳng
      block(ctx, x, y, w, h, 30, '#8a5a3a', { r: 6 })
      const t = y - 30
      const fy = y + h - 30
      for (let k = 0; k < 2; k++) {
        panel(ctx, x + 8 + k * ((w - 16) / 2), fy + 5, (w - 16) / 2 - 4, 20, 3, '#a8744a', 2)
        knob(ctx, x + 8 + k * ((w - 16) / 2) + (w - 16) / 4 - 2, fy + 15)
      }
      // chân tivi
      rr(ctx, x + w / 2 - 22, t + h / 2 - 4, 44, 10, 4)
      fs(ctx, '#2a2530', 2.5)
      rr(ctx, x + w / 2 - 5, t + h / 2 - 20, 10, 20, 2)
      fs(ctx, '#2a2530', 2)
      // màn hình
      const sy = t + h / 2 - 96
      rr(ctx, x + 10, sy, w - 20, 80, 6)
      fs(ctx, '#211c26', 3.5)
      rr(ctx, x + 16, sy + 6, w - 32, 66, 3)
      const g = ctx.createLinearGradient(0, sy, 0, sy + 70)
      g.addColorStop(0, '#7fd0ff')
      g.addColorStop(1, '#4b8ad6')
      ctx.fillStyle = g
      ctx.fill()
      // hình hoạt hình trên tivi
      ctx.save()
      rr(ctx, x + 16, sy + 6, w - 32, 66, 3)
      ctx.clip()
      ctx.fillStyle = '#7cc04a'
      ell(ctx, x + w / 2 - 30, sy + 78, 70, 26)
      ctx.fill()
      ell(ctx, x + w / 2 + 50, sy + 82, 60, 24)
      ctx.fillStyle = '#5fae4a'
      ctx.fill()
      circle(ctx, x + w - 46, sy + 24, 10)
      ctx.fillStyle = '#ffd36b'
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.22)'
      ctx.beginPath()
      ctx.moveTo(x + 30, sy + 6)
      ctx.lineTo(x + 70, sy + 6)
      ctx.lineTo(x + 40, sy + 72)
      ctx.lineTo(x + 16, sy + 72)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
      circle(ctx, x + w - 18, sy + 74, 2)
      ctx.fillStyle = '#7cff9a'
      ctx.fill()
      // loa + cây nhỏ
      rr(ctx, x + 6, t + 10, 18, 26, 4)
      fs(ctx, '#2a2530', 2)
      miniPlant(ctx, x + w - 16, t + h - 12, 0.85)
      break
    }
    case 'coffee': {
      const t = table(ctx, x, y, w, h, L, '#8a5a3a', 18)
      rr(ctx, x + 12, t + 10, w - 24, h - 24, 12)
      fs(ctx, 'rgba(191,230,242,0.75)', 2)
      shine(ctx, x + 22, t + 16, 50, 5, 0.6)
      // ấm chén
      for (let k = 0; k < 3; k++) {
        circle(ctx, x + 34 + k * 18, t + h - 34, 7)
        fs(ctx, '#ffffff', 1.8)
        circle(ctx, x + 34 + k * 18, t + h - 34, 4)
        ctx.fillStyle = '#c99a4a'
        ctx.fill()
      }
      rr(ctx, x + w - 56, t + h - 44, 28, 12, 4)
      fs(ctx, DARK, 1.8)
      // chuông họp (to, nổi)
      const bx = x + w / 2
      const by = t + h / 2 + 6
      softShadow(ctx, () => ell(ctx, bx + 3, by + 14, 34, 11), 6, 0.45)
      ell(ctx, bx, by + 10, 34, 11)
      fs(ctx, '#7a4a2e', 3)
      ctx.beginPath()
      ctx.moveTo(bx - 29, by + 8)
      ctx.quadraticCurveTo(bx - 30, by - 28, bx, by - 30)
      ctx.quadraticCurveTo(bx + 30, by - 28, bx + 29, by + 8)
      ctx.closePath()
      fs(ctx, '#f2c14e', 3.5)
      ctx.save()
      ctx.clip()
      ctx.fillStyle = 'rgba(190,120,30,0.45)'
      ctx.fillRect(bx + 8, by - 32, 30, 44)
      ctx.restore()
      shine(ctx, bx - 19, by - 18, 9, 18, 0.6)
      circle(ctx, bx, by - 33, 6)
      fs(ctx, '#e3a82b', 3)
      break
    }
    case 'sofa': {
      // ghế sofa quay lưng về phía mình (nhìn ra tivi)
      const c = '#4f8fa8'
      softShadow(ctx, () => rr(ctx, x + 2, y + 6, w + 4, h, 22), 14, 0.34)
      block(ctx, x + 10, y, w - 20, h - 20, 26, lt(c, 0.05), { r: 14, noShadow: true })
      const st = y - 26
      const cw = (w - 64) / 3
      for (let k = 0; k < 3; k++) {
        rr(ctx, x + 32 + k * cw, st + 6, cw - 6, h - 50, 12)
        fs(ctx, lt(c, 0.18), 2.5)
      }
      // gối tựa ló lên
      ctx.save()
      ctx.translate(x + 70, st + 4)
      ctx.rotate(-0.2)
      rr(ctx, -22, -24, 44, 38, 12)
      fs(ctx, MUSTARD, 2.5)
      ctx.restore()
      ctx.save()
      ctx.translate(x + w - 76, st + 2)
      ctx.rotate(0.18)
      rr(ctx, -20, -22, 40, 36, 12)
      fs(ctx, CORAL, 2.5)
      ctx.restore()
      // lưng ghế phía trước
      const bt = y + h - 58
      rr(ctx, x + 14, bt, w - 28, 58, 12)
      fs(ctx, dk(c, 0.12))
      bevel(ctx, x + 14, bt, w - 28, 58, 12, dk(c, 0.12))
      rr(ctx, x + 14, bt, w - 28, 58, 12)
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.stroke()
      rr(ctx, x + 14, bt - 14, w - 28, 26, 13)
      fs(ctx, lt(c, 0.08))
      line(ctx, [x + 30, bt - 6, x + w - 30, bt - 6], rgba('#ffffff', 0.35), 3)
      for (let k = 1; k < 3; k++) line(ctx, [x + 14 + k * ((w - 28) / 3), bt + 16, x + 14 + k * ((w - 28) / 3), y + h - 8], rgba(dk(c, 0.4), 0.6), 2)
      // tay vịn
      for (const ax of [x - 4, x + w - 30]) {
        block(ctx, ax, y - 6, 34, h + 6, 38, dk(c, 0.04), { r: 14, noShadow: true })
      }
      break
    }
    case 'tank': {
      // bể cá trên tủ
      block(ctx, x, y, w, h, 34, '#3d3542', { r: 6 })
      const t = y - 34
      const by = t + h - 6
      const tt = by - 72
      rr(ctx, x + 6, tt, w - 12, 72, 6)
      const g = ctx.createLinearGradient(0, tt, 0, by)
      g.addColorStop(0, '#a6e4f2')
      g.addColorStop(1, '#4fb2cf')
      ctx.fillStyle = g
      ctx.fill()
      ctx.save()
      rr(ctx, x + 6, tt, w - 12, 72, 6)
      ctx.clip()
      // cát + rong
      ctx.fillStyle = '#e8cf8a'
      ell(ctx, x + w / 2, by + 4, w * 0.6, 14)
      ctx.fill()
      for (let k = 0; k < 4; k++) {
        const sx = x + 24 + k * 44
        ctx.strokeStyle = k % 2 ? '#3f9f4a' : '#5fbf5a'
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.moveTo(sx, by)
        ctx.quadraticCurveTo(sx - 10, by - 26, sx + 4, by - 48 + (k % 2) * 12)
        ctx.stroke()
      }
      for (const [fx, fy, c] of [
        [x + 60, tt + 26, '#ff7a3d'],
        [x + 122, tt + 44, '#f2c14e'],
        [x + 96, tt + 18, '#ff5d8f'],
      ] as const) {
        ell(ctx, fx, fy, 10, 6)
        fs(ctx, c, 1.8)
        ctx.beginPath()
        ctx.moveTo(fx + 8, fy)
        ctx.lineTo(fx + 16, fy - 6)
        ctx.lineTo(fx + 16, fy + 6)
        ctx.closePath()
        fs(ctx, c, 1.8)
        circle(ctx, fx - 5, fy - 1, 1.5)
        ctx.fillStyle = INK
        ctx.fill()
      }
      ctx.fillStyle = 'rgba(255,255,255,0.7)'
      for (let k = 0; k < 6; k++) {
        circle(ctx, x + w - 30 + (k % 2) * 4, tt + 60 - k * 9, 2 + (k % 3))
        ctx.fill()
      }
      ctx.restore()
      rr(ctx, x + 6, tt, w - 12, 72, 6)
      ctx.strokeStyle = INK
      ctx.lineWidth = 3.5
      ctx.stroke()
      rr(ctx, x + 2, tt - 8, w - 4, 12, 4)
      fs(ctx, '#2a2530', 2.5)
      shine(ctx, x + 14, tt + 6, 30, 5, 0.6)
      shine(ctx, x + 12, tt + 14, 4, 40, 0.5)
      break
    }

    /* ---------------- PHÒNG THỜ ---------------- */
    case 'altar': {
      const red = '#7a2a22'
      const gold = '#e3b04a'
      // tầng trên (ở sau)
      block(ctx, x + 36, y, w - 72, 36, 36, '#6a221c', { r: 4, noShadow: true })
      const t2 = y - 36
      // tầng dưới
      block(ctx, x, y + 36, w, h - 36, 30, red, { r: 5 })
      const fy = y + h - 30
      for (let k = 0; k < 3; k++) {
        const dx = x + 10 + k * ((w - 20) / 3)
        rr(ctx, dx + 4, fy + 5, (w - 20) / 3 - 8, 20, 3)
        ctx.strokeStyle = gold
        ctx.lineWidth = 2.5
        ctx.stroke()
        // hoa văn mây
        ctx.beginPath()
        ctx.arc(dx + (w - 20) / 6 - 8, fy + 18, 5, Math.PI, 0)
        ctx.arc(dx + (w - 20) / 6 + 4, fy + 18, 5, Math.PI, 0)
        ctx.stroke()
      }
      line(ctx, [x + 6, y + 36 - 30 + 4, x + w - 6, y + 36 - 30 + 4], gold, 2)
      // mặt tầng trên: ảnh thờ, bát hương
      const u = t2 + 22
      for (const dx of [-62, 62]) {
        rr(ctx, x + w / 2 + dx - 14, u - 26, 28, 34, 3)
        fs(ctx, gold, 2.2)
        rr(ctx, x + w / 2 + dx - 9, u - 21, 18, 24, 2)
        ctx.fillStyle = '#d9d2c4'
        ctx.fill()
        circle(ctx, x + w / 2 + dx, u - 12, 5)
        ctx.fillStyle = '#8a8378'
        ctx.fill()
        ctx.fillStyle = '#6f685e'
        ctx.fillRect(x + w / 2 + dx - 7, u - 6, 14, 9)
      }
      // bát hương
      const hx = x + w / 2
      ell(ctx, hx, u + 14, 22, 9)
      fs(ctx, '#d9e4ea', 2.5)
      rr(ctx, hx - 20, u - 2, 40, 18, 8)
      fs(ctx, '#e9f0f3', 2.5)
      ctx.strokeStyle = '#3d6bb5'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(hx - 14, u + 8)
      ctx.quadraticCurveTo(hx, u + 2, hx + 14, u + 8)
      ctx.stroke()
      ell(ctx, hx, u - 2, 20, 6)
      fs(ctx, '#c9b9a0', 2)
      for (let k = -2; k <= 2; k++) {
        line(ctx, [hx + k * 5, u - 2, hx + k * 6, u - 26], '#b0413a', 2.5)
        circle(ctx, hx + k * 6, u - 27, 2.2)
        ctx.fillStyle = '#ffb347'
        ctx.fill()
      }
      // khói
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(hx, u - 30)
      ctx.bezierCurveTo(hx - 10, u - 38, hx + 10, u - 44, hx - 2, u - 52)
      ctx.stroke()
      // tầng dưới: mâm ngũ quả, đèn, lọ hoa, chén nước
      const lo = y + 36 - 30 + 4
      const mx = x + w / 2
      ell(ctx, mx, lo + 34, 30, 11)
      fs(ctx, gold, 2.5)
      rr(ctx, mx - 8, lo + 30, 16, 12, 2)
      fs(ctx, dk(gold, 0.2), 2)
      const fruits: [number, number, string, number][] = [
        [-16, 22, '#7cc04a', 10],
        [16, 22, '#f2c14e', 10],
        [0, 24, '#ff8a3d', 10],
        [-8, 12, '#e0644c', 9],
        [8, 12, '#f2c14e', 9],
        [0, 2, '#7cc04a', 8],
      ]
      for (const [fx, fyy, c, r] of fruits) fruit(ctx, mx + fx, lo + fyy, r, c)
      for (const dx of [-112, 112]) {
        // đèn thờ hoa sen
        const lx = x + w / 2 + dx
        rr(ctx, lx - 5, lo + 6, 10, 28, 2)
        fs(ctx, gold, 2)
        ell(ctx, lx, lo + 34, 12, 4)
        fs(ctx, gold, 2)
        for (let k = -1; k <= 1; k++) {
          ell(ctx, lx + k * 7, lo + 2, 5, 9, k * 0.5)
          fs(ctx, '#ff7a6a', 1.8)
        }
        const g = ctx.createRadialGradient(lx, lo + 2, 1, lx, lo + 2, 24)
        g.addColorStop(0, 'rgba(255,170,120,0.5)')
        g.addColorStop(1, 'rgba(255,170,120,0)')
        ctx.fillStyle = g
        circle(ctx, lx, lo + 2, 24)
        ctx.fill()
      }
      for (const dx of [-66, 66]) {
        // lọ hoa cúc
        const vx = x + w / 2 + dx
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI / 2 + (k - 2) * 0.45
          circle(ctx, vx + Math.cos(a) * 12, lo + 4 + Math.sin(a) * 14, 6)
          fs(ctx, k % 2 ? '#ffd24a' : '#ffe78a', 1.5)
        }
        rr(ctx, vx - 7, lo + 6, 14, 28, 5)
        fs(ctx, '#e9f0f3', 2)
        line(ctx, [vx - 4, lo + 16, vx + 4, lo + 16], '#3d6bb5', 2)
      }
      for (let k = 0; k < 3; k++) {
        circle(ctx, x + w / 2 - 14 + k * 14, lo + 48, 4)
        fs(ctx, '#ffffff', 1.4)
      }
      break
    }
    case 'trangky': {
      // bộ bàn trà gỗ + hai đôn sứ
      for (const sx of [x - 28, x + w + 28]) stool(ctx, sx, y + h / 2 + 10, '#5b8fc4')
      const c = '#7a3f24'
      const t = table(ctx, x, y, w, h, L, c, 8)
      rr(ctx, x + 10, t + 10, w - 20, h - 20, 6)
      ctx.strokeStyle = '#e3b04a'
      ctx.lineWidth = 2
      ctx.stroke()
      // khay trà
      const cx = x + w / 2
      const cy = t + h / 2
      rr(ctx, cx - 46, cy - 30, 92, 60, 10)
      fs(ctx, '#5b2c18', 2.5)
      // ấm
      ell(ctx, cx, cy + 2, 16, 13)
      fs(ctx, '#c9985a', 2.5)
      ell(ctx, cx, cy - 4, 8, 5)
      fs(ctx, '#b07a3a', 1.8)
      line(ctx, [cx + 14, cy, cx + 26, cy - 6], INK, 5)
      line(ctx, [cx + 14, cy, cx + 26, cy - 6], '#c9985a', 2.5)
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.7
        const px = cx + Math.cos(a) * 32
        const py = cy + Math.sin(a) * 20
        circle(ctx, px, py, 6)
        fs(ctx, '#f6efe2', 1.6)
        circle(ctx, px, py, 3.5)
        ctx.fillStyle = '#b07a3a'
        ctx.fill()
      }
      // dĩa mứt
      ell(ctx, x + 30, t + h - 26, 16, 12)
      fs(ctx, '#ffffff', 2)
      for (let k = 0; k < 4; k++) {
        circle(ctx, x + 24 + (k % 2) * 12, t + h - 30 + Math.floor(k / 2) * 8, 4)
        ctx.fillStyle = ['#e0644c', '#f2b632', '#7cc04a', '#f08fb0'][k]
        ctx.fill()
      }
      break
    }
    case 'pclock': {
      // đồng hồ quả lắc
      const c = '#6b3a22'
      const fy = tall(ctx, x, y, w, h, L, c, 14, 6)
      rr(ctx, x - 4, fy - 18, w + 8, 14, 6)
      fs(ctx, dk(c, 0.1), 2.5)
      circle(ctx, x + w / 2, fy + 22, w / 2 - 8)
      fs(ctx, '#f6efe2', 2.5)
      ctx.fillStyle = INK
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2
        circle(ctx, x + w / 2 + Math.cos(a) * (w / 2 - 13), fy + 22 + Math.sin(a) * (w / 2 - 13), 1.2)
        ctx.fill()
      }
      line(ctx, [x + w / 2, fy + 22, x + w / 2 + 7, fy + 15], INK, 2.5)
      line(ctx, [x + w / 2, fy + 22, x + w / 2, fy + 10], INK, 2)
      rr(ctx, x + 8, fy + 44, w - 16, L - 58, 4)
      fs(ctx, '#3a2a20', 2)
      line(ctx, [x + w / 2, fy + 46, x + w / 2 + 4, fy + L - 30], '#e3b04a', 2)
      circle(ctx, x + w / 2 + 4, fy + L - 28, 7)
      fs(ctx, '#e3b04a', 2)
      shine(ctx, x + 11, fy + 48, 3, L - 70, 0.4)
      break
    }

    /* ---------------- NHÀ KHO / GARA / GIẶT ---------------- */
    case 'shelf':
    case 'shelfV': {
      const vertical = p.kind === 'shelfV'
      const c = '#8e989e'
      if (!vertical) {
        const fy = tall(ctx, x, y, w, h, L, '#59626a', 14, 3)
        rr(ctx, x + 6, fy + 4, w - 12, L - 8, 2)
        ctx.fillStyle = '#3a4046'
        ctx.fill()
        const rows = 3
        const rh = (L - 8) / rows
        for (let k = 0; k < rows; k++) {
          const by = fy + 4 + (k + 1) * rh
          // đồ trên kệ
          let xx = x + 10
          let q = 0
          while (xx < x + w - 30) {
            const kind = Math.floor(R() * 4)
            if (kind === 0) {
              const bw = 30 + R() * 20
              rr(ctx, xx, by - rh + 8, bw, rh - 10, 2)
              fs(ctx, '#d4a465', 2)
              ctx.fillStyle = '#e8d4a8'
              ctx.fillRect(xx + bw / 2 - 4, by - rh + 9, 8, rh - 12)
              xx += bw + 4
            } else if (kind === 1) {
              rr(ctx, xx, by - 24, 20, 22, 3)
              fs(ctx, ['#e0644c', '#4d8cc4', '#f2b632'][q % 3], 2)
              ell(ctx, xx + 10, by - 24, 10, 3)
              fs(ctx, '#c7ced2', 1.5)
              xx += 24
            } else if (kind === 2) {
              for (let s = 0; s < 2; s++) {
                rr(ctx, xx + s * 12, by - 18, 10, 16, 3)
                fs(ctx, '#7fc8e6', 1.5)
              }
              xx += 28
            } else {
              ell(ctx, xx + 14, by - 9, 14, 7)
              fs(ctx, '#2a2530', 2)
              ell(ctx, xx + 14, by - 9, 6, 3)
              ctx.fillStyle = '#6a6470'
              ctx.fill()
              xx += 32
            }
            q++
          }
          rr(ctx, x + 3, by - 3, w - 6, 6, 1)
          fs(ctx, c, 1.8)
        }
        for (const px of [x + 2, x + w - 8]) {
          rr(ctx, px, fy - 2, 6, L + 2, 2)
          fs(ctx, '#7c868d', 1.8)
        }
      } else {
        block(ctx, x, y, w, h, L * 0.5, c, { r: 3 })
        const t = y - L * 0.5
        rr(ctx, x + 5, t + 5, w - 10, h - 10, 2)
        ctx.fillStyle = '#5a6268'
        ctx.fill()
        let yy = t + 10
        let k = 0
        while (yy < t + h - 30) {
          const bh = 34 + R() * 24
          if (k % 3 === 2) {
            for (let s = 0; s < 2; s++) {
              circle(ctx, x + 22 + s * 28, yy + 14, 12)
              fs(ctx, ['#e0644c', '#4d8cc4', '#f2b632'][(k + s) % 3], 2)
              ell(ctx, x + 22 + s * 28, yy + 14, 7, 7)
              fs(ctx, '#c7ced2', 1.5)
            }
            yy += 34
          } else {
            rr(ctx, x + 9, yy, w - 18, bh, 3)
            fs(ctx, k % 2 ? '#c9985a' : '#d4a465', 2)
            ctx.fillStyle = '#e8d4a8'
            ctx.fillRect(x + w / 2 - 5, yy + 2, 10, bh - 4)
            yy += bh + 6
          }
          k++
        }
      }
      break
    }
    case 'boxes':
    case 'boxes2': {
      const c = p.kind === 'boxes' ? '#d4a465' : '#c99556'
      block(ctx, x, y, w, h, L, c, { r: 3 })
      const fy = y + h - L
      ctx.fillStyle = '#e8d4a8'
      ctx.fillRect(x + w / 2 - 7, ty + 2, 14, h - 4)
      ctx.fillRect(x + w / 2 - 7, fy, 14, 12)
      line(ctx, [x + 6, ty + h / 2, x + w - 6, ty + h / 2], rgba(dk(c, 0.4), 0.6), 1.5)
      // nhãn
      rr(ctx, x + 10, fy + 14, 30, 18, 2)
      fs(ctx, '#fffaf0', 1.5)
      line(ctx, [x + 14, fy + 20, x + 34, fy + 20], rgba(INK, 0.6), 1.5)
      line(ctx, [x + 14, fy + 26, x + 28, fy + 26], rgba(INK, 0.6), 1.5)
      // mũi tên "this side up"
      line(ctx, [x + w - 20, fy + L - 10, x + w - 20, fy + 12], rgba(INK, 0.5), 2)
      if (p.kind === 'boxes') {
        // thùng nhỏ chồng lên
        block(ctx, x + 18, ty + 26, w * 0.55, h * 0.5, 30, '#e0b47a', { r: 3, noShadow: true })
        ctx.fillStyle = '#f0dcb4'
        ctx.fillRect(x + 18 + w * 0.275 - 5, ty + 26 - 30 + 2, 10, h * 0.5 - 4)
      }
      break
    }
    case 'sacks': {
      // bao gạo
      softShadow(ctx, () => rr(ctx, x, y + 6, w, h, 20), 10, 0.32)
      const sack = (sx: number, sy: number, sw: number, sh: number) => {
        ctx.beginPath()
        ctx.moveTo(sx + 8, sy)
        ctx.quadraticCurveTo(sx + sw / 2, sy - 8, sx + sw - 8, sy)
        ctx.quadraticCurveTo(sx + sw + 6, sy + sh / 2, sx + sw - 4, sy + sh)
        ctx.quadraticCurveTo(sx + sw / 2, sy + sh + 6, sx + 4, sy + sh)
        ctx.quadraticCurveTo(sx - 6, sy + sh / 2, sx + 8, sy)
        ctx.closePath()
        fs(ctx, '#efe3c6', 2.5)
        ctx.save()
        ctx.clip()
        ctx.fillStyle = 'rgba(160,130,80,0.25)'
        ctx.fillRect(sx, sy + sh * 0.65, sw, sh)
        ctx.restore()
        rr(ctx, sx + sw / 2 - 14, sy + sh / 2 - 6, 28, 12, 2)
        fs(ctx, '#c0533f', 1.5)
        line(ctx, [sx + 10, sy + 4, sx + sw - 10, sy + 4], 'rgba(120,90,50,0.6)', 2)
      }
      sack(x + 4, y - 16, w * 0.5, h * 0.8)
      sack(x + w * 0.48, y - 12, w * 0.5, h * 0.8)
      sack(x + w * 0.22, y - 42, w * 0.55, h * 0.75)
      break
    }
    case 'coop': {
      const c = '#a87443'
      // chuồng gà: thân gỗ + mái ngói + cửa + cầu thang
      block(ctx, x, y + 20, w, h - 20, L, c, { r: 6 })
      const fy = y + h - L
      // ván gỗ
      for (let k = 1; k < 5; k++) line(ctx, [x + 3, fy + k * (L / 5), x + w - 3, fy + k * (L / 5)], rgba(dk(c, 0.4), 0.55), 1.6)
      rr(ctx, x + w / 2 - 22, fy + 10, 44, L - 10, 18)
      fs(ctx, '#2a1810', 2.5)
      // gà mái thò đầu
      circle(ctx, x + w / 2, fy + 30, 13)
      fs(ctx, '#fff8ee', 2.5)
      ell(ctx, x + w / 2, fy + 16, 6, 5)
      fs(ctx, '#e0644c', 1.8)
      ctx.beginPath()
      ctx.moveTo(x + w / 2 - 3, fy + 33)
      ctx.lineTo(x + w / 2 + 3, fy + 33)
      ctx.lineTo(x + w / 2, fy + 39)
      ctx.closePath()
      fs(ctx, '#f2b632', 1.5)
      for (const dx of [-5, 5]) {
        circle(ctx, x + w / 2 + dx, fy + 28, 1.8)
        ctx.fillStyle = INK
        ctx.fill()
      }
      // mái hai mái
      const rt = y + 20 - L - 30
      const rh = h - 20 + 10
      ctx.beginPath()
      ctx.moveTo(x - 12, rt + rh)
      ctx.lineTo(x - 12, rt + 14)
      ctx.lineTo(x + w / 2, rt - 6)
      ctx.lineTo(x + w + 12, rt + 14)
      ctx.lineTo(x + w + 12, rt + rh)
      ctx.closePath()
      fs(ctx, '#b4503a', 3)
      ctx.save()
      ctx.clip()
      for (let yy = rt; yy < rt + rh; yy += 12) {
        line(ctx, [x - 12, yy + 8, x + w + 12, yy + 8], 'rgba(90,30,20,0.45)', 2)
        for (let xx = x - 12 + ((yy / 12) % 2) * 10; xx < x + w + 12; xx += 20) line(ctx, [xx, yy + 8, xx, yy + 20], 'rgba(90,30,20,0.3)', 1.5)
      }
      ctx.fillStyle = 'rgba(255,220,200,0.18)'
      ctx.fillRect(x - 12, rt, w / 2 + 12, rh)
      ctx.restore()
      line(ctx, [x + w / 2, rt - 6, x + w / 2, rt + rh], dk('#b4503a', 0.35), 4)
      rr(ctx, x - 12, rt + rh - 6, w + 24, 10, 4)
      fs(ctx, dk('#b4503a', 0.2), 2.5)
      // rơm rơi
      ctx.strokeStyle = '#e0b54e'
      ctx.lineWidth = 2
      for (let k = 0; k < 8; k++) {
        const sx = x + 20 + R() * (w - 40)
        ctx.beginPath()
        ctx.moveTo(sx, y + h + 6)
        ctx.lineTo(sx + 8 - R() * 16, y + h + 10 + R() * 6)
        ctx.stroke()
      }
      break
    }
    case 'vegbed': {
      block(ctx, x, y, w, h, L + 8, '#8a5a3a', { r: 6 })
      const t = y - L - 8
      rr(ctx, x + 7, t + 7, w - 14, h - 14, 4)
      fs(ctx, '#6b4a2b', 2)
      for (let k = 0; k < 7; k++) {
        for (const [ri, yy] of [
          [0, t + 24],
          [1, t + 56],
        ] as const) {
          const vx = x + 24 + k * 35 + ri * 8
          if (ri === 0) {
            // xà lách
            for (let l = 0; l < 6; l++) {
              const a = (l / 6) * Math.PI * 2
              ell(ctx, vx + Math.cos(a) * 6, yy + Math.sin(a) * 5, 8, 5, a)
              fs(ctx, l % 2 ? '#7cc04a' : '#9ad66a', 1.4)
            }
            circle(ctx, vx, yy, 5)
            fs(ctx, '#b9e68a', 1.2)
          } else {
            // cà rốt lá
            for (let l = -1; l <= 1; l++) line(ctx, [vx, yy + 6, vx + l * 6, yy - 10], '#4f9a3a', 3)
            ell(ctx, vx, yy + 7, 5, 3)
            fs(ctx, '#ff8a3d', 1.4)
          }
        }
      }
      break
    }
    case 'car': {
      softShadow(ctx, () => rr(ctx, x + 6, y + 10, w, h, 50), 16, 0.4)
      for (const [wx, wy] of [
        [x - 8, y + 56],
        [x + w - 14, y + 56],
        [x - 8, y + h - 116],
        [x + w - 14, y + h - 116],
      ]) {
        rr(ctx, wx, wy - L + 10, 22, 62, 8)
        fs(ctx, '#2a2530', 3)
        line(ctx, [wx + 5, wy - L + 20, wx + 5, wy - L + 62], '#55505c', 2)
      }
      const c = '#e0644c'
      const top = y - L + 10
      // thân
      rr(ctx, x, top + 12, w, h, 46)
      fs(ctx, dk(c, 0.3), 4)
      rr(ctx, x, top, w, h - 8, 46)
      fs(ctx, c, 4)
      bevel(ctx, x, top, w, h - 8, 46, c)
      // nắp capo
      ctx.beginPath()
      ctx.moveTo(x + 30, top + 20)
      ctx.quadraticCurveTo(x + w / 2, top + 6, x + w - 30, top + 20)
      ctx.lineTo(x + w - 26, top + 82)
      ctx.lineTo(x + 26, top + 82)
      ctx.closePath()
      fs(ctx, lt(c, 0.08), 2.5)
      line(ctx, [x + w / 2 - 20, top + 30, x + w / 2 - 22, top + 74], rgba('#ffffff', 0.35), 3)
      // kính trước
      ctx.beginPath()
      ctx.moveTo(x + 22, top + 96)
      ctx.quadraticCurveTo(x + w / 2, top + 82, x + w - 22, top + 96)
      ctx.lineTo(x + w - 30, top + 152)
      ctx.lineTo(x + 30, top + 152)
      ctx.closePath()
      const g = ctx.createLinearGradient(x, top + 90, x + w, top + 150)
      g.addColorStop(0, '#bfe7f4')
      g.addColorStop(1, '#6fb5d0')
      ctx.fillStyle = g
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.fillStyle = 'rgba(255,255,255,0.55)'
      ctx.beginPath()
      ctx.moveTo(x + 44, top + 98)
      ctx.lineTo(x + 76, top + 94)
      ctx.lineTo(x + 52, top + 150)
      ctx.lineTo(x + 34, top + 150)
      ctx.closePath()
      ctx.fill()
      // mui
      rr(ctx, x + 28, top + 156, w - 56, 120, 16)
      fs(ctx, dk(c, 0.08), 3)
      shine(ctx, x + 38, top + 166, 50, 6, 0.4)
      // kính hậu
      ctx.beginPath()
      ctx.moveTo(x + 30, top + 282)
      ctx.lineTo(x + w - 30, top + 282)
      ctx.quadraticCurveTo(x + w - 22, top + 318, x + w - 26, top + 326)
      ctx.quadraticCurveTo(x + w / 2, top + 334, x + 26, top + 326)
      ctx.quadraticCurveTo(x + 22, top + 318, x + 30, top + 282)
      ctx.closePath()
      fs(ctx, '#7fbcd4', 3)
      // gương chiếu hậu
      for (const s of [-1, 1]) {
        ell(ctx, x + w / 2 + s * (w / 2 + 6), top + 106, 10, 7)
        fs(ctx, c, 2.5)
      }
      // đèn
      for (const dx of [22, w - 50]) {
        rr(ctx, x + dx, top + 10, 28, 16, 8)
        fs(ctx, '#fff4c2', 2.5)
        rr(ctx, x + dx + 2, top + h - 30, 24, 12, 5)
        fs(ctx, '#c0302a', 2.2)
      }
      // biển số
      rr(ctx, x + w / 2 - 26, top + h - 22, 52, 14, 3)
      fs(ctx, '#ffffff', 2)
      ctx.font = `700 10px ${FONT}`
      ctx.fillStyle = INK
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('59A-777', x + w / 2, top + h - 14.5)
      break
    }
    case 'bike': {
      // xe máy tay ga nhìn từ trên
      const cx = x + w / 2
      const c = mapId === 'truong' && x > 1400 ? '#4d8cc4' : '#2f6fb5'
      softShadow(ctx, () => rr(ctx, cx - 22, y + 8, 50, h - 4, 24), 10, 0.36)
      const t = y - L + 14
      rr(ctx, cx - 11, t - 2, 22, 48, 10)
      fs(ctx, '#2a2530', 2.5)
      rr(ctx, cx - 11, t + h - 46, 22, 50, 10)
      fs(ctx, '#2a2530', 2.5)
      // thân
      ctx.beginPath()
      ctx.moveTo(cx - 20, t + 40)
      ctx.quadraticCurveTo(cx, t + 24, cx + 20, t + 40)
      ctx.lineTo(cx + 29, t + h - 40)
      ctx.quadraticCurveTo(cx, t + h - 20, cx - 29, t + h - 40)
      ctx.closePath()
      fs(ctx, c, 3)
      ctx.save()
      ctx.clip()
      ctx.fillStyle = rgba(dk(c, 0.4), 0.5)
      ctx.fillRect(cx + 8, t + 20, 30, h)
      ctx.fillStyle = 'rgba(255,255,255,0.25)'
      ctx.fillRect(cx - 24, t + 40, 6, h - 90)
      ctx.restore()
      // sàn để chân
      rr(ctx, cx - 17, t + 56, 34, 30, 6)
      fs(ctx, '#3d3542', 2)
      // yên
      rr(ctx, cx - 17, t + 86, 34, 54, 14)
      fs(ctx, '#2a2530', 2.5)
      shine(ctx, cx - 9, t + 94, 4, 30, 0.35)
      // ghi đông + gương
      line(ctx, [cx - 30, t + 30, cx + 30, t + 30], INK, 7)
      line(ctx, [cx - 29, t + 30, cx + 29, t + 30], '#c7ced2', 3.5)
      for (const s of [-1, 1]) {
        line(ctx, [cx + s * 20, t + 30, cx + s * 26, t + 14], INK, 2.5)
        ell(ctx, cx + s * 27, t + 12, 7, 5)
        fs(ctx, '#c7ced2', 2)
      }
      ell(ctx, cx, t + 18, 12, 7)
      fs(ctx, '#fff4c2', 2.2)
      // baga sau
      rr(ctx, cx - 14, t + h - 34, 28, 16, 3)
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.5
      ctx.stroke()
      rr(ctx, cx - 8, t + h - 18, 16, 8, 3)
      fs(ctx, '#e0644c', 2)
      // mũ bảo hiểm
      if (mapId === 'nha') {
        circle(ctx, cx + 4, t + 112, 13)
        fs(ctx, MUSTARD, 2.5)
        ell(ctx, cx + 4, t + 120, 11, 4)
        fs(ctx, '#2a2530', 1.5)
      }
      break
    }
    case 'bicycle': {
      softShadow(ctx, () => rr(ctx, x + w / 2 - 20, y + 8, 46, h - 4, 22), 10, 0.32)
      const colors = ['#e0644c', '#2fa79a', '#f2b632', '#9b6bd6']
      bicycle(ctx, x + w / 2, y - L + 18, h - 10, colors[Math.floor(x / 90) % colors.length])
      break
    }
    case 'bench': {
      // bàn thợ gara
      const c = '#9a6a44'
      block(ctx, x, y, w, h, L, c, { r: 4 })
      const fy = y + h - L
      panel(ctx, x + 6, fy + 5, w - 12, L - 12, 3, lt(c, 0.06), 2)
      for (let k = 0; k < 5; k++) line(ctx, [x + 4, ty + 10 + k * (h / 5), x + w - 4, ty + 10 + k * (h / 5)], rgba(dk(c, 0.4), 0.4), 1.5)
      // ê tô
      rr(ctx, x + 14, ty + 8, 42, 26, 4)
      fs(ctx, '#4d8cc4', 2.5)
      rr(ctx, x + 22, ty + 14, 26, 10, 2)
      fs(ctx, '#2a2530', 1.5)
      // búa
      line(ctx, [x + 22, ty + 60, x + 50, ty + 92], INK, 7)
      line(ctx, [x + 22, ty + 60, x + 50, ty + 92], '#d9a96a', 4)
      rr(ctx, x + 12, ty + 50, 22, 14, 3)
      fs(ctx, '#6a7277', 2)
      // cờ lê
      line(ctx, [x + 20, ty + 120, x + 48, ty + 146], INK, 7)
      line(ctx, [x + 20, ty + 120, x + 48, ty + 146], '#c7ced2', 4)
      circle(ctx, x + 18, ty + 118, 7)
      fs(ctx, '#c7ced2', 2)
      // tua vít
      line(ctx, [x + 40, ty + 112, x + 54, ty + 112], '#c7ced2', 3)
      rr(ctx, x + 26, ty + 108, 14, 8, 3)
      fs(ctx, '#e0644c', 1.8)
      // can dầu
      rr(ctx, x + 18, ty + h - 34, 30, 26, 4)
      fs(ctx, MUSTARD, 2.2)
      break
    }
    case 'toolbox': {
      block(ctx, x, y, w, h, L, '#d9553f', { r: 5 })
      const fy = y + h - L
      line(ctx, [x + 4, fy + L / 2, x + w - 4, fy + L / 2], INK, 2)
      rr(ctx, x + w / 2 - 10, fy + 4, 20, 8, 2)
      fs(ctx, '#c7ced2', 1.6)
      rr(ctx, x + 14, ty + h / 2 - 6, w - 28, 12, 6)
      ctx.strokeStyle = INK
      ctx.lineWidth = 5
      ctx.stroke()
      ctx.strokeStyle = '#2a2530'
      ctx.lineWidth = 3
      ctx.stroke()
      break
    }
    case 'washer': {
      const n = 2
      const uw = (w - 8) / n
      for (let k = 0; k < n; k++) {
        const ux = x + k * (uw + 8)
        const c = '#f3f6f7'
        const fy = tall(ctx, ux, y, uw, h, L, c, 18, 10)
        rr(ctx, ux + 6, fy + 6, uw - 12, 14, 4)
        fs(ctx, '#dfe6e9', 2)
        circle(ctx, ux + uw - 18, fy + 13, 5)
        fs(ctx, METAL, 1.5)
        rr(ctx, ux + 12, fy + 9, 26, 8, 2)
        fs(ctx, '#3d3542', 1.5)
        ctx.fillStyle = '#7cff9a'
        ctx.fillRect(ux + 15, fy + 11, 8, 4)
        const cy = fy + 22 + (L - 28) / 2
        const rD = Math.min(uw, L - 22) / 2 - 6
        circle(ctx, ux + uw / 2, cy, rD)
        fs(ctx, '#c7ced2', 3)
        circle(ctx, ux + uw / 2, cy, rD - 7)
        const g = ctx.createRadialGradient(ux + uw / 2 - 6, cy - 6, 2, ux + uw / 2, cy, rD)
        g.addColorStop(0, '#d9f1f8')
        g.addColorStop(1, '#6fb5d0')
        ctx.fillStyle = g
        ctx.fill()
        ctx.strokeStyle = INK
        ctx.lineWidth = 2
        ctx.stroke()
        // quần áo xoay
        ctx.save()
        circle(ctx, ux + uw / 2, cy, rD - 8)
        ctx.clip()
        for (let q = 0; q < 3; q++) {
          ell(ctx, ux + uw / 2 + (q - 1) * 10, cy + 10 - q * 4, 14, 7, q)
          ctx.fillStyle = ['#e0644c', '#f2b632', '#4d8cc4'][q]
          ctx.globalAlpha = 0.6
          ctx.fill()
        }
        ctx.restore()
        shine(ctx, ux + uw / 2 - rD * 0.6, cy - rD * 0.6, 12, 6, 0.8)
      }
      // chai nước giặt trên nóc
      rr(ctx, x + 20, y + h - L - 40, 18, 26, 5)
      fs(ctx, TEAL, 2)
      rr(ctx, x + 24, y + h - L - 46, 10, 8, 2)
      fs(ctx, '#ffffff', 1.5)
      break
    }
    case 'rack': {
      // giàn phơi đồ
      softShadow(ctx, () => rr(ctx, x + 4, y + 6, w, h, 8), 10, 0.25)
      const rt = y - L
      for (const px of [x + 4, x + w - 8]) {
        line(ctx, [px, y + h - 4, px + 2, rt], INK, 6)
        line(ctx, [px, y + h - 4, px + 2, rt], '#c7ced2', 3)
        line(ctx, [px - 6, y + h - 2, px + 10, y + h - 2], INK, 5)
      }
      line(ctx, [x, rt + 2, x + w, rt + 2], INK, 6)
      line(ctx, [x, rt + 2, x + w, rt + 2], '#d6dde0', 3)
      const cols = ['#e0644c', '#4d8cc4', '#f2b632', '#ffffff', '#2fa79a', '#f08fb0']
      let xx = x + 12
      let k = 0
      while (xx < x + w - 30) {
        const c = cols[k % cols.length]
        const t = k % 3
        if (t === 0) {
          // áo thun
          ctx.beginPath()
          ctx.moveTo(xx, rt + 4)
          ctx.lineTo(xx + 34, rt + 4)
          ctx.lineTo(xx + 42, rt + 16)
          ctx.lineTo(xx + 34, rt + 20)
          ctx.lineTo(xx + 32, rt + 50)
          ctx.lineTo(xx + 2, rt + 50)
          ctx.lineTo(xx, rt + 20)
          ctx.lineTo(xx - 8, rt + 16)
          ctx.closePath()
          fs(ctx, c, 2.2)
          xx += 46
        } else if (t === 1) {
          // khăn sọc
          rr(ctx, xx, rt + 2, 26, 54, 3)
          fs(ctx, c, 2.2)
          ctx.fillStyle = 'rgba(255,255,255,0.6)'
          ctx.fillRect(xx + 2, rt + 40, 22, 4)
          ctx.fillRect(xx + 2, rt + 46, 22, 2)
          xx += 32
        } else {
          // quần
          ctx.beginPath()
          ctx.moveTo(xx, rt + 4)
          ctx.lineTo(xx + 30, rt + 4)
          ctx.lineTo(xx + 32, rt + 56)
          ctx.lineTo(xx + 18, rt + 56)
          ctx.lineTo(xx + 15, rt + 24)
          ctx.lineTo(xx + 12, rt + 56)
          ctx.lineTo(xx - 2, rt + 56)
          ctx.closePath()
          fs(ctx, '#3d6bb5', 2.2)
          xx += 38
        }
        // kẹp
        rr(ctx, xx - 26, rt - 2, 5, 9, 2)
        fs(ctx, '#f2b632', 1.2)
        k++
      }
      break
    }
    case 'shoerack': {
      const c = '#a8744a'
      block(ctx, x, y, w, h, L, c, { r: 5 })
      const cols = ['#e0644c', '#3d3542', '#f6efe2', '#4d8cc4']
      for (let k = 0; k < 3; k++) {
        for (const dx of [14, 34]) {
          ell(ctx, x + dx, ty + 20 + k * 30, 8, 13)
          fs(ctx, cols[(k + (dx > 20 ? 1 : 0)) % 4], 2)
          ell(ctx, x + dx, ty + 24 + k * 30, 4, 6)
          ctx.fillStyle = 'rgba(0,0,0,0.25)'
          ctx.fill()
        }
      }
      // dép tổ ong dưới sàn
      for (const dx of [-2, 22]) {
        ell(ctx, x + w + 12 + dx * 0.2, y + h - 20 + dx, 7, 13)
        fs(ctx, '#f2f2f2', 2)
      }
      break
    }
    case 'ironing': {
      softShadow(ctx, () => rr(ctx, x + 6, y + 8, w - 10, h - 4, 18), 8, 0.25)
      const t = y - L
      line(ctx, [x + 30, y + h, x + w - 40, t + h - 6], INK, 5)
      line(ctx, [x + w - 40, y + h, x + 30, t + h - 6], INK, 5)
      line(ctx, [x + 30, y + h, x + w - 40, t + h - 6], '#c7ced2', 2.5)
      line(ctx, [x + w - 40, y + h, x + 30, t + h - 6], '#c7ced2', 2.5)
      ctx.beginPath()
      ctx.moveTo(x, t + 6)
      ctx.lineTo(x + w - 30, t + 2)
      ctx.quadraticCurveTo(x + w + 4, t + h / 2, x + w - 30, t + h - 2)
      ctx.lineTo(x, t + h - 6)
      ctx.closePath()
      fs(ctx, '#9ad3e6', 3)
      ctx.save()
      ctx.clip()
      ctx.fillStyle = 'rgba(255,255,255,0.45)'
      for (let k = 0; k < 10; k++) {
        circle(ctx, x + 12 + k * 15, t + h / 2 + (k % 2 ? 6 : -6), 3)
        ctx.fill()
      }
      ctx.restore()
      // bàn ủi
      ctx.beginPath()
      ctx.moveTo(x + w - 70, t + 10)
      ctx.lineTo(x + w - 34, t + h / 2)
      ctx.lineTo(x + w - 70, t + h - 10)
      ctx.closePath()
      fs(ctx, '#f3f6f7', 2.5)
      line(ctx, [x + w - 66, t + h / 2, x + w - 48, t + h / 2], CORAL, 4)
      break
    }
    case 'laundryshelf': {
      const c = '#d9c3a0'
      block(ctx, x, y, w, h, L, c, { r: 4 })
      const fy = y + h - L
      panel(ctx, x + 6, fy + 5, w - 12, L - 12, 3, lt(c, 0.06), 2)
      // khăn gấp
      for (let k = 0; k < 3; k++) {
        for (let s = 0; s < 3; s++) {
          rr(ctx, x + 10 + k * 30, ty + 30 - s * 7, 26, 10, 3)
          fs(ctx, ['#ffffff', '#9ad3e6', '#f08fb0'][(k + s) % 3], 1.6)
        }
      }
      // chai giặt
      rr(ctx, x + w - 44, ty + 8, 16, 28, 4)
      fs(ctx, '#2fa79a', 2)
      rr(ctx, x + w - 24, ty + 14, 14, 22, 4)
      fs(ctx, '#f2b632', 2)
      break
    }
    case 'clothesline': {
      // dây phơi ngoài sân (không chắn đường)
      const ry = y - L
      ctx.beginPath()
      ctx.moveTo(x, ry)
      ctx.quadraticCurveTo(x + w / 2, ry + 16, x + w, ry)
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.strokeStyle = '#efe3c6'
      ctx.lineWidth = 1.5
      ctx.stroke()
      const cols = ['#ffffff', '#e0644c', '#4d8cc4', '#f2b632', '#2fa79a']
      for (let k = 0; k < 5; k++) {
        const cx = x + 26 + k * ((w - 52) / 4)
        const u = (cx - x) / w
        const sag = ry + 16 * 4 * u * (1 - u) * 0.5 * 2
        softShadow(ctx, () => rr(ctx, cx - 14, y - 6 + k * 2, 28, 10, 5), 6, 0.18)
        if (k % 2 === 0) {
          rr(ctx, cx - 14, sag, 28, 40, 3)
          fs(ctx, cols[k], 2)
          ctx.fillStyle = 'rgba(0,0,0,0.12)'
          ctx.fillRect(cx - 12, sag + 30, 24, 3)
        } else {
          ctx.beginPath()
          ctx.moveTo(cx - 16, sag)
          ctx.lineTo(cx + 16, sag)
          ctx.lineTo(cx + 22, sag + 10)
          ctx.lineTo(cx + 15, sag + 14)
          ctx.lineTo(cx + 14, sag + 40)
          ctx.lineTo(cx - 14, sag + 40)
          ctx.lineTo(cx - 15, sag + 14)
          ctx.lineTo(cx - 22, sag + 10)
          ctx.closePath()
          fs(ctx, cols[k], 2)
        }
        rr(ctx, cx - 2, sag - 4, 4, 8, 1.5)
        fs(ctx, '#d9a96a', 1)
      }
      break
    }

    /* ---------------- TRƯỜNG LÀNG ---------------- */
    case 'blackboard': {
      const top = y + h - L
      // bóng trên tường
      ctx.fillStyle = 'rgba(40,20,25,0.25)'
      rr(ctx, x - 4, top + 6, w + 16, L, 6)
      ctx.fill()
      rr(ctx, x - 10, top - 4, w + 20, L, 6)
      fs(ctx, '#8a5a3a', 3.5)
      rr(ctx, x - 2, top + 4, w + 4, L - 16, 3)
      const g = ctx.createLinearGradient(x, top, x + w, top + L)
      g.addColorStop(0, '#3a6a54')
      g.addColorStop(1, '#2c5544')
      ctx.fillStyle = g
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.5
      ctx.stroke()
      // vệt phấn mờ
      ctx.fillStyle = 'rgba(255,255,255,0.07)'
      for (let k = 0; k < 4; k++) {
        ell(ctx, x + 60 + k * 90, top + 34 + (k % 2) * 10, 44, 12, 0.1)
        ctx.fill()
      }
      ctx.font = `700 15px ${FONT}`
      ctx.fillStyle = 'rgba(255,255,255,0.88)'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      const ox = x > 900 ? 1 : 0
      ctx.fillText(ox ? 'Thứ hai, 17 tháng 12' : 'Thứ hai, 17 tháng 12', x + 14, top + 18)
      ctx.font = `800 17px ${FONT}`
      ctx.fillStyle = '#ffe78a'
      ctx.fillText(ox ? 'Tập đọc: Con Cáo' : 'Toán: 5 + 3 = 8', x + 14, top + 42)
      // hình vẽ phấn
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'
      ctx.lineWidth = 2.5
      if (ox) {
        // con chó
        circle(ctx, x + w - 70, top + 34, 14)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(x + w - 82, top + 26)
        ctx.lineTo(x + w - 86, top + 14)
        ctx.lineTo(x + w - 74, top + 22)
        ctx.moveTo(x + w - 58, top + 26)
        ctx.lineTo(x + w - 54, top + 14)
        ctx.lineTo(x + w - 66, top + 22)
        ctx.stroke()
      } else {
        circle(ctx, x + w - 60, top + 30, 12)
        ctx.stroke()
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2
          line(ctx, [x + w - 60 + Math.cos(a) * 16, top + 30 + Math.sin(a) * 16, x + w - 60 + Math.cos(a) * 22, top + 30 + Math.sin(a) * 22], 'rgba(255,231,138,0.9)', 2.5)
        }
      }
      // khay phấn + giẻ lau
      rr(ctx, x + 10, top + L - 14, w - 20, 9, 3)
      fs(ctx, '#b98454', 2)
      for (let k = 0; k < 3; k++) {
        rr(ctx, x + 40 + k * 22, top + L - 16, 14, 5, 2)
        ctx.fillStyle = ['#ffffff', '#ffe78a', '#f08fb0'][k]
        ctx.fill()
      }
      rr(ctx, x + w - 80, top + L - 20, 34, 12, 3)
      fs(ctx, '#3d3542', 2)
      ctx.fillStyle = '#e9e2d2'
      ctx.fillRect(x + w - 77, top + L - 12, 28, 3)
      break
    }
    case 'schooldesk': {
      const c = '#d9a066'
      const t = table(ctx, x, y, w, h, L, c, 4)
      // tấm chắn mặt trước
      rr(ctx, x + 4, t + h - 2, w - 8, L - 8, 3)
      fs(ctx, dk(c, 0.2), 2.5)
      line(ctx, [x + w / 2, t + 4, x + w / 2, t + h - 4], rgba(dk(c, 0.4), 0.5), 1.5)
      const cols = ['#4d8cc4', '#e0644c', '#5fbf6a', '#f2b632', '#9b6bd6']
      for (let k = 0; k < 2; k++) {
        const bx = x + 22 + k * (w / 2)
        const pick = Math.floor(R() * 5)
        if (R() < 0.5) openBook(ctx, bx + 22, t + 30, (R() - 0.5) * 0.3, cols[pick])
        else {
          rr(ctx, bx, t + 14, 44, 32, 3)
          fs(ctx, cols[pick], 2)
          ctx.fillStyle = 'rgba(255,255,255,0.75)'
          ctx.fillRect(bx + 8, t + 22, 28, 8)
        }
        ctx.save()
        ctx.translate(bx + 60, t + 30)
        ctx.rotate(0.5 + R())
        rr(ctx, -12, -2, 24, 4, 2)
        fs(ctx, '#f2b632', 1.2)
        ctx.restore()
      }
      // ghế băng phía sau (gần mắt)
      block(ctx, x + 6, y + h + 16, w - 12, 18, 18, '#a8743f', { r: 3, lw: 2.5 })
      break
    }
    case 'tdesk': {
      // bàn giáo viên + ghế
      chair(ctx, x + w / 2, y - 8, 's', '#7a4a2e', '#2fa79a')
      const c = '#a8683a'
      block(ctx, x, y, w, h, L, c, { r: 5 })
      const fy = y + h - L
      panel(ctx, x + 8, fy + 5, w - 16, L - 12, 3, lt(c, 0.06), 2)
      // sổ đầu bài, chồng vở, hộp phấn, lọ hoa
      for (let k = 0; k < 4; k++) {
        rr(ctx, x + 14 + k * 2, ty + 40 - k * 6, 54, 34, 3)
        fs(ctx, BOOKS[k * 2], 1.6)
      }
      rr(ctx, x + 84, ty + 18, 60, 42, 3)
      fs(ctx, '#3d6bb5', 2.2)
      ctx.fillStyle = '#fffaf0'
      ctx.fillRect(x + 92, ty + 28, 44, 10)
      rr(ctx, x + 152, ty + 50, 28, 16, 3)
      fs(ctx, '#ffffff', 1.8)
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = ['#ffffff', '#ffe78a', '#f08fb0'][k]
        ctx.fillRect(x + 156 + k * 7, ty + 54, 5, 8)
      }
      // lọ hoa
      rr(ctx, x + w - 30, ty + 18, 16, 24, 6)
      fs(ctx, '#9ad3e6', 2)
      for (let k = 0; k < 4; k++) {
        circle(ctx, x + w - 22 + (k - 1.5) * 8, ty + 10 - (k % 2) * 6, 6)
        fs(ctx, k % 2 ? '#e0644c' : '#ffd24a', 1.5)
      }
      break
    }
    case 'readtable': {
      const cc = '#6b4a2b'
      const seat = '#2fa79a'
      const n = 3
      const step = (w - 40) / n
      for (let k = 0; k < n; k++) chair(ctx, x + 20 + step * (k + 0.5), y - 18, 's', cc, seat)
      const t = table(ctx, x, y, w, h, L, '#a8714a', 8)
      // dải da xanh giữa bàn
      rr(ctx, x + 14, t + h / 2 - 8, w - 28, 16, 3)
      fs(ctx, '#3d7a5a', 1.8)
      const cols = ['#4d8cc4', '#e0644c', '#9b6bd6', '#2fa79a', '#f2b632', '#c0533f']
      for (let k = 0; k < n; k++) {
        const cx = x + 20 + step * (k + 0.5)
        openBook(ctx, cx - 8, t + 26, (R() - 0.5) * 0.3, cols[k])
        if (k !== 1) openBook(ctx, cx + 6, t + h - 26, (R() - 0.5) * 0.3, cols[k + 3])
      }
      // đèn bàn xanh
      for (const dx of [w * 0.33, w * 0.67]) {
        const lx = x + dx
        const g = ctx.createRadialGradient(lx, t + h / 2, 2, lx, t + h / 2, 50)
        g.addColorStop(0, 'rgba(255,230,160,0.45)')
        g.addColorStop(1, 'rgba(255,230,160,0)')
        ctx.fillStyle = g
        circle(ctx, lx, t + h / 2, 50)
        ctx.fill()
        rr(ctx, lx - 3, t + h / 2 - 16, 6, 16, 2)
        fs(ctx, '#e3b04a', 1.6)
        rr(ctx, lx - 18, t + h / 2 - 28, 36, 14, 7)
        fs(ctx, '#2f7a52', 2.2)
        shine(ctx, lx - 12, t + h / 2 - 25, 14, 3, 0.5)
      }
      // chồng sách
      for (let k = 0; k < 4; k++) {
        rr(ctx, x + w / 2 - 20 + (k % 2) * 3, t + h - 34 - k * 7, 40 - k * 2, 8, 2)
        fs(ctx, cols[k], 1.6)
      }
      for (let k = 0; k < n; k++) chair(ctx, x + 20 + step * (k + 0.5), y + h + 28, 'n', cc, seat)
      break
    }
    case 'lockers': {
      const n = Math.floor(w / 42)
      const uw = w / n
      softShadow(ctx, () => rr(ctx, x - 2, y + h - 12, w + 8, 18, 6), 7, 0.4)
      for (let k = 0; k < n; k++) {
        const c = k % 2 ? '#4d8cc4' : '#5aa0c8'
        const ux = x + k * uw
        rr(ctx, ux, y + h - L, uw, L, 3)
        fs(ctx, c, 2.5)
        bevel(ctx, ux, y + h - L, uw, L, 3, c, 0.8)
        rr(ctx, ux, y + h - L, uw, L, 3)
        ctx.strokeStyle = INK
        ctx.lineWidth = 2.5
        ctx.stroke()
        for (let s = 0; s < 3; s++) line(ctx, [ux + 9, y + h - L + 10 + s * 5, ux + uw - 9, y + h - L + 10 + s * 5], rgba(dk(c, 0.5), 0.8), 2)
        rr(ctx, ux + uw - 12, y + h - L / 2 - 6, 5, 14, 2)
        fs(ctx, '#d6dde0', 1.5)
        rr(ctx, ux + 8, y + h - L / 2 - 3, 14, 9, 1)
        fs(ctx, '#fffaf0', 1.2)
        ctx.font = `700 7px ${FONT}`
        ctx.fillStyle = INK
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(k + 1 + Math.floor(x / 40) % 20), ux + 15, y + h - L / 2 + 1.5)
      }
      rr(ctx, x - 2, y + h - L - 12, w + 4, 14, 3)
      fs(ctx, '#3d6bb5', 2.5)
      // cặp sách để trên nóc
      rr(ctx, x + uw * 0.5, y + h - L - 28, 30, 20, 6)
      fs(ctx, '#e0644c', 2)
      break
    }
    case 'canteen': {
      // quầy căn tin inox: nồi cơm, nồi canh, khay
      const fy = y + h - L
      block(ctx, x, y, w, h, L, '#d6dde0', { r: 5, side: '#b2bcc1' })
      for (let k = 0; k < Math.round(w / 70); k++) {
        const dx = x + 6 + k * ((w - 12) / Math.round(w / 70))
        panel(ctx, dx + 2, fy + 5, (w - 12) / Math.round(w / 70) - 4, L - 12, 3, '#c7d0d4', 2)
      }
      // nồi cơm to
      const pot = (cx: number, r: number, food: string, steam: boolean) => {
        softShadow(ctx, () => circle(ctx, cx + 2, ty + h / 2 + 4, r), 5, 0.4)
        line(ctx, [cx - r - 7, ty + h / 2 - 6, cx - r + 3, ty + h / 2 - 6], INK, 6)
        line(ctx, [cx + r - 3, ty + h / 2 - 6, cx + r + 7, ty + h / 2 - 6], INK, 6)
        rr(ctx, cx - r, ty + h / 2 - 10, r * 2, 24, 8)
        fs(ctx, '#aab4b9', 2.5)
        ell(ctx, cx, ty + h / 2 - 10, r, r * 0.6)
        fs(ctx, '#c7ced2', 2.5)
        ell(ctx, cx, ty + h / 2 - 10, r - 5, r * 0.6 - 4)
        ctx.fillStyle = food
        ctx.fill()
        if (steam) {
          ctx.strokeStyle = 'rgba(255,255,255,0.7)'
          ctx.lineWidth = 3
          for (const d of [-8, 8]) {
            ctx.beginPath()
            ctx.moveTo(cx + d, ty + h / 2 - 18)
            ctx.bezierCurveTo(cx + d - 8, ty + h / 2 - 30, cx + d + 8, ty + h / 2 - 38, cx + d, ty + h / 2 - 50)
            ctx.stroke()
          }
        }
      }
      const trays = (tx: number) => {
        for (let k = 0; k < 4; k++) {
          rr(ctx, tx + k * 3, ty + 12 + k * 4, 60, 42, 5)
          fs(ctx, '#dfe5e7', 1.8)
        }
        rr(ctx, tx + 14, ty + 24, 18, 18, 3)
        ctx.strokeStyle = 'rgba(100,110,115,0.6)'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
      if (w >= 300) {
        // bồn rửa khay
        rr(ctx, x + 12, ty + 10, 70, 58, 8)
        fs(ctx, '#aab4b9', 2.5)
        rr(ctx, x + 18, ty + 16, 58, 46, 6)
        ctx.fillStyle = '#9fc4cf'
        ctx.fill()
        rr(ctx, x + 26, ty + 26, 40, 26, 4)
        fs(ctx, '#e6eaec', 1.6)
        pot(x + 130, 30, '#ffffff', true)
        // bếp cho nồi cháo (chỗ cháy bếp)
        rr(ctx, x + 196, ty + 8, 140, 60, 8)
        fs(ctx, '#2f2a33', 2.5)
        circle(ctx, x + 266, ty + 38, 22)
        ctx.strokeStyle = '#6a6470'
        ctx.lineWidth = 4
        ctx.stroke()
        pot(x + 266, 26, '#f1e3c4', true)
      } else {
        trays(x + 14)
        pot(x + 120, 26, '#e9b85a', true)
        // rổ chuối
        ell(ctx, x + w - 40, ty + h / 2 - 4, 26, 20)
        fs(ctx, '#d4a465', 2.5)
        for (let k = 0; k < 3; k++) {
          ctx.beginPath()
          ctx.arc(x + w - 40, ty + h / 2 + 4 - k * 5, 16, Math.PI * 1.1, Math.PI * 1.9)
          ctx.strokeStyle = INK
          ctx.lineWidth = 8
          ctx.stroke()
          ctx.strokeStyle = '#ffd24a'
          ctx.lineWidth = 5
          ctx.stroke()
        }
      }
      break
    }
    case 'ctable': {
      // bàn dài căn tin + ghế băng hai bên + khay cơm
      block(ctx, x + 6, y - 34, w - 12, 20, 16, '#4d8cc4', { r: 4, lw: 2.5 })
      const t = table(ctx, x, y, w, h - 10, L, '#e9dfd0', 6)
      const n = Math.max(2, Math.floor(w / 95))
      for (let k = 0; k < n; k++) {
        const cx = x + (w / n) * (k + 0.5)
        for (const [yy, show] of [
          [t + 26, R() < 0.8],
          [t + h - 40, R() < 0.8],
        ] as const) {
          if (!show) continue
          rr(ctx, cx - 30, yy - 16, 60, 34, 5)
          fs(ctx, '#dfe5e7', 2)
          rr(ctx, cx - 26, yy - 12, 26, 26, 3)
          ctx.fillStyle = '#ffffff'
          ctx.fill()
          rr(ctx, cx + 2, yy - 12, 24, 12, 3)
          ctx.fillStyle = '#7cc04a'
          ctx.fill()
          rr(ctx, cx + 2, yy + 2, 24, 12, 3)
          ctx.fillStyle = '#d9853f'
          ctx.fill()
        }
        circle(ctx, cx + 38, t + h / 2 - 4, 6)
        fs(ctx, '#9ad3e6', 1.6)
      }
      block(ctx, x + 6, y + h + 12, w - 12, 20, 16, '#4d8cc4', { r: 4, lw: 2.5 })
      break
    }
    case 'ballcart': {
      softShadow(ctx, () => rr(ctx, x + 4, y + 6, w, h, 10), 10, 0.3)
      rr(ctx, x, y - L, w, h + L - 6, 8)
      fs(ctx, '#3d3542', 2.5)
      ctx.save()
      rr(ctx, x, y - L, w, h + L - 6, 8)
      ctx.clip()
      for (let k = 0; k < 4; k++) {
        const bx = x + 18 + (k % 2) * (w - 36) + (k > 1 ? 10 : 0)
        const by = y - L + 18 + Math.floor(k / 2) * 18
        circle(ctx, bx, by, 16)
        fs(ctx, ['#ffffff', '#ff8a3d', '#f2b632', '#ffffff'][k], 2)
        if (k === 0 || k === 3) {
          circle(ctx, bx, by, 5)
          ctx.fillStyle = INK
          ctx.fill()
        } else line(ctx, [bx - 16, by, bx + 16, by], rgba(INK, 0.6), 1.5)
      }
      ctx.restore()
      ctx.strokeStyle = '#c7ced2'
      ctx.lineWidth = 2
      for (let xx = x + 10; xx < x + w; xx += 12) line(ctx, [xx, y - L + 30, xx, y + h - 8], 'rgba(200,210,215,0.7)', 1.6)
      rr(ctx, x, y + h - L * 0.8, w, L * 0.8 - 6, 6)
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.5
      ctx.stroke()
      for (const wx of [x + 8, x + w - 16]) {
        circle(ctx, wx + 4, y + h - 2, 6)
        fs(ctx, '#2a2530', 2)
      }
      break
    }
    case 'clinicbed': {
      softShadow(ctx, () => rr(ctx, x + 2, y + 6, w + 4, h, 8), 12, 0.3)
      // khung kim loại
      for (const [lx, ly] of [
        [x + 6, y + h - 20],
        [x + w - 14, y + h - 20],
      ]) {
        rr(ctx, lx, ly, 8, 22, 3)
        fs(ctx, METAL, 2)
        circle(ctx, lx + 4, ly + 22, 5)
        fs(ctx, '#3d3542', 1.8)
      }
      rr(ctx, x - 4, y - L - 34, w + 8, 44, 8)
      fs(ctx, '#d6dde0', 3)
      line(ctx, [x + 8, y - L - 18, x + w - 8, y - L - 18], '#aab4b9', 3)
      line(ctx, [x + 8, y - L - 6, x + w - 8, y - L - 6], '#aab4b9', 3)
      block(ctx, x, y + 6, w, h - 6, L - 8, '#c7ced2', { r: 6, noShadow: true })
      block(ctx, x + 6, y + 2, w - 12, h - 14, L + 4, '#ffffff', { r: 10, noShadow: true })
      const mt = y + 2 - L - 4
      pillow(ctx, x + 18, mt + 8, w - 36, 38)
      // chăn xanh gấp nếp ở cuối
      rr(ctx, x + 4, mt + h * 0.5, w - 8, h * 0.5 - 18, 10)
      fs(ctx, '#7fb6dd', 2.5)
      ctx.save()
      rr(ctx, x + 4, mt + h * 0.5, w - 8, h * 0.5 - 18, 10)
      ctx.clip()
      for (let k = 0; k < 6; k++) line(ctx, [x, mt + h * 0.5 + 10 + k * 14, x + w, mt + h * 0.5 + 10 + k * 14], 'rgba(255,255,255,0.3)', 2)
      ctx.restore()
      rr(ctx, x + 4, mt + h * 0.5, w - 8, 16, 8)
      fs(ctx, '#a9d0ea', 2)
      // dấu chữ thập trên gối
      ctx.fillStyle = '#e0644c'
      ctx.fillRect(x + w / 2 - 3, mt + 18, 6, 18)
      ctx.fillRect(x + w / 2 - 9, mt + 24, 18, 6)
      break
    }
    case 'screen': {
      // bình phong y tế 3 tấm
      const n = 3
      const uw = w / n
      softShadow(ctx, () => rr(ctx, x, y + h - 6, w + 6, 14, 6), 7, 0.35)
      for (let k = 0; k < n; k++) {
        const ux = x + k * uw
        const off = k === 1 ? -4 : 0
        rr(ctx, ux + 2, y + h - L + off, uw - 4, L - 6, 3)
        fs(ctx, '#cfe6f0', 2.5)
        ctx.save()
        rr(ctx, ux + 2, y + h - L + off, uw - 4, L - 6, 3)
        ctx.clip()
        for (let s = 0; s < 4; s++) line(ctx, [ux + 8 + s * 12, y + h - L + off, ux + 8 + s * 12, y + h], 'rgba(120,170,200,0.35)', 2)
        ctx.restore()
        rr(ctx, ux, y + h - L - 4 + off, uw, 7, 3)
        fs(ctx, METAL, 2)
        for (const lx of [ux + 3, ux + uw - 7]) {
          rr(ctx, lx, y + h - 8 + off, 4, 10, 2)
          fs(ctx, METAL, 1.5)
        }
      }
      break
    }
    case 'medcab': {
      const fy = tall(ctx, x, y, w, h, L, '#f6f3ee', 14, 5)
      const gh = L * 0.6
      doors(ctx, x + 6, fy + 6, w - 12, gh, 2, '#f6f3ee', true)
      // lọ thuốc sau kính
      for (let s = 0; s < 2; s++) {
        for (let k = 0; k < 5; k++) {
          const bx = x + 14 + k * ((w - 28) / 5)
          const by = fy + 12 + s * (gh / 2)
          rr(ctx, bx, by + 6, 12, gh / 2 - 12, 3)
          fs(ctx, ['#ffffff', '#e8a24a', '#9ad3e6', '#f08fb0', '#7cc04a'][(k + s) % 5], 1.5)
        }
        line(ctx, [x + 8, fy + 6 + (s + 1) * (gh / 2) - 2, x + w - 8, fy + 6 + (s + 1) * (gh / 2) - 2], '#c7ced2', 2)
      }
      drawers(ctx, x + 6, fy + gh + 10, w - 12, L - gh - 18, 1, '#e6e1d8')
      // hộp chữ thập đỏ trên nóc
      rr(ctx, x + w / 2 - 20, fy - 30, 40, 26, 4)
      fs(ctx, '#ffffff', 2.5)
      ctx.fillStyle = '#e0644c'
      ctx.fillRect(x + w / 2 - 4, fy - 27, 8, 20)
      ctx.fillRect(x + w / 2 - 10, fy - 21, 20, 8)
      break
    }
    case 'meettable': {
      const cc = '#7a4a2e'
      const seat = '#c9665a'
      const n = 3
      const step = (w - 40) / n
      for (let k = 0; k < n; k++) chair(ctx, x + 20 + step * (k + 0.5), y - 18, 's', cc, seat)
      chair(ctx, x - 26, y + h / 2, 'e', cc, seat)
      chair(ctx, x + w + 26, y + h / 2, 'w', cc, seat)
      const t = table(ctx, x, y, w, h, L, '#8a5a3a', 10)
      // chồng bài kiểm tra (trường) / sổ thu thuế chợ + biên lai (chợ)
      for (let k = 0; k < n; k++) {
        const cx = x + 20 + step * (k + 0.5)
        if (mapId === 'cho') {
          openBook(ctx, cx - 4, t + 32, -0.08 + k * 0.08, ['#2f6f6a', '#8a2a22', '#2f6fb5'][k])
          for (let s = 0; s < 2; s++) paper(ctx, cx + 30 + s * 3, t + 28 - s * 3, 18, 26, 0.2 - s * 0.1, ['#ffe08a', '#cfe8ff'][s], false)
          mug(ctx, cx + 10, t + h - 30, ['#f6efe2', '#2fa79a', '#f2b632'][k])
          continue
        }
        for (let s = 0; s < 3; s++) paper(ctx, cx - 14 + s, t + 30 - s * 2, 34, 42, -0.1 + s * 0.06, '#fffdf6', s === 2)
        ctx.font = `800 13px ${FONT}`
        ctx.fillStyle = '#e0302a'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(['10', '9', '8'][k], cx - 6, t + 24)
        line(ctx, [cx + 14, t + 40, cx + 30, t + 22], '#e0302a', 3)
        mug(ctx, cx + 10, t + h - 30, ['#f6efe2', '#2fa79a', '#f2b632'][k])
      }
      // bình trà giữa bàn
      const px = x + w / 2
      const py = t + h / 2 + 10
      rr(ctx, px - 40, py - 20, 80, 40, 8)
      fs(ctx, '#d9a96a', 2)
      ell(ctx, px - 8, py, 14, 12)
      fs(ctx, '#f6efe2', 2.2)
      line(ctx, [px + 4, py - 2, px + 16, py - 8], INK, 4)
      for (const d of [16, 28]) {
        circle(ctx, px + d, py + 8, 5)
        fs(ctx, '#ffffff', 1.5)
      }
      for (let k = 0; k < n; k++) chair(ctx, x + 20 + step * (k + 0.5), y + h + 28, 'n', cc, seat)
      break
    }
    case 'filecab': {
      const c = '#8e989e'
      const fy = tall(ctx, x, y, w, h, L, c, 12, 4)
      drawers(ctx, x + 6, fy + 6, w - 12, L - 12, 4, '#a9b4ba')
      rr(ctx, x + 8, fy - 26, 36, 14, 3)
      fs(ctx, '#f2b632', 2)
      break
    }
    case 'water': {
      // cây nước nóng lạnh
      const fy = tall(ctx, x, y, w, h, L, '#f3f6f7', 12, 6)
      rr(ctx, x + 8, fy + 14, w - 16, 18, 3)
      fs(ctx, '#3d3542', 1.8)
      for (const [dx, c] of [
        [12, '#4d8cc4'],
        [w - 18, '#e0644c'],
      ] as const) {
        rr(ctx, x + dx, fy + 20, 6, 9, 2)
        fs(ctx, c, 1.4)
      }
      rr(ctx, x + 10, fy + 36, w - 20, 6, 2)
      fs(ctx, '#aab4b9', 1.5)
      // bình nước xanh
      ctx.beginPath()
      ctx.moveTo(x + 8, fy - 6)
      ctx.quadraticCurveTo(x + 4, fy - 46, x + w / 2 - 6, fy - 52)
      ctx.lineTo(x + w / 2 + 6, fy - 52)
      ctx.quadraticCurveTo(x + w - 4, fy - 46, x + w - 8, fy - 6)
      ctx.closePath()
      ctx.fillStyle = 'rgba(120,190,230,0.85)'
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.5
      ctx.stroke()
      shine(ctx, x + 12, fy - 42, 5, 30, 0.7)
      line(ctx, [x + 8, fy - 24, x + w - 8, fy - 24], 'rgba(60,120,170,0.6)', 2)
      break
    }
    case 'printer': {
      // bàn làm việc giáo viên: máy tính + máy in
      chair(ctx, x + w * 0.4, y + h + 18, 'n', '#3d3542', '#3d3542')
      const t = table(ctx, x, y, w, h, L, '#c9935e', 6)
      // máy tính
      rr(ctx, x + w * 0.4 - 8, t + 30, 16, 14, 2)
      fs(ctx, '#3d3542', 2)
      rr(ctx, x + w * 0.4 - 50, t - 22, 100, 58, 5)
      fs(ctx, '#3d3542', 3)
      rr(ctx, x + w * 0.4 - 44, t - 16, 88, 44, 2)
      const g = ctx.createLinearGradient(0, t - 16, 0, t + 28)
      g.addColorStop(0, '#9fdcf2')
      g.addColorStop(1, '#5fa8d6')
      ctx.fillStyle = g
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      for (let k = 0; k < 4; k++) ctx.fillRect(x + w * 0.4 - 36, t - 8 + k * 8, 40 + (k % 2) * 20, 3)
      rr(ctx, x + w * 0.4 - 40, t + h - 38, 80, 18, 3)
      fs(ctx, '#e6e9eb', 2)
      ell(ctx, x + w * 0.4 + 56, t + h - 30, 7, 9)
      fs(ctx, '#e6e9eb', 2)
      // máy in
      const px = x + w - 80
      block(ctx, px, t + h - 16, 68, 56, 26, '#e6e9eb', { r: 6, noShadow: true })
      rr(ctx, px + 10, t + h - 16 - 26 - 8, 48, 22, 2)
      fs(ctx, '#fffdf6', 1.8)
      line(ctx, [px + 16, t + h - 44, px + 50, t + h - 44], 'rgba(90,120,170,0.5)', 1.5)
      rr(ctx, px + 6, t + h - 16 - 2 + 8, 56, 8, 2)
      fs(ctx, '#3d3542', 1.5)
      circle(ctx, px + 58, t + h - 16 - 26 + 8, 3)
      ctx.fillStyle = '#7cff9a'
      ctx.fill()
      // giấy + cốc
      paper(ctx, x + 40, t + h - 28, 34, 26, -0.2)
      mug(ctx, x + 24, t + 24, '#e0644c')
      break
    }
    case 'stalls': {
      // ba buồng vệ sinh: vách ngăn + cửa
      const n = 3
      const uw = w / n
      const doorTop = y + h - L
      // sàn trong buồng + bồn cầu
      rr(ctx, x, y - 30, w, h - L + 34, 2)
      ctx.fillStyle = 'rgba(60,90,100,0.12)'
      ctx.fill()
      for (let k = 0; k < n; k++) {
        const cx = x + uw * (k + 0.5)
        rr(ctx, cx - 18, y - 22, 36, 18, 5)
        fs(ctx, WHITE, 2.2)
        ell(ctx, cx, y + 10, 18, 16)
        fs(ctx, WHITE, 2.2)
        ell(ctx, cx, y + 12, 10, 9)
        ctx.fillStyle = '#a7d9e6'
        ctx.fill()
      }
      // vách ngăn (mặt trên mỏng)
      for (let k = 0; k <= n; k++) {
        const px = x + k * uw - (k === n ? 8 : k === 0 ? 0 : 4)
        rr(ctx, px, y - 44, 8, h - L + 44, 2)
        fs(ctx, '#7fb6c8', 2.2)
      }
      softShadow(ctx, () => rr(ctx, x - 2, y + h - 12, w + 8, 18, 6), 7, 0.4)
      for (let k = 0; k < n; k++) {
        const ux = x + k * uw
        const c = '#5aa0b4'
        rr(ctx, ux + 1, doorTop, uw - 2, L - 6, 3)
        fs(ctx, c, 2.5)
        bevel(ctx, ux + 1, doorTop, uw - 2, L - 6, 3, c, 0.8)
        rr(ctx, ux + 1, doorTop, uw - 2, L - 6, 3)
        ctx.strokeStyle = INK
        ctx.lineWidth = 2.5
        ctx.stroke()
        rr(ctx, ux + uw - 20, doorTop + L / 2 - 8, 10, 8, 2)
        fs(ctx, k === 1 ? '#e0644c' : '#7cc04a', 1.6)
        // biển nam
        if (k === 0) {
          circle(ctx, ux + uw / 2, doorTop + 16, 9)
          fs(ctx, '#ffffff', 1.6)
        }
        // chân cửa hở
        ctx.fillStyle = 'rgba(30,40,45,0.35)'
        ctx.fillRect(ux + 4, y + h - 8, uw - 8, 4)
      }
      rr(ctx, x - 2, doorTop - 8, w + 4, 10, 3)
      fs(ctx, '#7fb6c8', 2.5)
      break
    }
    case 'urinals': {
      const n = Math.floor(w / 55)
      const uw = w / n
      for (let k = 0; k < n; k++) {
        const cx = x + uw * (k + 0.5)
        softShadow(ctx, () => ell(ctx, cx + 2, y + h - 6, 18, 8), 6, 0.35)
        rr(ctx, cx - 17, y + h - L, 34, L - 4, 14)
        fs(ctx, WHITE, 2.5)
        rr(ctx, cx - 11, y + h - L + 14, 22, L - 22, 10)
        fs(ctx, '#e3eef1', 2)
        shine(ctx, cx - 13, y + h - L + 6, 4, L - 20, 0.8)
        circle(ctx, cx, y + h - L - 6, 4)
        fs(ctx, METAL, 1.6)
        if (k < n - 1) {
          rr(ctx, x + uw * (k + 1) - 3, y + h - L - 10, 6, L + 6, 2)
          fs(ctx, '#7fb6c8', 2)
        }
      }
      break
    }
    case 'sinkrow': {
      const c = '#dfe5e7'
      block(ctx, x, y, w, h, L, c, { r: 6 })
      const n = 3
      for (let k = 0; k < n; k++) {
        const cy = ty + (h / n) * (k + 0.5)
        ell(ctx, x + w / 2 - 6, cy, 18, 26)
        fs(ctx, WHITE, 2.2)
        ell(ctx, x + w / 2 - 6, cy + 2, 12, 19)
        fs(ctx, '#d6eef4', 1.6)
        rr(ctx, x + w - 18, cy - 5, 12, 10, 3)
        fs(ctx, METAL, 1.8)
        line(ctx, [x + w - 18, cy, x + w - 28, cy], INK, 4)
        line(ctx, [x + w - 18, cy, x + w - 28, cy], '#d6dde0', 2)
        if (k < n - 1) {
          rr(ctx, x + w - 20, cy + h / n / 2 - 8, 12, 16, 4)
          fs(ctx, '#f08fb0', 1.6)
        }
      }
      break
    }
    case 'drumkit': {
      stool(ctx, x + w / 2, y - 6, '#3d3542')
      const cym = (cx: number, cy: number, r: number) => {
        line(ctx, [cx, cy, cx, cy + 40], INK, 4)
        line(ctx, [cx, cy, cx, cy + 40], '#c7ced2', 2)
        ell(ctx, cx, cy, r, r * 0.45)
        fs(ctx, '#f2c14e', 2.2)
        ell(ctx, cx, cy, r * 0.5, r * 0.22)
        ctx.strokeStyle = 'rgba(160,110,20,0.6)'
        ctx.lineWidth = 1.5
        ctx.stroke()
        circle(ctx, cx, cy, 3)
        fs(ctx, '#c7ced2', 1.2)
      }
      softShadow(ctx, () => rr(ctx, x, y + 10, w, h - 10, 30), 12, 0.32)
      cym(x + 10, y - 20, 30)
      cym(x + w - 10, y - 26, 34)
      const tom = (cx: number, cy: number, r: number, c: string) => {
        rr(ctx, cx - r, cy, r * 2, r * 0.9, 6)
        fs(ctx, c, 2.5)
        ell(ctx, cx, cy, r, r * 0.55)
        fs(ctx, '#f6efe2', 2.5)
      }
      tom(x + 50, y + 10, 20, '#c0302a')
      tom(x + w - 50, y + 10, 20, '#c0302a')
      // trống bass nằm, mặt quay ra trước
      const bx = x + w / 2
      const by = y + h - 40
      rr(ctx, bx - 40, by - 30, 80, 34, 8)
      fs(ctx, '#a8282a', 2.5)
      circle(ctx, bx, by + 6, 34)
      fs(ctx, '#f6efe2', 3)
      circle(ctx, bx, by + 6, 26)
      fs(ctx, '#e0644c', 2)
      ctx.font = `800 12px ${FONT}`
      ctx.fillStyle = '#fff'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('FOXX', bx, by + 7)
      tom(x + 22, y + h - 40, 18, '#c0302a')
      break
    }
    case 'xylo': {
      // đàn mộc cầm trên giá
      softShadow(ctx, () => rr(ctx, x + 4, y + 6, w, h, 10), 10, 0.3)
      for (const lx of [x + 10, x + w - 20]) {
        rr(ctx, lx, y - L + h - 8, 10, L + 8, 3)
        fs(ctx, '#6b4a2b', 2)
      }
      ctx.beginPath()
      ctx.moveTo(x, y - L + 6)
      ctx.lineTo(x + w, y - L + 14)
      ctx.lineTo(x + w, y - L + h - 14)
      ctx.lineTo(x, y - L + h - 6)
      ctx.closePath()
      fs(ctx, '#8a5a3a', 3)
      const cols = ['#e0644c', '#ff8a3d', '#f2b632', '#7cc04a', '#2fa79a', '#4d8cc4', '#9b6bd6', '#f08fb0']
      const n = 8
      for (let k = 0; k < n; k++) {
        const bx = x + 10 + k * ((w - 20) / n)
        const inset = k * 1.6
        rr(ctx, bx, y - L + 10 + inset, (w - 20) / n - 4, h - 20 - inset * 2, 3)
        fs(ctx, cols[k], 2)
        circle(ctx, bx + ((w - 20) / n - 4) / 2, y - L + 16 + inset, 2)
        ctx.fillStyle = '#d6dde0'
        ctx.fill()
      }
      // dùi
      for (const d of [0, 14]) {
        line(ctx, [x + w - 40 + d, y - L + h + 4, x + w - 6 + d, y - L + h - 20], INK, 4)
        line(ctx, [x + w - 40 + d, y - L + h + 4, x + w - 6 + d, y - L + h - 20], '#e8c48a', 2)
        circle(ctx, x + w - 6 + d, y - L + h - 20, 5)
        fs(ctx, '#e0644c', 1.6)
      }
      break
    }
    case 'speaker': {
      const fy = tall(ctx, x, y, w, h, L, '#2f2a33', 12, 6)
      circle(ctx, x + w / 2, fy + 20, 11)
      fs(ctx, '#4a4452', 2.5)
      circle(ctx, x + w / 2, fy + 20, 5)
      fs(ctx, '#2a2530', 1.5)
      circle(ctx, x + w / 2, fy + L - 28, w / 2 - 8)
      fs(ctx, '#4a4452', 2.5)
      circle(ctx, x + w / 2, fy + L - 28, w / 2 - 16)
      fs(ctx, '#3a3440', 2)
      circle(ctx, x + w / 2, fy + L - 28, 6)
      fs(ctx, '#2a2530', 1.5)
      circle(ctx, x + w - 10, fy + 8, 2.5)
      ctx.fillStyle = '#7cff9a'
      ctx.fill()
      // dây loa
      ctx.beginPath()
      ctx.moveTo(x + 6, y + h - 4)
      ctx.bezierCurveTo(x - 30, y + h + 10, x - 50, y + h - 10, x - 80, y + h + 6)
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.stroke()
      break
    }
    case 'parkbench': {
      // ghế đá công viên đặt dọc (lưng ghế phía ngoài)
      const c = '#c98b4a'
      const outerLeft = x < 1700
      softShadow(ctx, () => rr(ctx, x + 2, y + 6, w + 4, h, 8), 12, 0.32)
      for (const ly of [y + 12, y + h - 26]) {
        rr(ctx, x + 4, ly - 20, w - 8, 30, 4)
        fs(ctx, '#3d3542', 2.5)
      }
      // mặt ghế bằng nan gỗ
      const t = y - 22
      rr(ctx, x + (outerLeft ? 16 : 0), t, w - 16, h, 5)
      fs(ctx, c, 3)
      for (let k = 1; k < 4; k++) {
        const sx = x + (outerLeft ? 16 : 0) + k * ((w - 16) / 4)
        line(ctx, [sx, t + 4, sx, t + h - 4], rgba(dk(c, 0.45), 0.7), 2)
      }
      bevel(ctx, x + (outerLeft ? 16 : 0), t, w - 16, h, 5, c, 0.8)
      // lưng ghế
      const bx = outerLeft ? x - 4 : x + w - 16
      rr(ctx, bx, t - 26, 20, h + 10, 6)
      fs(ctx, dk(c, 0.1), 3)
      line(ctx, [bx + 10, t - 20, bx + 10, t + h - 22], rgba(lt(c, 0.4), 0.8), 2)
      rr(ctx, bx, t + h - 26, 20, 36, 6)
      fs(ctx, dk(c, 0.3), 2.5)
      break
    }
    case 'drum': {
      // trống trường trên giá gỗ có mái che nhỏ
      const cx = x + w / 2
      softShadow(ctx, () => rr(ctx, x - 6, y + 4, w + 16, h, 14), 14, 0.36)
      const wood = '#7a4a2e'
      // hai cột
      for (const px of [x - 4, x + w - 10]) {
        rr(ctx, px, ty - 40, 14, L + 40 + h - 6, 4)
        fs(ctx, wood, 3)
        rr(ctx, px - 6, y + h - 10, 26, 12, 3)
        fs(ctx, dk(wood, 0.2), 2.5)
      }
      // xà ngang
      rr(ctx, x - 14, ty - 48, w + 28, 14, 5)
      fs(ctx, dk(wood, 0.1), 3)
      const cy = ty + h / 2 - 6
      const rx = w / 2 - 6
      const ry = h / 2 + 6
      // thân trống
      rr(ctx, cx - rx, cy - ry, rx * 2, ry * 2, 22)
      fs(ctx, '#b03a2a', 3.5)
      ctx.save()
      rr(ctx, cx - rx, cy - ry, rx * 2, ry * 2, 22)
      ctx.clip()
      ctx.fillStyle = 'rgba(255,200,170,0.18)'
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 0.7)
      ctx.fillStyle = 'rgba(60,10,10,0.25)'
      ctx.fillRect(cx - rx, cy + ry * 0.45, rx * 2, ry)
      ctx.restore()
      // đai đinh đồng
      for (const k of [-0.62, 0.62]) {
        line(ctx, [cx + k * rx, cy - ry + 3, cx + k * rx, cy + ry - 3], '#f2c14e', 4)
        for (let s = 0; s < 6; s++) {
          circle(ctx, cx + k * rx, cy - ry + 10 + s * ((ry * 2 - 20) / 5), 2.6)
          fs(ctx, '#ffe08a', 1.2)
        }
      }
      // mặt trống bên trái
      ell(ctx, cx - rx, cy, 13, ry - 4)
      fs(ctx, '#f4d7a8', 3)
      ell(ctx, cx - rx, cy, 6, ry - 14)
      ctx.strokeStyle = 'rgba(180,120,60,0.5)'
      ctx.lineWidth = 2
      ctx.stroke()
      shine(ctx, cx - 30, cy - ry + 6, 60, 6, 0.4)
      // dùi trống treo
      line(ctx, [cx + rx + 4, ty - 34, cx + rx + 10, cy + 10], INK, 7)
      line(ctx, [cx + rx + 4, ty - 34, cx + rx + 10, cy + 10], '#d9a96a', 4)
      circle(ctx, cx + rx + 11, cy + 14, 8)
      fs(ctx, '#e0644c', 2.5)
      break
    }
    case 'piano': {
      // đàn piano đứng sát tường + ghế
      const c = '#2f2a33'
      const bodyH = h - 44
      const fy = tall(ctx, x, y, w, bodyH, L, c, 14, 6)
      shine(ctx, x + 14, fy + 8, w - 28, 4, 0.18)
      // giá nhạc + bản nhạc
      rr(ctx, x + w / 2 - 50, fy + 14, 100, 34, 3)
      fs(ctx, '#3f3846', 2)
      paper(ctx, x + w / 2 - 22, fy + 31, 40, 30, -0.04, '#fffdf6', false)
      paper(ctx, x + w / 2 + 22, fy + 31, 40, 30, 0.04, '#fffdf6', false)
      ctx.strokeStyle = 'rgba(40,30,30,0.6)'
      ctx.lineWidth = 1
      for (let k = 0; k < 4; k++) {
        line(ctx, [x + w / 2 - 38, fy + 22 + k * 5, x + w / 2 + 38, fy + 22 + k * 5], 'rgba(40,30,30,0.5)', 1)
      }
      // bàn phím chìa ra
      block(ctx, x + 6, y + bodyH, w - 12, 40, 34, '#3a3340', { r: 4, noShadow: true })
      const kt = y + bodyH - 34
      rr(ctx, x + 14, kt + 6, w - 28, 26, 2)
      fs(ctx, '#ffffff', 2)
      const kw = (w - 28) / 21
      for (let k = 1; k < 21; k++) line(ctx, [x + 14 + k * kw, kt + 7, x + 14 + k * kw, kt + 31], 'rgba(60,50,60,0.35)', 1)
      ctx.fillStyle = INK
      for (let k = 0; k < 20; k++) {
        if (k % 7 === 2 || k % 7 === 6) continue
        ctx.fillRect(x + 14 + (k + 1) * kw - 3, kt + 6, 6, 15)
      }
      // ghế đàn
      block(ctx, x + w / 2 - 44, y + h + 16, 88, 30, 22, '#3a3340', { r: 4 })
      rr(ctx, x + w / 2 - 38, y + h + 16 - 22 + 4, 76, 20, 4)
      fs(ctx, '#7a2a3a', 2)
      break
    }
    case 'flowerbed': {
      const brick = '#b4503a'
      block(ctx, x, y, w, h, L + 10, brick, { r: 6 })
      const fy = y + h - L - 10
      ctx.save()
      rr(ctx, x, fy - 6, w, L + 16, 6)
      ctx.clip()
      for (let r = 0; r < 3; r++) {
        line(ctx, [x, fy + r * 8 + 2, x + w, fy + r * 8 + 2], 'rgba(255,220,200,0.35)', 1.5)
        for (let xx = x + (r % 2) * 12; xx < x + w; xx += 24) line(ctx, [xx, fy + r * 8 + 2, xx, fy + r * 8 + 10], 'rgba(80,20,10,0.35)', 1.5)
      }
      ctx.restore()
      const t = y - L - 10
      rr(ctx, x + 8, t + 8, w - 16, h - 16, 5)
      fs(ctx, '#6b4a2b', 2)
      for (let k = 0; k < 18; k++) {
        const fx = x + 20 + R() * (w - 40)
        const fy2 = t + 16 + R() * (h - 32)
        ell(ctx, fx + 3, fy2 + 7, 5, 9, 0.4)
        fs(ctx, '#4f9a3a', 1.2)
      }
      for (let k = 0; k < 16; k++) {
        const fx = x + 20 + R() * (w - 40)
        const fy2 = t + 14 + R() * (h - 30)
        const c = ['#f08fb0', '#ffd24a', '#ffffff', '#e0644c', '#b07ad0'][k % 5]
        for (let pp = 0; pp < 5; pp++) {
          const a = (pp / 5) * Math.PI * 2
          circle(ctx, fx + Math.cos(a) * 5, fy2 + Math.sin(a) * 5, 4.2)
          fs(ctx, c, 1.2)
        }
        circle(ctx, fx, fy2, 3)
        fs(ctx, '#f2b632', 1)
      }
      break
    }
    case 'breaker':
      break
  }
}

export const WOODS = { WOOD, WOOD_D, WOOD_L, CREAM, LEAF, BLUE }
