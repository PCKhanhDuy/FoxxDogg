import { BREAKER, HOLES, MAP, NESTS, ROOMS, TASKS, WALLS, type Floor, type Rect, type Room } from '../map'
import { FONT, INK, circle, dk, ell, fs, line, lt, mix, rgba, rr, type C } from './paint'

/* Nền thế giới: sàn, tường có mặt đứng (nhìn 3/4), khung cửa, cửa sổ, đồ trang trí sát đất, nhãn phòng. */

/** mặt trên tường nhấc lên chừng này; mặt đứng bắt đầu từ mép dưới - CAP_UP và thò xuống FACE_DOWN */
export const CAP_UP = 16
export const FACE_DOWN = 26
const FACE_H = CAP_UP + FACE_DOWN
const CAP = '#4a3642'
const CAP_HI = '#644b58'

type Paper = 'plain' | 'stripe' | 'tile' | 'wains' | 'brick' | 'dots' | 'plank'
interface WallStyle {
  c: string
  p: Paper
  low?: string
}

const STYLE: Record<string, Record<string, WallStyle>> = {
  nha: {
    ngu: { c: '#e6cfae', p: 'stripe' },
    tam: { c: '#e4f1f3', p: 'tile' },
    sach: { c: '#4f7a66', p: 'wains', low: '#7d4f31' },
    be: { c: '#ffe3a3', p: 'dots' },
    hl: { c: '#e9d6b2', p: 'wains', low: '#a8714a' },
    bep: { c: '#f4efe6', p: 'tile' },
    an: { c: '#d99a6a', p: 'wains', low: '#8a5a3a' },
    khach: { c: '#e8dcc6', p: 'plain' },
    tho: { c: '#ecd08a', p: 'wains', low: '#7a2a22' },
    kho: { c: '#a96b4e', p: 'brick' },
    san: { c: '#d8c7a6', p: 'wains', low: '#9c8f7c' },
    gara: { c: '#b9b2a6', p: 'plain' },
    giat: { c: '#e0eef0', p: 'tile' },
  },
  truong: {
    lop1: { c: '#f3df98', p: 'wains', low: '#6e9b78' },
    lop2: { c: '#f3df98', p: 'wains', low: '#6e9b78' },
    thuvien: { c: '#dcc6a2', p: 'wains', low: '#7d4f31' },
    nhac: { c: '#cdb0dc', p: 'stripe' },
    hl: { c: '#f3df98', p: 'wains', low: '#c46e4a' },
    cantin: { c: '#f6efe0', p: 'tile' },
    kho: { c: '#a96b4e', p: 'brick' },
    san: { c: '#f1d98a', p: 'wains', low: '#c46e4a' },
    nhaxe: { c: '#c9c1b4', p: 'plain' },
    yte: { c: '#e6f3f5', p: 'tile' },
    gv: { c: '#cfe0d4', p: 'wains', low: '#8a5a3a' },
    wc: { c: '#e2edf0', p: 'tile' },
  },
  cho: {
    ben: { c: '#a39a8c', p: 'brick' },
    ca: { c: '#dcecef', p: 'tile' },
    thit: { c: '#f1ece2', p: 'tile' },
    vai: { c: '#e7c98f', p: 'wains', low: '#7d4f31' },
    wc: { c: '#d6ecef', p: 'tile' },
    loi: { c: '#f1d98a', p: 'wains', low: '#4f8a78' },
    rau: { c: '#d8c7a6', p: 'wains', low: '#8f8270' },
    long: { c: '#f1d98a', p: 'wains', low: '#4f8a78' },
    che: { c: '#cfe6d8', p: 'stripe' },
    taphoa: { c: '#d9b98a', p: 'plank' },
    kho: { c: '#a96b4e', p: 'brick' },
    cong: { c: '#f1d98a', p: 'wains', low: '#c46e4a' },
    bql: { c: '#e6efe0', p: 'wains', low: '#2f6f6a' },
    baixe: { c: '#c9c1b4', p: 'plain' },
  },
}
/** vách sạp gỗ đứng giữa phòng (chợ) */
const PARTITION: WallStyle = { c: '#a8744a', p: 'plank' }
const styleOf = (r: Room): WallStyle => STYLE[MAP.id]?.[r.id] ?? { c: '#e2d3bb', p: 'plain' }

/* ===================== SÀN ===================== */

function jitter(c: string, R: () => number, k = 0.06) {
  const v = (R() - 0.5) * 2 * k
  return v > 0 ? lt(c, v) : dk(c, -v)
}

function planks(ctx: C, r: Rect, base: string, R: () => number, ph = 30) {
  const seam = dk(base, 0.42)
  for (let yy = r.y - (r.y % ph), row = 0; yy < r.y + r.h; yy += ph, row++) {
    let xx = r.x - 40 - R() * 160
    while (xx < r.x + r.w) {
      const len = 150 + R() * 220
      const c = jitter(base, R, 0.08)
      ctx.fillStyle = c
      ctx.fillRect(xx, yy, len, ph)
      // vân gỗ
      ctx.strokeStyle = rgba(dk(c, 0.3), 0.28)
      ctx.lineWidth = 1.3
      for (let g = 0; g < 2; g++) {
        const gy = yy + ph * (0.3 + g * 0.35) + (R() - 0.5) * 4
        ctx.beginPath()
        ctx.moveTo(xx + 6, gy)
        ctx.bezierCurveTo(xx + len * 0.3, gy + (R() - 0.5) * 6, xx + len * 0.6, gy + (R() - 0.5) * 6, xx + len - 6, gy)
        ctx.stroke()
      }
      if (R() < 0.12) {
        ell(ctx, xx + 20 + R() * (len - 40), yy + ph / 2, 5, 2.5)
        ctx.fillStyle = rgba(dk(c, 0.4), 0.45)
        ctx.fill()
      }
      // mép sáng trên, khe dưới
      ctx.fillStyle = rgba(lt(c, 0.5), 0.45)
      ctx.fillRect(xx + 2, yy + 1, len - 4, 2)
      ctx.fillStyle = seam
      ctx.fillRect(xx, yy + ph - 2, len, 2)
      ctx.fillRect(xx + len - 1.5, yy, 2, ph)
      xx += len
    }
  }
}

function tiles(ctx: C, r: Rect, a: string, b: string | null, grout: string, size: number, R: () => number, checker = false) {
  ctx.fillStyle = grout
  ctx.fillRect(r.x, r.y, r.w, r.h)
  const g = 2.5
  for (let yy = r.y, j = 0; yy < r.y + r.h; yy += size, j++) {
    for (let xx = r.x, i = 0; xx < r.x + r.w; xx += size, i++) {
      const base = checker && b ? ((i + j) % 2 ? a : b) : a
      const c = jitter(base, R, checker ? 0.025 : 0.035)
      ctx.fillStyle = c
      ctx.fillRect(xx + g / 2, yy + g / 2, size - g, size - g)
      ctx.fillStyle = rgba(lt(c, 0.6), 0.55)
      ctx.fillRect(xx + g / 2, yy + g / 2, size - g, 2)
      ctx.fillRect(xx + g / 2, yy + g / 2, 2, size - g)
      ctx.fillStyle = rgba(dk(c, 0.25), 0.35)
      ctx.fillRect(xx + g / 2, yy + size - g / 2 - 2, size - g, 2)
      if (!checker && R() < 0.25) {
        ctx.fillStyle = 'rgba(255,255,255,0.18)'
        ctx.fillRect(xx + 6, yy + 6, size * 0.3, 3)
      }
    }
  }
}

function speckle(ctx: C, r: Rect, R: () => number, n: number, dark: string, light: string) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = R() < 0.55 ? dark : light
    circle(ctx, r.x + R() * r.w, r.y + R() * r.h, 0.8 + R() * 1.8)
    ctx.fill()
  }
}

function blotches(ctx: C, r: Rect, R: () => number, n: number, color: string, rad: number) {
  for (let i = 0; i < n; i++) {
    const cx = r.x + R() * r.w
    const cy = r.y + R() * r.h
    const rr2 = rad * (0.5 + R())
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr2)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(cx - rr2, cy - rr2, rr2 * 2, rr2 * 2)
  }
}

function paintFloor(ctx: C, r: Rect, kind: Floor, R: () => number) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(r.x, r.y, r.w, r.h)
  ctx.clip()
  switch (kind) {
    case 'wood':
      planks(ctx, r, '#d9a76a', R)
      break
    case 'woodDark':
      planks(ctx, r, '#a26c46', R)
      break
    case 'woodRed':
      planks(ctx, r, '#9a4a36', R)
      break
    case 'tile':
      tiles(ctx, r, '#f1e6d2', null, '#cdbb9c', 80, R)
      break
    case 'tileBlue':
      tiles(ctx, r, '#d2ebf0', null, '#9fc6d0', 56, R)
      break
    case 'checker':
      tiles(ctx, r, '#f3ead9', '#c9b08a', '#b09775', 64, R, true)
      break
    case 'carpet':
    case 'carpetBlue': {
      const base = kind === 'carpet' ? '#f5cfc6' : '#9db3c6'
      ctx.fillStyle = base
      ctx.fillRect(r.x, r.y, r.w, r.h)
      blotches(ctx, r, R, Math.ceil((r.w * r.h) / 30000), rgba(lt(base, 0.4), 0.35), 90)
      // sợi thảm
      ctx.fillStyle = rgba(dk(base, 0.2), 0.25)
      for (let i = 0; i < (r.w * r.h) / 160; i++) ctx.fillRect(r.x + R() * r.w, r.y + R() * r.h, 1.5, 1.5)
      // hoa văn kim cương mờ
      ctx.strokeStyle = rgba(lt(base, 0.5), 0.5)
      ctx.lineWidth = 2
      for (let yy = r.y + 30; yy < r.y + r.h; yy += 60)
        for (let xx = r.x + ((yy - r.y) % 120 ? 30 : 60); xx < r.x + r.w; xx += 60) {
          ctx.beginPath()
          ctx.moveTo(xx, yy - 7)
          ctx.lineTo(xx + 7, yy)
          ctx.lineTo(xx, yy + 7)
          ctx.lineTo(xx - 7, yy)
          ctx.closePath()
          ctx.stroke()
        }
      break
    }
    case 'concrete': {
      const base = '#bdb5a9'
      ctx.fillStyle = base
      ctx.fillRect(r.x, r.y, r.w, r.h)
      blotches(ctx, r, R, Math.ceil((r.w * r.h) / 22000), 'rgba(120,110,100,0.12)', 80)
      blotches(ctx, r, R, Math.ceil((r.w * r.h) / 30000), 'rgba(255,250,240,0.14)', 70)
      speckle(ctx, r, R, (r.w * r.h) / 500, 'rgba(70,60,55,0.14)', 'rgba(255,255,255,0.2)')
      // khe co giãn
      ctx.strokeStyle = 'rgba(80,70,65,0.3)'
      ctx.lineWidth = 2
      for (let yy = r.y + 200; yy < r.y + r.h; yy += 200) line(ctx, [r.x, yy, r.x + r.w, yy], 'rgba(80,70,65,0.28)', 2)
      for (let xx = r.x + 220; xx < r.x + r.w; xx += 220) line(ctx, [xx, r.y, xx, r.y + r.h], 'rgba(80,70,65,0.22)', 2)
      // vết nứt nhỏ
      for (let i = 0; i < 3; i++) {
        const cx = r.x + R() * r.w
        const cy = r.y + R() * r.h
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + 14, cy + 6)
        ctx.lineTo(cx + 22, cy + 3)
        ctx.lineTo(cx + 34, cy + 12)
        ctx.strokeStyle = 'rgba(70,60,55,0.3)'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
      break
    }
    case 'grass': {
      const g = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h)
      g.addColorStop(0, '#9fcd6a')
      g.addColorStop(1, '#8cc05e')
      ctx.fillStyle = g
      ctx.fillRect(r.x, r.y, r.w, r.h)
      blotches(ctx, r, R, Math.ceil((r.w * r.h) / 14000), 'rgba(110,165,70,0.35)', 70)
      blotches(ctx, r, R, Math.ceil((r.w * r.h) / 20000), 'rgba(200,232,140,0.3)', 60)
      // túm cỏ
      ctx.lineCap = 'round'
      for (let i = 0; i < (r.w * r.h) / 900; i++) {
        const gx = r.x + R() * r.w
        const gy = r.y + R() * r.h
        const dark = R() < 0.6
        ctx.strokeStyle = dark ? 'rgba(70,130,50,0.6)' : 'rgba(190,230,130,0.8)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(gx - 4, gy)
        ctx.lineTo(gx - 6, gy - 7)
        ctx.moveTo(gx, gy)
        ctx.lineTo(gx, gy - 9)
        ctx.moveTo(gx + 4, gy)
        ctx.lineTo(gx + 6, gy - 7)
        ctx.stroke()
      }
      // hoa dại
      for (let i = 0; i < (r.w * r.h) / 9000; i++) {
        const fx = r.x + R() * r.w
        const fy = r.y + R() * r.h
        const c = R() < 0.6 ? '#ffffff' : '#ffe06a'
        for (let k = 0; k < 4; k++) {
          circle(ctx, fx + Math.cos(k * 1.57) * 3, fy + Math.sin(k * 1.57) * 3, 2.4)
          ctx.fillStyle = c
          ctx.fill()
        }
        circle(ctx, fx, fy, 1.6)
        ctx.fillStyle = '#f2a03a'
        ctx.fill()
      }
      break
    }
    case 'terracotta': {
      // gạch tàu đỏ cam, mạch vữa xám, viên mòn viên nứt
      const size = 56
      ctx.fillStyle = '#9c8676'
      ctx.fillRect(r.x, r.y, r.w, r.h)
      for (let yy = r.y; yy < r.y + r.h; yy += size)
        for (let xx = r.x; xx < r.x + r.w; xx += size) {
          const worn = R()
          const c = jitter(worn < 0.12 ? '#d68a62' : worn < 0.2 ? '#b8603e' : '#c8734e', R, 0.05)
          ctx.fillStyle = c
          ctx.fillRect(xx + 2, yy + 2, size - 4, size - 4)
          ctx.fillStyle = rgba(lt(c, 0.5), 0.4)
          ctx.fillRect(xx + 2, yy + 2, size - 4, 2)
          ctx.fillStyle = rgba(dk(c, 0.3), 0.35)
          ctx.fillRect(xx + 2, yy + size - 5, size - 4, 3)
          if (R() < 0.3) {
            // vết mòn sáng giữa viên
            ell(ctx, xx + size * (0.3 + R() * 0.4), yy + size * (0.3 + R() * 0.4), 8 + R() * 8, 4 + R() * 4, R() * 3)
            ctx.fillStyle = rgba(lt(c, 0.35), 0.35)
            ctx.fill()
          }
          if (R() < 0.06) {
            // viên nứt
            const cx = xx + 10 + R() * (size - 20)
            line(ctx, [cx, yy + 3, cx + 6, yy + size * 0.4, cx - 2, yy + size * 0.7, cx + 4, yy + size - 3], rgba(dk(c, 0.5), 0.55), 1.4)
          }
        }
      speckle(ctx, r, R, (r.w * r.h) / 700, 'rgba(90,40,25,0.18)', 'rgba(255,230,200,0.2)')
      blotches(ctx, r, R, Math.ceil((r.w * r.h) / 30000), 'rgba(80,40,30,0.12)', 80)
      break
    }
    case 'dirt': {
      // đất nện: nền vàng nâu, mảng sẫm, sỏi, vết bánh xe
      const g = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h)
      g.addColorStop(0, '#c9ab80')
      g.addColorStop(1, '#bb9b70')
      ctx.fillStyle = g
      ctx.fillRect(r.x, r.y, r.w, r.h)
      blotches(ctx, r, R, Math.ceil((r.w * r.h) / 9000), 'rgba(140,105,65,0.28)', 70)
      blotches(ctx, r, R, Math.ceil((r.w * r.h) / 16000), 'rgba(235,215,170,0.3)', 60)
      speckle(ctx, r, R, (r.w * r.h) / 260, 'rgba(100,70,40,0.22)', 'rgba(255,240,210,0.3)')
      // sỏi
      for (let i = 0; i < (r.w * r.h) / 2600; i++) {
        const px = r.x + R() * r.w
        const py = r.y + R() * r.h
        const pr = 2 + R() * 3.5
        ell(ctx, px, py + 1.5, pr, pr * 0.55)
        ctx.fillStyle = 'rgba(70,45,25,0.25)'
        ctx.fill()
        ell(ctx, px, py, pr, pr * 0.6)
        ctx.fillStyle = R() < 0.5 ? '#ddd0bc' : '#a89a88'
        ctx.fill()
      }
      // túm cỏ dại ven mép
      for (let i = 0; i < (r.w + r.h) / 22; i++) {
        const side = R()
        const gx = side < 0.5 ? r.x + R() * r.w : side < 0.75 ? r.x + 10 + R() * 30 : r.x + r.w - 10 - R() * 30
        const gy = side < 0.5 ? r.y + r.h - 8 - R() * 30 : r.y + R() * r.h
        for (const [dx, dy] of [
          [-4, -7],
          [0, -10],
          [4, -7],
        ])
          line(ctx, [gx + dx * 0.4, gy, gx + dx, gy + dy], R() < 0.5 ? 'rgba(90,140,60,0.75)' : 'rgba(140,180,90,0.8)', 2)
      }
      break
    }
    case 'stone': {
      // sân bê tông lát tấm lớn
      const size = 96
      ctx.fillStyle = '#a99f92'
      ctx.fillRect(r.x, r.y, r.w, r.h)
      for (let yy = r.y, j = 0; yy < r.y + r.h; yy += size, j++)
        for (let xx = r.x, i = 0; xx < r.x + r.w; xx += size, i++) {
          const c = jitter('#d2c9bb', R, 0.04)
          ctx.fillStyle = c
          ctx.fillRect(xx + 2, yy + 2, size - 4, size - 4)
          ctx.fillStyle = rgba(lt(c, 0.5), 0.5)
          ctx.fillRect(xx + 2, yy + 2, size - 4, 2)
          ctx.fillStyle = rgba(dk(c, 0.2), 0.3)
          ctx.fillRect(xx + 2, yy + size - 5, size - 4, 3)
        }
      speckle(ctx, r, R, (r.w * r.h) / 450, 'rgba(90,80,70,0.16)', 'rgba(255,255,255,0.22)')
      blotches(ctx, r, R, Math.ceil((r.w * r.h) / 26000), 'rgba(110,100,85,0.12)', 90)
      break
    }
  }
  ctx.restore()
}

/* ===================== BÓNG + ÁNH SÁNG TRONG PHÒNG ===================== */

function roomShade(ctx: C, r: Room) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(r.x, r.y, r.w, r.h)
  ctx.clip()
  const outdoor = r.floor === 'grass' || r.floor === 'dirt' || (MAP.id === 'truong' && r.id === 'san') || (MAP.id === 'cho' && r.id === 'rau')
  const k = outdoor ? 0.6 : 1
  const edge = (x0: number, y0: number, x1: number, y1: number, a: number, rx: number, ry: number, rw: number, rh: number) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0, `rgba(40,20,30,${a * k})`)
    g.addColorStop(1, 'rgba(40,20,30,0)')
    ctx.fillStyle = g
    ctx.fillRect(rx, ry, rw, rh)
  }
  // mép trên (dưới chân mặt tường) đậm nhất
  edge(0, r.y + FACE_DOWN - 2, 0, r.y + FACE_DOWN + 46, 0.3, r.x, r.y, r.w, FACE_DOWN + 48)
  edge(r.x, 0, r.x + 34, 0, 0.22, r.x, r.y, 36, r.h)
  edge(r.x + r.w, 0, r.x + r.w - 26, 0, 0.16, r.x + r.w - 28, r.y, 28, r.h)
  edge(0, r.y + r.h, 0, r.y + r.h - 18, 0.14, r.x, r.y + r.h - 20, r.w, 20)
  // vệt tối góc phòng (vignette)
  const cx = r.x + r.w / 2
  const cy = r.y + r.h / 2
  const rad = Math.hypot(r.w, r.h) / 2
  const v = ctx.createRadialGradient(cx, cy, rad * 0.45, cx, cy, rad)
  v.addColorStop(0, 'rgba(40,20,30,0)')
  v.addColorStop(1, `rgba(40,20,30,${0.14 * k})`)
  ctx.fillStyle = v
  ctx.fillRect(r.x, r.y, r.w, r.h)
  ctx.restore()
}

function windowLight(ctx: C) {
  for (const [x, y, w, h] of MAP.windows) {
    ctx.save()
    if (w > h) {
      // cửa sổ tường trên: vệt nắng hắt xuống sàn
      const top = y + h + 14 + FACE_DOWN
      const g = ctx.createLinearGradient(0, top, 0, top + 260)
      g.addColorStop(0, 'rgba(255,240,190,0.32)')
      g.addColorStop(1, 'rgba(255,240,190,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(x + 4, top)
      ctx.lineTo(x + w - 4, top)
      ctx.lineTo(x + w + 70, top + 260)
      ctx.lineTo(x + 50, top + 260)
      ctx.closePath()
      ctx.fill()
      // chấn song in bóng
      ctx.strokeStyle = 'rgba(120,90,60,0.08)'
      ctx.lineWidth = 6
      for (const f of [0.5]) line(ctx, [x + w * f, top, x + w * f + 50, top + 200], 'rgba(120,90,60,0.08)', 6)
    } else {
      const left = x < 100
      const sx = left ? x + w + 10 : x - 10
      const dir = left ? 1 : -1
      const g = ctx.createLinearGradient(sx, 0, sx + dir * 260, 0)
      g.addColorStop(0, 'rgba(255,240,190,0.3)')
      g.addColorStop(1, 'rgba(255,240,190,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(sx, y + 4)
      ctx.lineTo(sx, y + h - 4)
      ctx.lineTo(sx + dir * 260, y + h + 90)
      ctx.lineTo(sx + dir * 260, y + 50)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }
}

/* ===================== ĐỒ TRANG TRÍ DƯỚI SÀN ===================== */

function rug(ctx: C, x: number, y: number, w: number, h: number, base: string, trim: string, pattern: 'border' | 'dash' | 'medallion' | 'stripe' = 'border', fringe = true) {
  ctx.save()
  ctx.shadowColor = 'rgba(40,20,30,0.25)'
  ctx.shadowBlur = 6
  ctx.shadowOffsetY = 3
  rr(ctx, x, y, w, h, 10)
  ctx.fillStyle = base
  ctx.fill()
  ctx.restore()
  rr(ctx, x, y, w, h, 10)
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.save()
  rr(ctx, x, y, w, h, 10)
  ctx.clip()
  ctx.fillStyle = rgba(dk(base, 0.2), 0.25)
  for (let i = 0; i < (w * h) / 120; i++) ctx.fillRect(x + ((i * 37) % w), y + ((i * 53) % h), 1.5, 1.5)
  ctx.restore()
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 6)
  ctx.strokeStyle = trim
  ctx.lineWidth = 4
  if (pattern === 'dash') ctx.setLineDash([14, 10])
  ctx.stroke()
  ctx.setLineDash([])
  if (pattern === 'border' || pattern === 'medallion') {
    rr(ctx, x + 22, y + 22, w - 44, h - 44, 4)
    ctx.strokeStyle = rgba(trim, 0.6)
    ctx.lineWidth = 2
    ctx.stroke()
  }
  if (pattern === 'medallion') {
    const cx = x + w / 2
    const cy = y + h / 2
    ell(ctx, cx, cy, w * 0.22, h * 0.24)
    fs(ctx, rgba(trim, 0.45), 0)
    ctx.beginPath()
    ctx.moveTo(cx, cy - h * 0.18)
    ctx.lineTo(cx + w * 0.12, cy)
    ctx.lineTo(cx, cy + h * 0.18)
    ctx.lineTo(cx - w * 0.12, cy)
    ctx.closePath()
    ctx.fillStyle = rgba(dk(base, 0.25), 0.6)
    ctx.fill()
    for (const [dx, dy] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      circle(ctx, cx + dx * (w / 2 - 40), cy + dy * (h / 2 - 40), 8)
      ctx.fillStyle = rgba(trim, 0.6)
      ctx.fill()
    }
  }
  if (pattern === 'stripe') {
    ctx.save()
    rr(ctx, x + 12, y + 12, w - 24, h - 24, 6)
    ctx.clip()
    for (let xx = x + 30; xx < x + w; xx += 34) {
      ctx.fillStyle = rgba(trim, 0.35)
      ctx.fillRect(xx, y, 12, h)
    }
    ctx.restore()
  }
  if (fringe) {
    ctx.strokeStyle = lt(trim, 0.3)
    ctx.lineWidth = 2
    const horiz = w >= h
    for (let k = 8; k < (horiz ? h : w) - 6; k += 7) {
      ctx.beginPath()
      if (horiz) {
        ctx.moveTo(x, y + k)
        ctx.lineTo(x - 8, y + k)
        ctx.moveTo(x + w, y + k)
        ctx.lineTo(x + w + 8, y + k)
      } else {
        ctx.moveTo(x + k, y)
        ctx.lineTo(x + k, y - 8)
        ctx.moveTo(x + k, y + h)
        ctx.lineTo(x + k, y + h + 8)
      }
      ctx.stroke()
    }
  }
}

function roundRug(ctx: C, cx: number, cy: number, r: number, rings: string[]) {
  ctx.save()
  ctx.shadowColor = 'rgba(40,20,30,0.25)'
  ctx.shadowBlur = 6
  ctx.shadowOffsetY = 3
  circle(ctx, cx, cy, r)
  ctx.fillStyle = rings[0]
  ctx.fill()
  ctx.restore()
  circle(ctx, cx, cy, r)
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.stroke()
  rings.slice(1).forEach((c, i) => {
    circle(ctx, cx, cy, r * (1 - (i + 1) / (rings.length + 0.3)))
    ctx.fillStyle = c
    ctx.fill()
  })
  circle(ctx, cx, cy, r - 8)
  ctx.setLineDash([6, 6])
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.setLineDash([])
}

function leaves(ctx: C, cx: number, cy: number, rad: number, n: number, R: () => number, cols = ['#d9853f', '#e8b04a', '#b8542f', '#8ab04a']) {
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2
    const d = Math.sqrt(R()) * rad
    ctx.save()
    ctx.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8)
    ctx.rotate(R() * Math.PI)
    ell(ctx, 0, 0, 7, 3.5)
    fs(ctx, cols[Math.floor(R() * cols.length)], 1.2, 'rgba(58,36,24,0.6)')
    line(ctx, [-6, 0, 6, 0], 'rgba(58,36,24,0.4)', 1)
    ctx.restore()
  }
}

function puddle(ctx: C, x: number, y: number, s: number) {
  ctx.beginPath()
  ctx.ellipse(x, y, 34 * s, 16 * s, 0.1, 0, Math.PI * 2)
  ctx.ellipse(x + 26 * s, y + 8 * s, 18 * s, 10 * s, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(150,200,225,0.45)'
  ctx.fill()
  ell(ctx, x - 10 * s, y - 4 * s, 10 * s, 3 * s)
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.fill()
}

function oil(ctx: C, x: number, y: number, s: number) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, 50 * s)
  g.addColorStop(0, 'rgba(40,35,40,0.35)')
  g.addColorStop(1, 'rgba(40,35,40,0)')
  ctx.fillStyle = g
  ell(ctx, x, y, 50 * s, 30 * s)
  ctx.fill()
}

function stepStone(ctx: C, x: number, y: number, rx: number, ry: number, rot: number) {
  ctx.save()
  ctx.shadowColor = 'rgba(40,30,20,0.3)'
  ctx.shadowOffsetY = 3
  ctx.shadowBlur = 3
  ell(ctx, x, y, rx, ry, rot)
  ctx.fillStyle = '#d6cdbd'
  ctx.fill()
  ctx.restore()
  ell(ctx, x, y, rx, ry, rot)
  fs(ctx, '#d6cdbd', 2.5, '#7d7468')
  ell(ctx, x - rx * 0.25, y - ry * 0.3, rx * 0.45, ry * 0.3, rot)
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.fill()
}

function painted(ctx: C, color: string, lw: number, fn: () => void) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = lw
  ctx.lineCap = 'round'
  fn()
  ctx.restore()
}

function houseDecor(ctx: C, R: () => number) {
  // phòng ngủ
  rug(ctx, 150, 500, 360, 220, '#c96f5c', '#f4d7a8', 'medallion')
  rr(ctx, 450, 230, 0, 0, 0)
  // phòng tắm
  rug(ctx, 1010, 236, 170, 64, '#ffffff', '#7fc8e6', 'stripe', false)
  rug(ctx, 1300, 380, 70, 110, '#9ad3e6', '#ffffff', 'border', false)
  puddle(ctx, 1210, 560, 0.8)
  // thư phòng
  roundRug(ctx, 1950, 560, 110, ['#3d6b5a', '#5f8f7a', '#e3b04a', '#3d6b5a'])
  // phòng bé
  roundRug(ctx, 2650, 430, 150, ['#9ad3e6', '#ffd36b', '#ff9ec7', '#b9e68a', '#ffffff'])
  // đồ chơi rơi
  for (const [bx, by, c] of [
    [2480, 560, '#e0644c'],
    [2820, 600, '#2fa79a'],
    [2560, 300, '#f2b632'],
  ] as const) {
    ctx.save()
    ctx.translate(bx, by)
    ctx.rotate(R())
    rr(ctx, -9, -9, 18, 18, 3)
    fs(ctx, c, 2)
    ctx.restore()
  }
  // hành lang: thảm dài
  rug(ctx, 160, 866, 2880, 58, '#a8453a', '#f0c36a', 'dash', true)
  // bếp
  rug(ctx, 150, 1110, 300, 60, '#5f8f7a', '#f6efe2', 'stripe', false)
  // phòng ăn
  rug(ctx, 1000, 1120, 420, 300, '#d9b87a', '#8a5a3a', 'border')
  // phòng khách
  rug(ctx, 1690, 1190, 380, 270, '#4f8f7a', '#e8d9a8', 'medallion')
  // phòng thờ: chiếu cói
  ctx.save()
  rr(ctx, 2610, 1350, 320, 210, 6)
  ctx.shadowColor = 'rgba(40,20,30,0.25)'
  ctx.shadowBlur = 5
  ctx.shadowOffsetY = 3
  ctx.fillStyle = '#e6cd88'
  ctx.fill()
  ctx.restore()
  ctx.save()
  rr(ctx, 2610, 1350, 320, 210, 6)
  ctx.clip()
  for (let yy = 1350; yy < 1560; yy += 8) line(ctx, [2610, yy, 2930, yy], 'rgba(150,110,40,0.35)', 2)
  for (let xx = 2620; xx < 2930; xx += 40) line(ctx, [xx, 1350, xx, 1560], 'rgba(150,110,40,0.18)', 3)
  rr(ctx, 2622, 1362, 296, 186, 4)
  ctx.strokeStyle = '#b0413a'
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.restore()
  rr(ctx, 2610, 1350, 320, 210, 6)
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.stroke()
  // nhà kho: vết dầu + rơm
  oil(ctx, 300, 2120, 0.8)
  ctx.strokeStyle = '#d9b04e'
  ctx.lineWidth = 2
  for (let k = 0; k < 24; k++) {
    const sx = 180 + R() * 140
    const sy = 2240 + R() * 80
    line(ctx, [sx, sy, sx + 10 - R() * 20, sy + 6 - R() * 12], '#d9b04e', 2)
  }
  // sân sau: lối đá + đất + lá
  for (let i = 0; i < 9; i++) stepStone(ctx, 1200 + Math.sin(i * 0.9) * 26, 1790 + i * 64, 32, 19, 0.15 * Math.sin(i))
  ctx.fillStyle = 'rgba(140,100,60,0.35)'
  ell(ctx, 880, 1960, 120, 60)
  ctx.fill()
  leaves(ctx, 1450, 1990, 170, 40, R, ['#8ab04a', '#c9d65a', '#6fa040', '#e8b04a'])
  puddle(ctx, 1560, 2310, 0.9)
  // gara: vạch đỗ + dầu
  painted(ctx, 'rgba(255,220,120,0.75)', 8, () => {
    line(ctx, [1860, 1790, 1860, 2340], 'rgba(255,220,120,0.7)', 8)
    line(ctx, [2140, 1790, 2140, 2340], 'rgba(255,220,120,0.7)', 8)
  })
  oil(ctx, 2000, 2150, 1)
  oil(ctx, 2330, 2080, 0.6)
  // phòng giặt
  rug(ctx, 2600, 1900, 160, 60, '#9ad3e6', '#ffffff', 'stripe', false)
  puddle(ctx, 2860, 1900, 0.6)
}

function schoolDecor(ctx: C, R: () => number) {
  // bục giảng hai lớp
  for (const ox of [0, 888]) {
    ctx.save()
    ctx.shadowColor = 'rgba(40,20,30,0.3)'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 5
    rr(ctx, 70 + ox, 86, 740, 150, 6)
    ctx.fillStyle = '#b07040'
    ctx.fill()
    ctx.restore()
    ctx.save()
    rr(ctx, 70 + ox, 86, 740, 150, 6)
    ctx.clip()
    planks(ctx, { x: 70 + ox, y: 86, w: 740, h: 150 }, '#c99862', R, 25)
    ctx.restore()
    rr(ctx, 70 + ox, 226, 740, 12, 3)
    fs(ctx, '#9a6438', 2.5)
    line(ctx, [74 + ox, 228, 806 + ox, 228], 'rgba(255,220,170,0.5)', 2)
    rr(ctx, 70 + ox, 86, 740, 152, 6)
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.5
    ctx.stroke()
  }
  // thư viện
  rug(ctx, 2000, 270, 400, 280, '#3d6b5a', '#e3b04a', 'border')
  // phòng nhạc
  roundRug(ctx, 2960, 380, 120, ['#7a2a3a', '#a8454f', '#e3b04a', '#7a2a3a'])
  // hành lang: viền gạch
  ctx.fillStyle = 'rgba(196,110,74,0.35)'
  ctx.fillRect(40, 900, 3320, 8)
  // phòng GV
  rug(ctx, 2740, 1200, 380, 280, '#c96f5c', '#f4d7a8', 'medallion')
  // căn tin
  painted(ctx, 'rgba(255,255,255,0.0)', 1, () => {})
  // ===== sân trường =====
  const yard = { x: 928, y: 948, w: 1632, h: 952 }
  // viền gạch đỏ quanh sân
  ctx.save()
  ctx.beginPath()
  ctx.rect(yard.x, yard.y, yard.w, yard.h)
  ctx.rect(yard.x + 40, yard.y + 40, yard.w - 80, yard.h - 80)
  ctx.clip('evenodd')
  ctx.fillStyle = '#b4573e'
  ctx.fillRect(yard.x, yard.y, yard.w, yard.h)
  for (let yy = yard.y; yy < yard.y + yard.h; yy += 14) {
    line(ctx, [yard.x, yy, yard.x + yard.w, yy], 'rgba(255,220,200,0.35)', 2)
    for (let xx = yard.x + ((yy / 14) % 2) * 14; xx < yard.x + yard.w; xx += 28) line(ctx, [xx, yy, xx, yy + 14], 'rgba(90,30,20,0.35)', 1.5)
  }
  ctx.restore()
  rr(ctx, yard.x + 40, yard.y + 40, yard.w - 80, yard.h - 80, 2)
  ctx.strokeStyle = 'rgba(90,40,30,0.5)'
  ctx.lineWidth = 3
  ctx.stroke()
  // ô chào cờ + vòng tròn trống
  painted(ctx, 'rgba(255,255,255,0.75)', 6, () => {
    rr(ctx, 1460, 1080, 570, 380, 30)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(1744, 1270, 80, 0, Math.PI * 2)
    ctx.stroke()
  })
  // vạch xếp hàng
  for (let k = 0; k < 6; k++) {
    const lx = 1510 + k * 95
    for (let s = 0; s < 4; s++) {
      rr(ctx, lx - 14, 1360 + s * 22, 28, 8, 3)
      ctx.fillStyle = 'rgba(255,224,110,0.85)'
      ctx.fill()
    }
  }
  // ô lò cò
  const hop: [number, number, string][] = [
    [1180, 1640, '1'],
    [1180, 1580, '2'],
    [1150, 1520, '3'],
    [1210, 1520, '4'],
    [1180, 1460, '5'],
    [1150, 1400, '6'],
    [1210, 1400, '7'],
  ]
  ctx.font = `800 24px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [hx, hy, t] of hop) {
    rr(ctx, hx - 28, hy - 28, 56, 56, 4)
    ctx.fillStyle = 'rgba(255,214,110,0.25)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.fillText(t, hx, hy + 1)
  }
  ctx.beginPath()
  ctx.arc(1180, 1350, 26, Math.PI, 0)
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 4
  ctx.stroke()
  // ô bốn góc
  painted(ctx, 'rgba(140,210,240,0.8)', 4, () => {
    ctx.strokeRect(2080, 1180, 200, 200)
    line(ctx, [2180, 1180, 2180, 1380], 'rgba(140,210,240,0.8)', 4)
    line(ctx, [2080, 1280, 2280, 1280], 'rgba(140,210,240,0.8)', 4)
  })
  // bồn gốc bàng: viền gạch tròn + đất + rễ
  for (const [cx, cy] of [
    [1130, 1180],
    [2360, 1180],
  ]) {
    ctx.save()
    ctx.shadowColor = 'rgba(40,20,30,0.3)'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 4
    circle(ctx, cx, cy, 82)
    ctx.fillStyle = '#b4573e'
    ctx.fill()
    ctx.restore()
    circle(ctx, cx, cy, 82)
    fs(ctx, '#b4573e', 3)
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 14) line(ctx, [cx + Math.cos(a) * 70, cy + Math.sin(a) * 70, cx + Math.cos(a) * 82, cy + Math.sin(a) * 82], 'rgba(80,25,15,0.5)', 2)
    circle(ctx, cx, cy, 70)
    fs(ctx, '#8a6240', 2.5)
    blotches(ctx, { x: cx - 70, y: cy - 70, w: 140, h: 140 }, R, 6, 'rgba(60,40,20,0.25)', 25)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.3
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26)
      ctx.quadraticCurveTo(cx + Math.cos(a + 0.3) * 44, cy + Math.sin(a + 0.3) * 44, cx + Math.cos(a) * 62, cy + Math.sin(a) * 62)
      ctx.strokeStyle = INK
      ctx.lineWidth = 9
      ctx.stroke()
      ctx.strokeStyle = '#7a4f2c'
      ctx.lineWidth = 5
      ctx.stroke()
    }
    leaves(ctx, cx, cy, 160, 30, R)
  }
  // hố cát nhảy xa có gờ gỗ
  rr(ctx, 2150, 1560, 300, 120, 10)
  fs(ctx, '#8a5a3a', 3)
  rr(ctx, 2160, 1570, 280, 100, 6)
  fs(ctx, '#ead39a', 2, '#b99a54')
  speckle(ctx, { x: 2160, y: 1570, w: 280, h: 100 }, R, 180, 'rgba(160,120,60,0.3)', 'rgba(255,255,255,0.4)')
  for (let k = 0; k < 4; k++) ell(ctx, 2220 + k * 50, 1610 + (k % 2) * 20, 10, 6)
  ctx.fillStyle = 'rgba(160,120,60,0.35)'
  ctx.fill()
  rr(ctx, 2060, 1608, 90, 22, 3)
  fs(ctx, '#ffffff', 2)
  // nắp cống
  for (const [gx, gy] of [
    [1000, 1100],
    [2480, 1600],
  ]) {
    rr(ctx, gx - 20, gy - 14, 40, 28, 3)
    fs(ctx, '#6a6470', 2.5)
    for (let k = 0; k < 4; k++) line(ctx, [gx - 14 + k * 9, gy - 9, gx - 14 + k * 9, gy + 9], '#3d3542', 3)
  }
  // nhà xe: vạch kẻ + dầu
  for (let k = 0; k < 8; k++) line(ctx, [960 + k * 92, 2170, 960 + k * 92, 2350], 'rgba(255,255,255,0.6)', 5)
  oil(ctx, 1480, 2280, 0.7)
  // y tế: thảm chữ thập
  rug(ctx, 1960, 2200, 150, 100, '#ffffff', '#7fb6dd', 'border', false)
  ctx.fillStyle = '#e0644c'
  ctx.fillRect(2027, 2222, 16, 56)
  ctx.fillRect(2007, 2242, 56, 16)
  // nhà vệ sinh: vũng nước
  puddle(ctx, 3150, 2000, 0.7)
  puddle(ctx, 2760, 1880, 0.5)
  // kho: vạch an toàn
  ctx.save()
  rr(ctx, 60, 2120, 20, 200, 2)
  ctx.clip()
  stripesY(ctx, 60, 2120, 20, 200)
  ctx.restore()
}

/* ---------- Chợ Quê ---------- */

/** vũng ánh đèn vàng hắt xuống sàn (chợ lên đèn lúc chạng vạng) */
function glowPool(ctx: C, x: number, y: number, r: number, a = 0.22) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r)
  g.addColorStop(0, `rgba(255,205,120,${a})`)
  g.addColorStop(1, 'rgba(255,205,120,0)')
  ctx.fillStyle = g
  ell(ctx, x, y, r, r * 0.7)
  ctx.fill()
}

/** rãnh thoát nước có nắp song sắt */
function gutter(ctx: C, x: number, y: number, w: number) {
  rr(ctx, x, y, w, 16, 3)
  fs(ctx, '#7d7468', 2.5)
  ctx.save()
  rr(ctx, x, y, w, 16, 3)
  ctx.clip()
  for (let xx = x + 5; xx < x + w; xx += 8) line(ctx, [xx, y + 2, xx, y + 14], '#3d3542', 3)
  ctx.restore()
}

/** lá rau, vỏ, túi ni lông vương vãi */
function litter(ctx: C, x: number, y: number, w: number, h: number, n: number, R: () => number) {
  for (let i = 0; i < n; i++) {
    const px = x + R() * w
    const py = y + R() * h
    const k = R()
    ctx.save()
    ctx.translate(px, py)
    ctx.rotate(R() * Math.PI)
    if (k < 0.5) {
      ell(ctx, 0, 0, 8, 4)
      fs(ctx, R() < 0.5 ? '#6fae3a' : '#9ac04a', 1.2, 'rgba(58,36,24,0.5)')
      line(ctx, [-7, 0, 7, 0], 'rgba(255,255,255,0.4)', 1)
    } else if (k < 0.75) {
      ell(ctx, 0, 0, 7, 5)
      ctx.fillStyle = 'rgba(255,255,255,0.55)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(120,140,150,0.5)'
      ctx.lineWidth = 1
      ctx.stroke()
    } else if (k < 0.9) {
      circle(ctx, 0, 0, 3)
      fs(ctx, '#d9342a', 1, 'rgba(58,36,24,0.5)')
    } else {
      rr(ctx, -6, -2, 12, 4, 2)
      fs(ctx, '#e8d4a0', 1, 'rgba(58,36,24,0.5)')
    }
    ctx.restore()
  }
}

/** lối gạch lát trên nền đất */
function brickPath(ctx: C, x: number, y: number, w: number, h: number) {
  ctx.save()
  ctx.shadowColor = 'rgba(40,20,20,0.25)'
  ctx.shadowBlur = 4
  ctx.shadowOffsetY = 2
  rr(ctx, x, y, w, h, 6)
  ctx.fillStyle = '#b4573e'
  ctx.fill()
  ctx.restore()
  ctx.save()
  rr(ctx, x, y, w, h, 6)
  ctx.clip()
  const vertical = h > w
  if (vertical) {
    for (let yy = y; yy < y + h; yy += 14) {
      line(ctx, [x, yy, x + w, yy], 'rgba(255,220,200,0.35)', 2)
      for (let xx = x + ((Math.round((yy - y) / 14) % 2) * 14); xx < x + w; xx += 28) line(ctx, [xx, yy, xx, yy + 14], 'rgba(90,30,20,0.4)', 1.5)
    }
  } else {
    for (let xx = x; xx < x + w; xx += 14) {
      line(ctx, [xx, y, xx, y + h], 'rgba(255,220,200,0.35)', 2)
      for (let yy = y + ((Math.round((xx - x) / 14) % 2) * 14); yy < y + h; yy += 28) line(ctx, [xx, yy, xx + 14, yy], 'rgba(90,30,20,0.4)', 1.5)
    }
  }
  ctx.restore()
  rr(ctx, x, y, w, h, 6)
  ctx.strokeStyle = 'rgba(90,40,30,0.6)'
  ctx.lineWidth = 2.5
  ctx.stroke()
}

function marketDecor(ctx: C, R: () => number) {
  // ===== bến ghe: lối đất mòn từ cửa ra bến, bùn ven kè, rơm =====
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(400, 720)
  ctx.bezierCurveTo(420, 560, 380, 420, 420, 262)
  ctx.lineTo(500, 262)
  ctx.bezierCurveTo(470, 420, 520, 560, 530, 720)
  ctx.closePath()
  ctx.fillStyle = 'rgba(170,130,85,0.75)'
  ctx.fill()
  ctx.restore()
  speckle(ctx, { x: 390, y: 270, w: 140, h: 440 }, R, 260, 'rgba(90,60,30,0.3)', 'rgba(255,240,210,0.35)')
  // dải bùn sát kè
  const mud = ctx.createLinearGradient(0, 262, 0, 300)
  mud.addColorStop(0, 'rgba(110,85,55,0.55)')
  mud.addColorStop(1, 'rgba(110,85,55,0)')
  ctx.fillStyle = mud
  ctx.fillRect(40, 262, 840, 40)
  puddle(ctx, 210, 300, 0.7)
  puddle(ctx, 700, 420, 0.5)
  for (let k = 0; k < 30; k++) {
    const sx = 560 + R() * 220
    const sy = 600 + R() * 80
    line(ctx, [sx, sy, sx + 12 - R() * 24, sy + 6 - R() * 12], '#d9b04e', 2)
  }
  // lông vịt
  for (let k = 0; k < 8; k++) {
    ell(ctx, 540 + R() * 260, 480 + R() * 200, 4, 2, R() * 3)
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.fill()
  }
  // ===== hàng cá: nền ướt, rãnh nước, ống nước xanh, vảy cá lấp lánh =====
  for (const [px, py, s] of [
    [1020, 520, 0.9],
    [1300, 600, 0.7],
    [1440, 260, 0.6],
    [1180, 290, 0.6],
  ] as const)
    puddle(ctx, px, py, s)
  gutter(ctx, 930, 690, 590)
  ctx.beginPath()
  ctx.moveTo(1530, 640)
  ctx.bezierCurveTo(1440, 610, 1380, 520, 1300, 470)
  ctx.strokeStyle = INK
  ctx.lineWidth = 7
  ctx.stroke()
  ctx.strokeStyle = '#2f6fb5'
  ctx.lineWidth = 4
  ctx.stroke()
  for (let k = 0; k < 40; k++) {
    circle(ctx, 960 + R() * 540, 200 + R() * 460, 1.6)
    ctx.fillStyle = R() < 0.5 ? 'rgba(220,240,250,0.8)' : 'rgba(160,190,200,0.6)'
    ctx.fill()
  }
  // ===== hàng thịt: rãnh + vết lau =====
  gutter(ctx, 1590, 690, 510)
  blotches(ctx, { x: 1600, y: 200, w: 480, h: 420 }, R, 5, 'rgba(150,120,110,0.1)', 60)
  // ===== hàng vải: vụn vải, cuộn chỉ, thảm cói trước máy may =====
  rug(ctx, 2180, 520, 150, 70, '#d9b87a', '#8a5a3a', 'stripe', false)
  for (let k = 0; k < 24; k++) {
    ctx.save()
    ctx.translate(2180 + R() * 520, 240 + R() * 420)
    ctx.rotate(R() * 3)
    rr(ctx, -6, -2, 12, 4, 1)
    ctx.fillStyle = ['#c0533f', '#2fa79a', '#f2b632', '#4d8cc4', '#9b6bd6'][k % 5]
    ctx.fill()
    ctx.restore()
  }
  // ===== nhà vệ sinh =====
  puddle(ctx, 3140, 600, 0.6)
  puddle(ctx, 2860, 300, 0.5)
  rug(ctx, 3000, 640, 120, 50, '#9ad3e6', '#ffffff', 'stripe', false)
  // ===== lối chợ: mạch gạch viền, vũng đèn, rác vụn =====
  ctx.fillStyle = 'rgba(90,40,25,0.25)'
  ctx.fillRect(40, 872, 3320, 8)
  for (let xx = 300; xx < 3300; xx += 380) glowPool(ctx, xx, 812, 120, 0.2)
  litter(ctx, 60, 770, 3280, 100, 60, R)
  // ===== hàng rau: lá rơi, cà chua dập, vũng nước =====
  litter(ctx, 60, 930, 690, 690, 70, R)
  puddle(ctx, 400, 1260, 0.8)
  puddle(ctx, 300, 1590, 0.5)
  // ===== nhà lồng: lối mòn sáng giữa, gạo vương, phấn ghi nợ =====
  for (let k = 0; k < 120; k++) {
    circle(ctx, 1500 + R() * 260, 1400 + R() * 26, 1.2)
    ctx.fillStyle = 'rgba(255,250,235,0.85)'
    ctx.fill()
  }
  litter(ctx, 800, 920, 1330, 700, 50, R)
  for (const [lx, ly] of [
    [1100, 1010],
    [1830, 1010],
    [1460, 1270],
    [1000, 1530],
    [1800, 1530],
  ])
    glowPool(ctx, lx, ly, 140, 0.18)
  // ===== quán chè: đá vụn, ống hút, vũng trà =====
  for (let k = 0; k < 14; k++) {
    rr(ctx, 2200 + R() * 500, 1120 + R() * 480, 7, 6, 2)
    ctx.fillStyle = 'rgba(235,250,255,0.85)'
    ctx.fill()
  }
  puddle(ctx, 2470, 1500, 0.5)
  glowPool(ctx, 2450, 1300, 200, 0.2)
  // ===== tạp hoá: thảm chùi chân trước cửa =====
  rug(ctx, 3004, 1560, 120, 56, '#c0533f', '#f4d7a8', 'border', false)
  // ===== kho hàng =====
  oil(ctx, 420, 1980, 0.8)
  for (let k = 0; k < 40; k++) {
    const sx = 300 + R() * 380
    const sy = 1790 + R() * 520
    line(ctx, [sx, sy, sx + 10 - R() * 20, sy + 6 - R() * 12], '#d9b04e', 2)
  }
  ctx.save()
  rr(ctx, 60, 2320, 220, 20, 2)
  ctx.clip()
  stripesY(ctx, 60, 2320, 220, 20)
  ctx.restore()
  // ===== cổng chợ: lối gạch từ cổng, bồn gốc đa, dấu bánh xe, lá đa =====
  brickPath(ctx, 1405, 2150, 120, 210)
  brickPath(ctx, 945, 2150, 820, 84)
  brickPath(ctx, 945, 1668, 110, 482)
  brickPath(ctx, 1645, 1668, 110, 482)
  ctx.save()
  ctx.shadowColor = 'rgba(40,20,30,0.3)'
  ctx.shadowBlur = 6
  ctx.shadowOffsetY = 4
  const TX = 1272
  circle(ctx, TX, 1880, 96)
  ctx.fillStyle = '#8a8478'
  ctx.fill()
  ctx.restore()
  circle(ctx, TX, 1880, 96)
  fs(ctx, '#9a9488', 3)
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) line(ctx, [TX + Math.cos(a) * 82, 1880 + Math.sin(a) * 82, TX + Math.cos(a) * 96, 1880 + Math.sin(a) * 96], 'rgba(50,40,30,0.45)', 2)
  circle(ctx, TX, 1880, 82)
  fs(ctx, '#7a5a3a', 2.5)
  blotches(ctx, { x: TX - 80, y: 1800, w: 160, h: 160 }, R, 6, 'rgba(50,35,20,0.3)', 25)
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.2
    ctx.beginPath()
    ctx.moveTo(TX + Math.cos(a) * 30, 1880 + Math.sin(a) * 30)
    ctx.quadraticCurveTo(TX + Math.cos(a + 0.3) * 52, 1880 + Math.sin(a + 0.3) * 52, TX + Math.cos(a) * 76, 1880 + Math.sin(a) * 76)
    ctx.strokeStyle = INK
    ctx.lineWidth = 10
    ctx.stroke()
    ctx.strokeStyle = '#7a4f2c'
    ctx.lineWidth = 6
    ctx.stroke()
  }
  leaves(ctx, TX, 1880, 230, 46, R, ['#6fa040', '#8ab04a', '#c9d65a', '#d9853f'])
  // vệt bánh xe
  for (const off of [0, 26]) {
    ctx.beginPath()
    ctx.moveTo(2120, 2010 + off)
    ctx.bezierCurveTo(1900, 2060 + off, 1700, 2240 + off, 1500, 2330 + off * 0.3)
    ctx.strokeStyle = 'rgba(110,80,50,0.25)'
    ctx.lineWidth = 7
    ctx.stroke()
  }
  puddle(ctx, 1900, 2260, 0.8)
  puddle(ctx, 960, 1760, 0.5)
  litter(ctx, 800, 1700, 1320, 640, 40, R)
  for (const [lx, ly] of [
    [1290, 2230],
    [1640, 2230],
    [1855, 1960],
  ])
    glowPool(ctx, lx, ly, 160, 0.2)
  // ánh hoàng hôn trên sân đất ngoài trời
  for (const [rx, ry, rw, rh] of [
    [788, 1668, 1352, 692],
    [40, 40, 840, 680],
    [40, 908, 720, 732],
  ]) {
    const g = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh)
    g.addColorStop(0, 'rgba(255,170,90,0.14)')
    g.addColorStop(1, 'rgba(120,80,160,0.12)')
    ctx.fillStyle = g
    ctx.fillRect(rx, ry, rw, rh)
  }
  // ===== ban quản lý =====
  rug(ctx, 2300, 2010, 330, 240, '#2f6f6a', '#f2d27a', 'border')
  // ===== bãi xe: vạch kẻ ô, dầu =====
  for (let k = 0; k < 7; k++) line(ctx, [2800 + k * 90, 2160, 2800 + k * 90, 2350], 'rgba(255,255,255,0.6)', 5)
  oil(ctx, 2960, 2280, 0.7)
  oil(ctx, 2900, 1800, 0.6)
}

function stripesY(ctx: C, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#f2b632'
  ctx.fillRect(x, y, w, h)
  for (let k = -w; k < h; k += 22) {
    ctx.beginPath()
    ctx.moveTo(x, y + k)
    ctx.lineTo(x + w, y + k + w)
    ctx.lineTo(x + w, y + k + w + 10)
    ctx.lineTo(x, y + k + 10)
    ctx.closePath()
    ctx.fillStyle = '#3d3542'
    ctx.fill()
  }
}

/* ===================== HANG, Ổ RƠM, CHỖ LÀM VIỆC ===================== */

function holes(ctx: C, R: () => number) {
  for (const h of HOLES) {
    ctx.save()
    ctx.shadowColor = 'rgba(40,20,20,0.35)'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 3
    ell(ctx, h.x, h.y + 4, 42, 26)
    ctx.fillStyle = '#9a7248'
    ctx.fill()
    ctx.restore()
    ell(ctx, h.x, h.y + 4, 42, 26)
    fs(ctx, '#9a7248', 3, '#5b3f26')
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + R() * 0.3
      ell(ctx, h.x + Math.cos(a) * 34, h.y + 4 + Math.sin(a) * 20, 6, 4.5, a)
      fs(ctx, k % 2 ? '#b08a5a' : '#80603c', 1.5, '#5b3f26')
    }
    ell(ctx, h.x, h.y + 2, 26, 15)
    ctx.fillStyle = '#1a110c'
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(h.x, h.y + 2, 26, 15, 0, Math.PI * 1.05, Math.PI * 1.95)
    ctx.strokeStyle = 'rgba(255,230,190,0.35)'
    ctx.lineWidth = 2.5
    ctx.stroke()
    ell(ctx, h.x, h.y + 6, 16, 7)
    ctx.fillStyle = 'rgba(80,40,30,0.5)'
    ctx.fill()
  }
}

function nestsAndSpots(ctx: C) {
  for (const t of TASKS) {
    ell(ctx, t.x, t.y + 8, 24, 10)
    ctx.fillStyle = 'rgba(60,35,20,0.1)'
    ctx.fill()
  }
  for (const n of NESTS) {
    ctx.save()
    ctx.shadowColor = 'rgba(40,20,20,0.3)'
    ctx.shadowBlur = 5
    ctx.shadowOffsetY = 3
    ell(ctx, n.x, n.y, 32, 21)
    ctx.fillStyle = '#e0b54e'
    ctx.fill()
    ctx.restore()
    ell(ctx, n.x, n.y, 32, 21)
    fs(ctx, '#e0b54e', 3, '#8a6a2c')
    for (let a = 0; a < Math.PI * 2; a += 0.32) {
      line(ctx, [n.x + Math.cos(a) * 16, n.y + Math.sin(a) * 10, n.x + Math.cos(a + 0.2) * 34, n.y + Math.sin(a + 0.2) * 23], a % 0.64 < 0.32 ? '#c99a33' : '#f2d27a', 2)
    }
    ell(ctx, n.x, n.y, 17, 10)
    ctx.fillStyle = '#8a6a2c'
    ctx.fill()
    ell(ctx, n.x, n.y + 2, 13, 7)
    ctx.fillStyle = '#6e5222'
    ctx.fill()
  }
}

/* ===================== TƯỜNG ===================== */

function isH(w: Rect) {
  return w.w >= w.h
}

function wallpaper(ctx: C, x: number, y: number, w: number, h: number, s: WallStyle) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.fillStyle = s.c
  ctx.fillRect(x, y, w, h)
  const d = rgba(dk(s.c, 0.18), 0.5)
  switch (s.p) {
    case 'stripe':
      for (let xx = Math.floor(x / 18) * 18; xx < x + w; xx += 18) {
        ctx.fillStyle = d
        ctx.fillRect(xx, y, 6, h)
      }
      break
    case 'tile':
      for (let yy = y + 2; yy < y + h; yy += 12) {
        for (let xx = Math.floor(x / 22) * 22 + ((yy / 12) % 2) * 11; xx < x + w; xx += 22) {
          ctx.fillStyle = 'rgba(255,255,255,0.4)'
          ctx.fillRect(xx + 1, yy + 1, 20, 2)
          ctx.fillStyle = rgba(dk(s.c, 0.25), 0.5)
          ctx.fillRect(xx, yy + 10, 22, 1.5)
          ctx.fillRect(xx, yy, 1.5, 12)
        }
      }
      break
    case 'dots':
      ctx.fillStyle = 'rgba(255,255,255,0.7)'
      for (let yy = y + 6; yy < y + h; yy += 12)
        for (let xx = Math.floor(x / 16) * 16 + ((yy / 12) % 2) * 8; xx < x + w; xx += 16) {
          circle(ctx, xx, yy, 2.2)
          ctx.fill()
        }
      break
    case 'brick':
      for (let yy = y; yy < y + h; yy += 10) {
        ctx.fillStyle = 'rgba(255,220,200,0.25)'
        ctx.fillRect(x, yy, w, 1.5)
        for (let xx = Math.floor(x / 26) * 26 + ((yy / 10) % 2) * 13; xx < x + w; xx += 26) {
          ctx.fillStyle = 'rgba(70,25,15,0.35)'
          ctx.fillRect(xx, yy, 1.5, 10)
        }
      }
      break
    case 'plank':
      for (let xx = Math.floor(x / 20) * 20; xx < x + w; xx += 20) {
        ctx.fillStyle = d
        ctx.fillRect(xx, y, 2, h)
      }
      break
    case 'wains': {
      const low = s.low ?? '#8a5a3a'
      const top = y + h * 0.45
      ctx.fillStyle = low
      ctx.fillRect(x, top, w, h)
      ctx.fillStyle = rgba(lt(low, 0.4), 0.6)
      ctx.fillRect(x, top, w, 3)
      for (let xx = Math.floor(x / 30) * 30; xx < x + w; xx += 30) {
        ctx.fillStyle = rgba(dk(low, 0.35), 0.5)
        ctx.fillRect(xx, top + 5, 2, h)
      }
      break
    }
    case 'plain':
      ctx.fillStyle = rgba(lt(s.c, 0.4), 0.35)
      ctx.fillRect(x, y + 3, w, 3)
      break
  }
  // nẹp chân tường + bóng dưới mũ tường
  ctx.fillStyle = 'rgba(40,20,30,0.28)'
  ctx.fillRect(x, y, w, 5)
  ctx.fillStyle = s.p === 'wains' ? dk(s.low ?? '#8a5a3a', 0.25) : dk(s.c, 0.45)
  ctx.fillRect(x, y + h - 6, w, 6)
  ctx.fillStyle = 'rgba(255,255,255,0.18)'
  ctx.fillRect(x, y + h - 6, w, 1.5)
  ctx.restore()
}

function gapsOn(y: number, x0: number, x1: number) {
  return MAP.doorGaps.filter((g) => g.w > g.h && Math.abs(g.y + g.h - y) < 2 && g.x < x1 && g.x + g.w > x0)
}

/** đồ treo trên mặt tường từng phòng */
type Hang = [room: string, kind: string, x: number, extra?: string]
const HANGS: Record<string, Hang[]> = {
  nha: [
    ['ngu', 'frame', 270],
    ['ngu', 'clock', 560],
    ['tam', 'mirror', 1340],
    ['tam', 'hooks', 1210],
    ['sach', 'frame', 1900],
    ['sach', 'clock', 1555],
    ['be', 'poster', 2490],
    ['be', 'bunting', 2840],
    ['hl', 'photos', 300],
    ['hl', 'clock', 1000],
    ['hl', 'photos', 1400],
    ['hl', 'frame', 2100],
    ['hl', 'photos', 2550],
    ['bep', 'utensils', 640],
    ['an', 'calendar', 1140],
    ['an', 'frame', 1340],
    ['khach', 'frame', 1880],
    ['khach', 'ac', 2180],
    ['tho', 'plaque', 2880, 'Uống nước nhớ nguồn'],
    ['tho', 'lantern', 2700],
    ['tho', 'lantern', 3060],
    ['kho', 'shelfw', 420],
    ['gara', 'pegboard', 1790],
    ['gara', 'pegboard', 2330],
    ['giat', 'hooks', 2860],
  ],
  truong: [
    ['lop1', 'banner', 600, 'DẠY TỐT – HỌC TỐT'],
    ['lop2', 'banner', 1488, 'DẠY TỐT – HỌC TỐT'],
    ['lop1', 'clock', 790],
    ['lop2', 'clock', 1678],
    ['nhac', 'poster', 3000],
    ['hl', 'board', 1100],
    ['hl', 'banner', 900, 'VUI HỌC'],
    ['hl', 'board', 1780],
    ['hl', 'banner', 2420, 'CHĂM NGOAN'],
    ['hl', 'clock', 3200],
    ['cantin', 'menu', 660],
    ['kho', 'shelfw', 700],
    ['san', 'banner', 1600, 'TRƯỜNG LÀNG'],
    ['san', 'board', 1060],
    ['san', 'board', 2440],
    ['nhaxe', 'sign', 1500, 'NHÀ XE'],
    ['yte', 'eyechart', 1980],
    ['yte', 'poster', 2420],
    ['gv', 'board', 3060],
    ['gv', 'calendar', 2980],
    ['wc', 'sign', 2700, 'NAM · NỮ'],
  ],
  cho: [
    ['wc', 'sign', 3050, 'NAM · NỮ'],
    ['loi', 'lantern', 150],
    ['loi', 'lights', 300],
    ['loi', 'nonla', 640],
    ['loi', 'lights', 900],
    ['loi', 'signb', 1080, 'CHỢ QUÊ|#2fa79a|#fffaf0'],
    ['loi', 'lights', 1420],
    ['loi', 'nonla', 1650],
    ['loi', 'lights', 2030],
    ['loi', 'signb', 2250, 'GIỮ CHỢ SẠCH ĐẸP|#2f6fb5|#fffaf0'],
    ['loi', 'lights', 2640],
    ['loi', 'nonla', 2860],
    ['loi', 'lantern', 3260],
    ['long', 'lantern', 1465],
    ['kho', 'shelfw', 700],
    ['cong', 'lantern', 840],
    ['cong', 'lantern', 1150],
    ['cong', 'banner', 1350, 'CHỢ QUÊ · CHỢ PHIÊN'],
    ['cong', 'lantern', 1550],
    ['cong', 'signb', 1970, 'BAN QUẢN LÝ CHỢ|#2f6f6a|#ffe08a'],
    ['bql', 'board', 2320],
    ['bql', 'clock', 2440],
    ['baixe', 'signb', 3240, 'GỬI XE 2.000Đ|#f2b632|#3a2418'],
    ['taphoa', 'signb', 3064, 'TẠP HOÁ|#c0533f|#ffe08a'],
  ],
}

function hang(ctx: C, kind: string, x: number, top: number, extra?: string) {
  // top = mép trên mặt tường; đồ treo nằm trong dải top+4 .. top+FACE_H-10
  const y = top + 4
  const H = FACE_H - 12
  ctx.save()
  ctx.shadowColor = 'rgba(30,15,20,0.3)'
  ctx.shadowOffsetY = 3
  ctx.shadowBlur = 3
  const sh = () => ctx.restore()
  switch (kind) {
    case 'frame': {
      rr(ctx, x - 32, y, 64, H, 2)
      fs(ctx, '#c9985a', 2.5)
      sh()
      rr(ctx, x - 27, y + 4, 54, H - 8, 1)
      ctx.fillStyle = '#9fd3e6'
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(x - 27, y + H - 4)
      ctx.lineTo(x - 10, y + 10)
      ctx.lineTo(x + 4, y + H - 10)
      ctx.lineTo(x + 14, y + 14)
      ctx.lineTo(x + 27, y + H - 4)
      ctx.closePath()
      ctx.fillStyle = '#6fae5a'
      ctx.fill()
      circle(ctx, x + 16, y + 9, 3.5)
      ctx.fillStyle = '#ffd36b'
      ctx.fill()
      return
    }
    case 'photos': {
      for (let k = 0; k < 3; k++) {
        rr(ctx, x - 40 + k * 28, y + (k % 2) * 3, 22, H - 4, 2)
        fs(ctx, k % 2 ? '#3d3542' : '#c9985a', 2)
      }
      sh()
      for (let k = 0; k < 3; k++) {
        rr(ctx, x - 37 + k * 28, y + 3 + (k % 2) * 3, 16, H - 10, 1)
        ctx.fillStyle = ['#f4d7a8', '#9fd3e6', '#f0c0b0'][k]
        ctx.fill()
        circle(ctx, x - 29 + k * 28, y + 10 + (k % 2) * 3, 3.5)
        ctx.fillStyle = '#8a6a50'
        ctx.fill()
      }
      return
    }
    case 'clock': {
      circle(ctx, x, y + H / 2, H / 2)
      fs(ctx, '#ffffff', 2.5)
      sh()
      circle(ctx, x, y + H / 2, H / 2 - 3)
      ctx.strokeStyle = '#e0644c'
      ctx.lineWidth = 2
      ctx.stroke()
      line(ctx, [x, y + H / 2, x, y + 4], INK, 2)
      line(ctx, [x, y + H / 2, x + 6, y + H / 2 + 2], INK, 2)
      return
    }
    case 'calendar': {
      rr(ctx, x - 13, y, 26, H, 2)
      fs(ctx, '#ffffff', 2)
      sh()
      ctx.fillStyle = '#e0644c'
      ctx.fillRect(x - 12, y + 1, 24, 8)
      ctx.font = `800 13px ${FONT}`
      ctx.fillStyle = INK
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('17', x, y + H / 2 + 5)
      return
    }
    case 'mirror': {
      rr(ctx, x - 28, y - 2, 56, H + 2, 10)
      fs(ctx, '#d6dde0', 2.5)
      sh()
      rr(ctx, x - 23, y + 2, 46, H - 6, 7)
      ctx.fillStyle = '#cfe8ef'
      ctx.fill()
      line(ctx, [x - 14, y + 6, x - 6, y + H - 8], 'rgba(255,255,255,0.8)', 3)
      return
    }
    case 'hooks': {
      line(ctx, [x - 40, y + 3, x + 40, y + 3], '#a8714a', 5)
      sh()
      for (let k = 0; k < 3; k++) {
        rr(ctx, x - 34 + k * 26, y + 4, 18, H - 4, 3)
        fs(ctx, ['#ffffff', '#7fc8e6', '#f08fb0'][k], 2)
      }
      return
    }
    case 'poster': {
      rr(ctx, x - 22, y, 44, H, 2)
      fs(ctx, '#ffe78a', 2)
      sh()
      circle(ctx, x - 6, y + H / 2, 7)
      ctx.fillStyle = '#e0644c'
      ctx.fill()
      ctx.fillStyle = '#4d8cc4'
      ctx.fillRect(x + 4, y + 6, 12, 4)
      ctx.fillRect(x + 4, y + 13, 9, 4)
      return
    }
    case 'bunting': {
      sh()
      ctx.beginPath()
      ctx.moveTo(x - 110, y)
      ctx.quadraticCurveTo(x, y + 12, x + 110, y)
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.5
      ctx.stroke()
      for (let k = 0; k < 9; k++) {
        const fx = x - 100 + k * 25
        const u = (fx - x + 110) / 220
        const fy = y + 12 * 4 * u * (1 - u) * 0.5 * 2 * 0.5
        ctx.beginPath()
        ctx.moveTo(fx - 8, fy)
        ctx.lineTo(fx + 8, fy)
        ctx.lineTo(fx, fy + 16)
        ctx.closePath()
        fs(ctx, ['#e0644c', '#f2b632', '#2fa79a', '#9b6bd6'][k % 4], 1.5)
      }
      return
    }
    case 'utensils': {
      line(ctx, [x - 60, y + 4, x + 60, y + 4], '#9aa3a8', 4)
      sh()
      for (let k = 0; k < 5; k++) {
        const ux = x - 48 + k * 24
        line(ctx, [ux, y + 4, ux, y + H - 6], INK, 4)
        line(ctx, [ux, y + 4, ux, y + H - 6], '#c7ced2', 2)
        if (k % 2) {
          ell(ctx, ux, y + H - 6, 5, 4)
          fs(ctx, '#c7ced2', 1.5)
        } else {
          circle(ctx, ux, y + H - 4, 6)
          fs(ctx, '#d9a96a', 1.5)
        }
      }
      return
    }
    case 'ac': {
      rr(ctx, x - 50, y - 2, 100, H - 4, 6)
      fs(ctx, '#f6f8f8', 2.5)
      sh()
      line(ctx, [x - 42, y + H - 12, x + 42, y + H - 12], '#c7ced2', 2)
      circle(ctx, x + 38, y + 5, 2)
      ctx.fillStyle = '#7cff9a'
      ctx.fill()
      return
    }
    case 'plaque': {
      rr(ctx, x - 120, y - 2, 240, H + 2, 4)
      fs(ctx, '#8a2a22', 3)
      sh()
      rr(ctx, x - 114, y + 2, 228, H - 6, 2)
      ctx.strokeStyle = '#e3b04a'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.font = `800 15px ${FONT}`
      ctx.fillStyle = '#ffd36b'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(extra ?? '', x, y + H / 2)
      return
    }
    case 'lantern': {
      sh()
      line(ctx, [x, top - 6, x, y + 2], INK, 2)
      ell(ctx, x, y + 14, 13, 12)
      fs(ctx, '#d9402e', 2.5)
      ctx.strokeStyle = 'rgba(255,200,120,0.6)'
      ctx.lineWidth = 1.5
      ell(ctx, x, y + 14, 5, 12)
      ctx.stroke()
      rr(ctx, x - 6, y + 1, 12, 4, 1)
      fs(ctx, '#e3b04a', 1.5)
      rr(ctx, x - 6, y + 24, 12, 4, 1)
      fs(ctx, '#e3b04a', 1.5)
      line(ctx, [x, y + 28, x, y + 40], '#e3b04a', 3)
      const g = ctx.createRadialGradient(x, y + 14, 2, x, y + 14, 40)
      g.addColorStop(0, 'rgba(255,170,100,0.4)')
      g.addColorStop(1, 'rgba(255,170,100,0)')
      ctx.fillStyle = g
      circle(ctx, x, y + 14, 40)
      ctx.fill()
      return
    }
    case 'shelfw': {
      rr(ctx, x - 60, y + H - 10, 120, 7, 2)
      fs(ctx, '#8a5a3a', 2)
      sh()
      for (let k = 0; k < 4; k++) {
        rr(ctx, x - 52 + k * 28, y + 6 + (k % 2) * 4, 18, H - 16 - (k % 2) * 4, 3)
        fs(ctx, ['#e0644c', '#4d8cc4', '#f2b632', '#7fc8e6'][k], 1.8)
      }
      return
    }
    case 'pegboard': {
      rr(ctx, x - 50, y - 2, 100, H + 2, 3)
      fs(ctx, '#d9b98a', 2.5)
      sh()
      ctx.fillStyle = 'rgba(90,60,30,0.35)'
      for (let yy = y + 4; yy < y + H - 2; yy += 7) for (let xx = x - 44; xx < x + 46; xx += 7) ctx.fillRect(xx, yy, 1.6, 1.6)
      line(ctx, [x - 36, y + 6, x - 20, y + H - 6], '#6a7277', 4)
      line(ctx, [x - 6, y + 6, x - 6, y + H - 6], '#e0644c', 4)
      ell(ctx, x + 20, y + H / 2, 10, 6)
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.stroke()
      line(ctx, [x + 36, y + 5, x + 36, y + H - 5], '#c7ced2', 4)
      return
    }
    case 'banner': {
      const t = extra ?? ''
      ctx.font = `800 15px ${FONT}`
      const w = ctx.measureText(t).width + 34
      rr(ctx, x - w / 2, y + 1, w, H - 4, 3)
      fs(ctx, '#c0302a', 2.5)
      sh()
      ctx.font = `800 15px ${FONT}`
      ctx.fillStyle = '#ffe08a'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(t, x, y + H / 2)
      circle(ctx, x - w / 2 + 8, y + H / 2, 2.5)
      ctx.fill()
      circle(ctx, x + w / 2 - 8, y + H / 2, 2.5)
      ctx.fill()
      return
    }
    case 'board': {
      rr(ctx, x - 56, y - 2, 112, H + 2, 3)
      fs(ctx, '#c9985a', 2.5)
      sh()
      rr(ctx, x - 51, y + 2, 102, H - 6, 1)
      ctx.fillStyle = '#d9b78a'
      ctx.fill()
      for (let k = 0; k < 5; k++) {
        ctx.save()
        ctx.translate(x - 38 + k * 20, y + 6 + (k % 2) * 5)
        ctx.rotate((k - 2) * 0.08)
        ctx.fillStyle = ['#ffffff', '#fff2a8', '#ffffff', '#cfe8ff', '#ffd6e0'][k]
        ctx.fillRect(-7, 0, 15, 14)
        ctx.restore()
        circle(ctx, x - 38 + k * 20, y + 7 + (k % 2) * 5, 2)
        ctx.fillStyle = '#e0644c'
        ctx.fill()
      }
      return
    }
    case 'notes': {
      sh()
      ctx.font = `800 20px ${FONT}`
      ctx.fillStyle = '#6a3a7a'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('♪ ♫', x, y + H / 2)
      return
    }
    case 'menu': {
      rr(ctx, x - 50, y - 2, 100, H + 2, 4)
      fs(ctx, '#2f4a3e', 2.5)
      sh()
      ctx.font = `800 11px ${FONT}`
      ctx.fillStyle = '#ffe08a'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('THỰC ĐƠN', x, y + 7)
      ctx.fillStyle = 'rgba(255,255,255,0.8)'
      ctx.fillRect(x - 34, y + 16, 50, 2)
      ctx.fillRect(x - 34, y + 22, 40, 2)
      return
    }
    case 'sign': {
      const t = extra ?? ''
      ctx.font = `800 12px ${FONT}`
      const w = ctx.measureText(t).width + 22
      rr(ctx, x - w / 2, y + 2, w, H - 8, 4)
      fs(ctx, '#2f6fb5', 2.5)
      sh()
      ctx.font = `800 12px ${FONT}`
      ctx.fillStyle = '#ffffff'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(t, x, y + H / 2 - 2)
      return
    }
    case 'lights': {
      // dây đèn bóng tròn võng xuống
      sh()
      const span = 230
      const yb = (u: number) => y + 4 + Math.sin(u * Math.PI) * 14
      ctx.beginPath()
      for (let i = 0; i <= 20; i++) {
        const u = i / 20
        const px = x - span / 2 + u * span
        if (i === 0) ctx.moveTo(px, yb(u))
        else ctx.lineTo(px, yb(u))
      }
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.6
      ctx.stroke()
      for (let k = 0; k < 9; k++) {
        const u = (k + 0.5) / 9
        const px = x - span / 2 + u * span
        const py = yb(u) + 6
        const g = ctx.createRadialGradient(px, py, 1, px, py, 20)
        g.addColorStop(0, 'rgba(255,214,130,0.55)')
        g.addColorStop(1, 'rgba(255,214,130,0)')
        ctx.fillStyle = g
        circle(ctx, px, py, 20)
        ctx.fill()
        circle(ctx, px, py, 4.2)
        fs(ctx, ['#ffe9a8', '#ffd0a0', '#fff4d0'][k % 3], 1.4)
      }
      return
    }
    case 'nonla': {
      // nón lá treo đinh
      sh()
      for (let k = 0; k < 3; k++) {
        const cx = x - 30 + k * 30
        const cy = y + 4 + (k % 2) * 3
        line(ctx, [cx, cy - 2, cx, cy + 4], INK, 2)
        ctx.beginPath()
        ctx.moveTo(cx, cy + 2)
        ctx.lineTo(cx + 15, cy + 22)
        ctx.quadraticCurveTo(cx, cy + 27, cx - 15, cy + 22)
        ctx.closePath()
        fs(ctx, '#f1dfae', 2)
        for (const t of [0.4, 0.7]) line(ctx, [cx - 15 * t, cy + 2 + 20 * t, cx + 15 * t, cy + 2 + 20 * t], 'rgba(160,120,60,0.55)', 1)
        line(ctx, [cx - 12, cy + 22, cx - 4, cy + 28, cx + 6, cy + 27], k === 1 ? '#c0533f' : '#2fa79a', 1.4)
      }
      return
    }
    case 'signb': {
      const [t, bg, fg] = (extra ?? '|#2fa79a|#fffaf0').split('|')
      ctx.font = `800 14px ${FONT}`
      const w = ctx.measureText(t).width + 30
      rr(ctx, x - w / 2, y - 1, w, H - 2, 3)
      fs(ctx, '#7a4f2c', 2.5)
      sh()
      rr(ctx, x - w / 2 + 4, y + 3, w - 8, H - 10, 2)
      ctx.fillStyle = bg
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.18)'
      ctx.fillRect(x - w / 2 + 4, y + 3, w - 8, 3)
      ctx.font = `800 14px ${FONT}`
      ctx.fillStyle = fg
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(t, x, y + H / 2 - 2)
      return
    }
    case 'eyechart': {
      rr(ctx, x - 16, y - 2, 32, H + 2, 2)
      fs(ctx, '#ffffff', 2)
      sh()
      ctx.fillStyle = INK
      ctx.font = `800 9px ${FONT}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('E', x, y + 6)
      ctx.font = `800 6px ${FONT}`
      ctx.fillText('F P', x, y + 15)
      ctx.fillText('T O Z', x, y + 22)
      return
    }
  }
  sh()
}

function walls(ctx: C) {
  // 1) mặt đứng theo phòng (trừ khe cửa ở tường trên)
  for (const r of ROOMS) {
    const s = styleOf(r)
    const top = r.y - CAP_UP
    const gs = gapsOn(r.y, r.x, r.x + r.w).sort((a, b) => a.x - b.x)
    let cur = r.x
    const pieces: [number, number][] = []
    for (const g of gs) {
      if (g.x > cur) pieces.push([cur, g.x])
      cur = g.x + g.w
    }
    if (cur < r.x + r.w) pieces.push([cur, r.x + r.w])
    for (const [a, b] of pieces) wallpaper(ctx, a, top, b - a, FACE_H, s)
    // bóng mặt tường đổ xuống sàn
    const g = ctx.createLinearGradient(0, r.y + FACE_DOWN, 0, r.y + FACE_DOWN + 14)
    g.addColorStop(0, 'rgba(40,20,30,0.32)')
    g.addColorStop(1, 'rgba(40,20,30,0)')
    ctx.fillStyle = g
    for (const [a, b] of pieces) ctx.fillRect(a, r.y + FACE_DOWN, b - a, 14)
  }
  // 2) đầu tường dọc lộ ra ở khe cửa
  for (const w of WALLS) {
    if (isH(w)) continue
    const bottom = w.y + w.h
    const meets = WALLS.some((o) => o !== w && isH(o) && o.y <= bottom + 2 && o.y + o.h >= bottom - 2 && o.x <= w.x + 2 && o.x + o.w >= w.x + w.w - 2)
    if (meets || bottom >= MAP.h - 40) continue
    const room = ROOMS.find((r) => bottom > r.y && bottom < r.y + r.h && (Math.abs(r.x - (w.x + w.w)) < 4 || Math.abs(r.x + r.w - w.x) < 4))
    wallpaper(ctx, w.x, bottom - CAP_UP, w.w, FACE_H, room ? styleOf(room) : { c: '#d9c7ad', p: 'plain' })
    rr(ctx, w.x, bottom - CAP_UP, w.w, FACE_H, 2)
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.stroke()
    const g = ctx.createLinearGradient(0, bottom + FACE_DOWN, 0, bottom + FACE_DOWN + 14)
    g.addColorStop(0, 'rgba(40,20,30,0.3)')
    g.addColorStop(1, 'rgba(40,20,30,0)')
    ctx.fillStyle = g
    ctx.fillRect(w.x - 2, bottom + FACE_DOWN, w.w + 4, 14)
  }
  // 2b) vách ngang đứng giữa phòng (vách sạp chợ): mặt đứng phía nam
  for (const w of WALLS) {
    if (!isH(w)) continue
    const bottom = w.y + w.h
    const room = ROOMS.find((r) => bottom > r.y + 10 && bottom < r.y + r.h && w.x >= r.x - 30 && w.x + w.w <= r.x + r.w + 30)
    if (!room) continue
    const x0 = Math.max(w.x, room.x)
    const x1 = Math.min(w.x + w.w, room.x + room.w)
    wallpaper(ctx, x0, bottom - CAP_UP, x1 - x0, FACE_H, MAP.id === 'cho' ? PARTITION : styleOf(room))
    rr(ctx, x0, bottom - CAP_UP, x1 - x0, FACE_H, 2)
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.stroke()
    const g = ctx.createLinearGradient(0, bottom + FACE_DOWN, 0, bottom + FACE_DOWN + 16)
    g.addColorStop(0, 'rgba(40,20,30,0.32)')
    g.addColorStop(1, 'rgba(40,20,30,0)')
    ctx.fillStyle = g
    ctx.fillRect(x0, bottom + FACE_DOWN, x1 - x0, 16)
  }
  // 3) đồ treo tường
  for (const [rid, kind, x, extra] of HANGS[MAP.id] ?? []) {
    const r = ROOMS.find((q) => q.id === rid)
    if (!r) continue
    hang(ctx, kind, x, r.y - CAP_UP, extra)
  }
  // 4) cửa sổ trên tường trên (vẽ trên mặt đứng)
  for (const [x, y, w, h] of MAP.windows) {
    if (w <= h) continue
    const top = y + h - CAP_UP + 4
    const fh = FACE_H - 2
    // rèm
    for (const s of [-1, 1]) {
      const cx = s < 0 ? x - 14 : x + w + 2
      rr(ctx, cx, top - 4, 12, fh + 2, 4)
      fs(ctx, '#e8a07a', 2)
      line(ctx, [cx + 4, top, cx + 4, top + fh - 4], 'rgba(150,60,40,0.35)', 1.5)
    }
    rr(ctx, x - 4, top - 4, w + 8, fh + 2, 4)
    fs(ctx, '#f6efe2', 3)
    rr(ctx, x + 2, top, w - 4, fh - 8, 2)
    const g = ctx.createLinearGradient(0, top, 0, top + fh)
    g.addColorStop(0, '#bfe8f6')
    g.addColorStop(1, '#8fd0e8')
    ctx.fillStyle = g
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.beginPath()
    ctx.moveTo(x + 12, top)
    ctx.lineTo(x + 32, top)
    ctx.lineTo(x + 18, top + fh - 8)
    ctx.lineTo(x + 2, top + fh - 8)
    ctx.closePath()
    ctx.fill()
    line(ctx, [x + w / 2, top, x + w / 2, top + fh - 8], '#f6efe2', 4)
    line(ctx, [x + 2, top + (fh - 8) / 2, x + w - 2, top + (fh - 8) / 2], '#f6efe2', 3)
    rr(ctx, x - 8, top + fh - 8, w + 16, 7, 2)
    fs(ctx, '#e8dcc6', 2)
    rr(ctx, x - 4, top - 4, w + 8, fh + 2, 4)
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.stroke()
  }
  // 5) mũ tường: vẽ viền trước, phủ màu sau để chỗ nối không lộ đường
  const capR = (w: Rect) => ({ x: w.x, y: w.y - CAP_UP, w: w.w, h: w.h })
  ctx.fillStyle = INK
  for (const w of WALLS) {
    const c = capR(w)
    rr(ctx, c.x - 2.5, c.y - 2.5, c.w + 5, c.h + 5, 5)
    ctx.fill()
  }
  for (const w of WALLS) {
    const c = capR(w)
    rr(ctx, c.x, c.y, c.w, c.h, 3)
    ctx.fillStyle = CAP
    ctx.fill()
  }
  // vân mũ tường + mép sáng
  for (const w of WALLS) {
    const c = capR(w)
    ctx.save()
    rr(ctx, c.x, c.y, c.w, c.h, 3)
    ctx.clip()
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    if (isH(w)) for (let xx = c.x; xx < c.x + c.w; xx += 36) ctx.fillRect(xx, c.y, 18, c.h)
    else for (let yy = c.y; yy < c.y + c.h; yy += 36) ctx.fillRect(c.x, yy, c.w, 18)
    ctx.fillStyle = CAP_HI
    if (isH(w)) ctx.fillRect(c.x, c.y + c.h - 4, c.w, 3)
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.fillRect(c.x + 3, c.y + 3, c.w - 6, 3)
    ctx.restore()
  }
  // 6) khung cửa: hai cột gỗ hai bên khe cửa ngang, ngưỡng cửa
  for (const g of MAP.doorGaps) {
    if (g.w > g.h) {
      for (const px of [g.x - 4, g.x + g.w - 6]) {
        rr(ctx, px, g.y - CAP_UP, 10, g.h + FACE_H, 3)
        fs(ctx, '#8a5a3a', 2.5)
        line(ctx, [px + 3, g.y - CAP_UP + 4, px + 3, g.y + g.h + FACE_DOWN - 4], 'rgba(255,220,170,0.4)', 2)
      }
    }
  }
  // cửa sổ tường dọc (trên mũ tường)
  for (const [x, y, w, h] of MAP.windows) {
    if (w > h) continue
    const yy = y - CAP_UP
    rr(ctx, x - 2, yy - 2, w + 4, h + 4, 3)
    fs(ctx, '#f6efe2', 3)
    rr(ctx, x + 3, yy + 3, w - 6, h - 6, 2)
    const g = ctx.createLinearGradient(x, 0, x + w, 0)
    g.addColorStop(0, '#bfe8f6')
    g.addColorStop(1, '#8fd0e8')
    ctx.fillStyle = g
    ctx.fill()
    line(ctx, [x + 3, yy + h / 2, x + w - 3, yy + h / 2], '#f6efe2', 3)
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.fillRect(x + 6, yy + 8, 3, h * 0.3)
  }
  // 7) cầu dao gắn tường nhà kho
  const bx = BREAKER.x
  const by = MAP.breakerWallY - 6
  ctx.save()
  ctx.shadowColor = 'rgba(30,15,20,0.4)'
  ctx.shadowBlur = 4
  ctx.shadowOffsetY = 4
  rr(ctx, bx - 26, by - 10, 52, 40, 5)
  ctx.fillStyle = '#9aa3a8'
  ctx.fill()
  ctx.restore()
  rr(ctx, bx - 26, by - 10, 52, 40, 5)
  fs(ctx, '#9aa3a8', 3)
  rr(ctx, bx - 18, by - 3, 36, 26, 3)
  fs(ctx, '#5f686d', 2)
  ctx.fillStyle = '#ffd25e'
  ctx.beginPath()
  ctx.moveTo(bx + 3, by)
  ctx.lineTo(bx - 7, by + 12)
  ctx.lineTo(bx, by + 12)
  ctx.lineTo(bx - 3, by + 21)
  ctx.lineTo(bx + 8, by + 9)
  ctx.lineTo(bx + 1, by + 9)
  ctx.closePath()
  ctx.fill()
  line(ctx, [bx + 26, by + 6, bx + 60, by + 6], '#3d3542', 3)
}

/** ngưỡng cửa trong khe (vẽ trước tường) */
function thresholds(ctx: C) {
  for (const g of MAP.doorGaps) {
    const h = g.w > g.h
    const r1 = h ? ROOMS.find((r) => Math.abs(r.y - (g.y + g.h)) < 3 && g.x + g.w / 2 > r.x && g.x + g.w / 2 < r.x + r.w) : ROOMS.find((r) => Math.abs(r.x - (g.x + g.w)) < 3 && g.y + g.h / 2 > r.y && g.y + g.h / 2 < r.y + r.h)
    paintFloor(ctx, g, r1?.floor ?? 'wood', () => 0.5)
    ctx.fillStyle = '#b98454'
    if (h) {
      rr(ctx, g.x, g.y + 4, g.w, g.h - 8, 3)
    } else rr(ctx, g.x + 4, g.y, g.w - 8, g.h, 3)
    fs(ctx, '#c9935e', 2.5)
    ctx.fillStyle = 'rgba(255,240,210,0.35)'
    if (h) ctx.fillRect(g.x + 2, g.y + 7, g.w - 4, 3)
    else ctx.fillRect(g.x + 7, g.y + 2, 3, g.h - 4)
  }
}

/* ===================== NHÃN PHÒNG ===================== */

function labels(ctx: C) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `800 23px ${FONT}`
  for (const r of ROOMS) {
    const x = r.label?.x ?? r.x + r.w / 2
    const y = r.label?.y ?? r.y + r.h - 30
    const text = r.name.toUpperCase()
    ctx.save()
    ;(ctx as C & { letterSpacing?: string }).letterSpacing = '2px'
    const w = ctx.measureText(text).width + 34
    ctx.shadowColor = 'rgba(20,10,15,0.35)'
    ctx.shadowBlur = 4
    ctx.shadowOffsetY = 2
    rr(ctx, x - w / 2, y - 17, w, 34, 17)
    ctx.fillStyle = 'rgba(36,24,34,0.5)'
    ctx.fill()
    ctx.restore()
    ctx.save()
    ;(ctx as C & { letterSpacing?: string }).letterSpacing = '2px'
    rr(ctx, x - w / 2, y - 17, w, 34, 17)
    ctx.strokeStyle = 'rgba(255,240,215,0.35)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = 'rgba(255,246,226,0.95)'
    ctx.fillText(text, x + 1, y + 1)
    ctx.restore()
  }
}

/* ===================== GHÉP ===================== */

export function paintWorld(ctx: C, W: number, H: number, R: () => number) {
  ctx.fillStyle = mix(CAP, '#000000', 0.25)
  ctx.fillRect(0, 0, W, H)
  for (const r of ROOMS) paintFloor(ctx, r, r.floor, R)
  thresholds(ctx)
  windowLight(ctx)
  if (MAP.id === 'truong') schoolDecor(ctx, R)
  else if (MAP.id === 'cho') marketDecor(ctx, R)
  else houseDecor(ctx, R)
  for (const r of ROOMS) roomShade(ctx, r)
  holes(ctx, R)
  nestsAndSpots(ctx)
  labels(ctx)
  walls(ctx)
}
