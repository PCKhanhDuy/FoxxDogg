import type { CanopyKind, Circle, CircleKind } from '../maps/kit'
import { drawMarketCircle } from './market'
import { INK, circle, dk, ell, fs, line, lt, rgba, rr, shine, softShadow, rng, type C } from './paint'

/* Đồ tròn (chặn đường theo hình tròn) + tán cây. */

export function drawCircleProp(ctx: C, c: Circle & { kind: CircleKind }, R: () => number, mapId: string) {
  if (drawMarketCircle(ctx, c, R)) return
  const { x, y, r } = c
  const ground = (k = 1) => softShadow(ctx, () => ell(ctx, x + 3, y + 4, r * 1.05 * k, r * 0.55 * k), 8, 0.38)
  switch (c.kind) {
    case 'pot': {
      ground()
      // chậu đất nung có vành
      const top = y - 22
      ctx.beginPath()
      ctx.moveTo(x - r * 0.85, top)
      ctx.lineTo(x + r * 0.85, top)
      ctx.lineTo(x + r * 0.62, y + 4)
      ctx.quadraticCurveTo(x, y + 9, x - r * 0.62, y + 4)
      ctx.closePath()
      fs(ctx, '#c9683a')
      ctx.save()
      ctx.clip()
      ctx.fillStyle = 'rgba(120,40,20,0.3)'
      ctx.fillRect(x + r * 0.2, top, r, 40)
      ctx.restore()
      rr(ctx, x - r, top - 7, r * 2, 10, 4)
      fs(ctx, '#d97a48')
      // tán lá (cau cảnh)
      const leaves = 9
      for (let k = 0; k < leaves; k++) {
        const a = -Math.PI / 2 + (k - (leaves - 1) / 2) * 0.36
        const len = 26 + (k % 3) * 6
        ctx.save()
        ctx.translate(x, top - 6)
        ctx.rotate(a + Math.PI / 2)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(-9, -len * 0.5, 0, -len)
        ctx.quadraticCurveTo(9, -len * 0.5, 0, 0)
        fs(ctx, k % 2 ? '#4f9a3a' : '#6fb84a', 2)
        line(ctx, [0, -3, 0, -len + 4], 'rgba(30,70,20,0.45)', 1.2)
        ctx.restore()
      }
      return
    }
    case 'trunk': {
      ground(1.2)
      // gốc cây có rễ xòe + vỏ
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + 0.4
        ctx.beginPath()
        ctx.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.4)
        ctx.quadraticCurveTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 0.8 + 4, x + Math.cos(a + 0.15) * r * 1.45, y + Math.sin(a + 0.15) * r * 0.9 + 6)
        ctx.strokeStyle = INK
        ctx.lineWidth = 11
        ctx.lineCap = 'round'
        ctx.stroke()
        ctx.strokeStyle = '#7a4f2c'
        ctx.lineWidth = 7
        ctx.stroke()
      }
      const top = y - 70
      rr(ctx, x - r * 0.8, top, r * 1.6, 70 + r * 0.3, r * 0.5)
      fs(ctx, '#80522e')
      ctx.save()
      rr(ctx, x - r * 0.8, top, r * 1.6, 70 + r * 0.3, r * 0.5)
      ctx.clip()
      ctx.fillStyle = 'rgba(40,20,10,0.25)'
      ctx.fillRect(x + r * 0.2, top, r, 100)
      ctx.fillStyle = 'rgba(255,220,180,0.15)'
      ctx.fillRect(x - r * 0.8, top, r * 0.35, 100)
      for (let k = 0; k < 6; k++) {
        const bx = x - r * 0.6 + R() * r * 1.2
        line(ctx, [bx, top + 8 + R() * 30, bx + (R() - 0.5) * 4, top + 30 + R() * 40], 'rgba(50,25,10,0.45)', 2)
      }
      ctx.restore()
      return
    }
    case 'tank': {
      ground(1.1)
      // bồn nước inox đứng
      const h = 64
      rr(ctx, x - r, y - h, r * 2, h, 10)
      fs(ctx, '#c9d4da')
      ctx.save()
      rr(ctx, x - r, y - h, r * 2, h, 10)
      ctx.clip()
      const g = ctx.createLinearGradient(x - r, 0, x + r, 0)
      g.addColorStop(0, 'rgba(255,255,255,0.0)')
      g.addColorStop(0.25, 'rgba(255,255,255,0.55)')
      g.addColorStop(0.45, 'rgba(255,255,255,0)')
      g.addColorStop(1, 'rgba(60,80,90,0.3)')
      ctx.fillStyle = g
      ctx.fillRect(x - r, y - h, r * 2, h)
      ctx.restore()
      for (const yy of [y - h * 0.35, y - h * 0.7]) line(ctx, [x - r + 2, yy, x + r - 2, yy], rgba(dk('#c9d4da', 0.4), 0.7), 2)
      ell(ctx, x, y - h, r, r * 0.4)
      fs(ctx, '#e3eaee')
      ell(ctx, x, y - h - 2, r * 0.4, r * 0.18)
      fs(ctx, '#aab6bc', 2)
      line(ctx, [x + r - 4, y - 10, x + r + 14, y - 4], INK, 5)
      line(ctx, [x + r - 4, y - 10, x + r + 14, y - 4], '#d6dde0', 2.5)
      return
    }
    case 'basket': {
      ground()
      ell(ctx, x, y - 6, r, r * 0.75)
      fs(ctx, '#d4a465')
      ctx.save()
      ell(ctx, x, y - 6, r, r * 0.75)
      ctx.clip()
      for (let k = -r; k < r; k += 7) line(ctx, [x + k, y - 6 - r, x + k + 4, y + r], 'rgba(120,80,40,0.45)', 2)
      for (let k = -r; k < r; k += 8) line(ctx, [x - r, y - 6 + k, x + r, y - 6 + k], 'rgba(255,230,190,0.35)', 1.5)
      ctx.restore()
      ell(ctx, x, y - 12, r * 0.78, r * 0.52)
      fs(ctx, '#a87b42', 2)
      if (mapId === 'cho') {
        // thúng trái cây chợ: cam, quýt, chanh
        const cols = x % 3 < 1 ? ['#f2a03a', '#ee8a2a'] : x % 3 < 2 ? ['#9ad04a', '#7cc04a'] : ['#f2c14e', '#e8b04a']
        for (let k = 0; k < 7; k++) {
          const fx = x - 10 + (k % 3) * 10 + (k > 5 ? 5 : 0)
          const fy = y - 14 + Math.floor(k / 3) * 6 - (k > 5 ? 10 : 0)
          circle(ctx, fx, fy, 6)
          fs(ctx, cols[k % 2], 1.5)
          circle(ctx, fx - 2, fy - 2, 2)
          ctx.fillStyle = 'rgba(255,255,255,0.5)'
          ctx.fill()
        }
        return
      }
      for (let k = 0; k < 5; k++) {
        ell(ctx, x - 12 + (k % 3) * 12, y - 16 + Math.floor(k / 3) * 8, 10, 6, R() * 3)
        fs(ctx, ['#e0644c', '#4d8cc4', '#ffffff', '#f2b632', '#2fa79a'][k], 1.6)
      }
      return
    }
    case 'flag': {
      // bệ cờ 2 bậc + cột + cờ đỏ sao vàng
      softShadow(ctx, () => rr(ctx, x - r - 22, y - 14, r * 2 + 48, 40, 8), 10, 0.36)
      rr(ctx, x - r - 20, y - 16, r * 2 + 40, 32, 6)
      fs(ctx, '#c9c2b6', 3)
      rr(ctx, x - r - 20, y + 4, r * 2 + 40, 14, 6)
      fs(ctx, '#a99f92', 3)
      rr(ctx, x - r - 6, y - 30, r * 2 + 12, 24, 5)
      fs(ctx, '#ddd6ca', 3)
      rr(ctx, x - r - 6, y - 14, r * 2 + 12, 10, 4)
      fs(ctx, '#b9b0a2', 2.5)
      rr(ctx, x - 4, y - 260, 8, 240, 4)
      fs(ctx, '#e3e8ea', 2.5)
      line(ctx, [x - 1, y - 255, x - 1, y - 30], 'rgba(255,255,255,0.8)', 1.5)
      line(ctx, [x + 5, y - 252, x + 5, y - 40], 'rgba(255,255,255,0.7)', 1.2)
      circle(ctx, x, y - 264, 7)
      fs(ctx, '#f2c14e', 2.5)
      ctx.beginPath()
      ctx.moveTo(x + 4, y - 254)
      ctx.bezierCurveTo(x + 34, y - 266, x + 60, y - 242, x + 92, y - 252)
      ctx.lineTo(x + 92, y - 196)
      ctx.bezierCurveTo(x + 60, y - 186, x + 34, y - 210, x + 4, y - 198)
      ctx.closePath()
      fs(ctx, '#da251d', 3)
      ctx.save()
      ctx.clip()
      ctx.fillStyle = 'rgba(120,0,0,0.25)'
      ctx.beginPath()
      ctx.ellipse(x + 60, y - 222, 12, 40, 0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      const sx = x + 46
      const sy = y - 225
      ctx.beginPath()
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5
        const rad = k % 2 ? 6 : 15
        ctx.lineTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad)
      }
      ctx.closePath()
      ctx.fillStyle = '#ffde00'
      ctx.fill()
      // dây kéo cờ
      line(ctx, [x + 6, y - 250, x + 10, y - 40], 'rgba(255,255,255,0.7)', 1.2)
      return
    }
    case 'vase': {
      ground(0.9)
      // lục bình men xanh trắng
      ctx.beginPath()
      ctx.moveTo(x - 9, y - 66)
      ctx.quadraticCurveTo(x - 6, y - 52, x - r, y - 36)
      ctx.quadraticCurveTo(x - r - 4, y - 4, x - 10, y + 2)
      ctx.lineTo(x + 10, y + 2)
      ctx.quadraticCurveTo(x + r + 4, y - 4, x + r, y - 36)
      ctx.quadraticCurveTo(x + 6, y - 52, x + 9, y - 66)
      ctx.closePath()
      fs(ctx, '#f2f5f7')
      ctx.save()
      ctx.clip()
      ctx.strokeStyle = '#2f5fa8'
      ctx.lineWidth = 2.5
      for (const yy of [y - 46, y - 8]) line(ctx, [x - r - 4, yy, x + r + 4, yy], '#2f5fa8', 3)
      ctx.beginPath()
      ctx.moveTo(x - 12, y - 30)
      ctx.bezierCurveTo(x - 4, y - 40, x + 4, y - 18, x + 12, y - 28)
      ctx.stroke()
      circle(ctx, x - 6, y - 22, 4)
      ctx.stroke()
      ctx.fillStyle = 'rgba(60,90,130,0.18)'
      ctx.fillRect(x + 4, y - 70, r, 80)
      ctx.restore()
      ell(ctx, x, y - 66, 10, 4)
      fs(ctx, '#e3eaee', 2.5)
      shine(ctx, x - r + 6, y - 38, 4, 18, 0.7)
      return
    }
    case 'well': {
      ground(1.1)
      // giếng gạch tròn + nắp gỗ + ròng rọc
      const h = 30
      rr(ctx, x - r, y - h, r * 2, h, r * 0.5)
      fs(ctx, '#b4573e')
      ctx.save()
      rr(ctx, x - r, y - h, r * 2, h, r * 0.5)
      ctx.clip()
      for (let yy = y - h; yy < y; yy += 9) {
        line(ctx, [x - r, yy, x + r, yy], 'rgba(255,220,200,0.35)', 1.5)
        for (let xx = x - r + ((yy / 9) % 2) * 9; xx < x + r; xx += 18) line(ctx, [xx, yy, xx, yy + 9], 'rgba(80,25,15,0.4)', 1.5)
      }
      ctx.fillStyle = 'rgba(60,20,10,0.25)'
      ctx.fillRect(x + r * 0.3, y - h, r, h)
      ctx.restore()
      ell(ctx, x, y - h, r, r * 0.55)
      fs(ctx, '#c8694c')
      ell(ctx, x, y - h, r - 8, r * 0.55 - 6)
      ctx.fillStyle = '#1d2a33'
      ctx.fill()
      ell(ctx, x - 4, y - h + 2, r * 0.4, r * 0.18)
      ctx.fillStyle = 'rgba(120,180,210,0.45)'
      ctx.fill()
      // nắp gỗ nửa
      ctx.beginPath()
      ctx.ellipse(x, y - h, r - 4, r * 0.55 - 3, 0, Math.PI * 0.05, Math.PI * 0.95)
      ctx.closePath()
      fs(ctx, '#a8744a', 2.5)
      for (let k = -2; k <= 2; k++) line(ctx, [x + k * 9, y - h + 2, x + k * 9, y - h + r * 0.45], 'rgba(70,40,20,0.5)', 1.5)
      // giá ròng rọc
      for (const s of [-1, 1]) {
        rr(ctx, x + s * (r - 6) - 4, y - h - 58, 8, 58, 3)
        fs(ctx, '#7a4f2c', 2.5)
      }
      rr(ctx, x - r, y - h - 64, r * 2, 10, 4)
      fs(ctx, '#8a5a3a', 2.5)
      line(ctx, [x, y - h - 54, x, y - h - 20], INK, 2)
      rr(ctx, x - 9, y - h - 22, 18, 16, 4)
      fs(ctx, '#9aa3a8', 2)
      return
    }
    case 'chum': {
      ground()
      // chum sành
      ctx.beginPath()
      ctx.moveTo(x - r * 0.5, y - r * 1.9)
      ctx.quadraticCurveTo(x - r * 1.25, y - r * 1.4, x - r * 1.05, y - r * 0.5)
      ctx.quadraticCurveTo(x - r * 0.8, y + 4, x, y + 4)
      ctx.quadraticCurveTo(x + r * 0.8, y + 4, x + r * 1.05, y - r * 0.5)
      ctx.quadraticCurveTo(x + r * 1.25, y - r * 1.4, x + r * 0.5, y - r * 1.9)
      ctx.closePath()
      fs(ctx, '#8a5232')
      ctx.save()
      ctx.clip()
      ctx.fillStyle = 'rgba(40,15,5,0.3)'
      ctx.fillRect(x + r * 0.2, y - r * 2, r * 1.2, r * 2.2)
      line(ctx, [x - r * 1.2, y - r * 1.2, x + r * 1.2, y - r * 1.2], 'rgba(255,200,150,0.35)', 2)
      ctx.restore()
      shine(ctx, x - r * 0.8, y - r * 1.35, 5, r * 0.8, 0.45)
      ell(ctx, x, y - r * 1.9, r * 0.62, r * 0.25)
      fs(ctx, '#6b3a22', 2.5)
      // nắp + gáo dừa
      ell(ctx, x, y - r * 1.95, r * 0.66, r * 0.28)
      fs(ctx, '#b07a4a', 2.5)
      ell(ctx, x + 4, y - r * 2, 8, 5)
      fs(ctx, '#6b4a2b', 2)
      line(ctx, [x + 8, y - r * 2, x + r * 0.9, y - r * 2.3], '#8a5a3a', 3)
      return
    }
    case 'tires': {
      ground(1.1)
      for (let k = 0; k < 3; k++) {
        const ty = y - k * 14
        ell(ctx, x, ty, r, r * 0.5)
        fs(ctx, '#2f2a33')
        rr(ctx, x - r, ty - 14, r * 2, 14, 0)
        ctx.fillStyle = '#2f2a33'
        ctx.fill()
        line(ctx, [x - r, ty - 14, x - r, ty], INK, 3)
        line(ctx, [x + r, ty - 14, x + r, ty], INK, 3)
        ell(ctx, x, ty - 14, r, r * 0.5)
        fs(ctx, '#3d3542')
        ell(ctx, x, ty - 14, r * 0.45, r * 0.22)
        fs(ctx, '#1d1a20', 2)
        for (let s = 0; s < 8; s++) {
          const a = (s / 8) * Math.PI * 2
          line(ctx, [x + Math.cos(a) * r * 0.6, ty - 14 + Math.sin(a) * r * 0.3, x + Math.cos(a) * r * 0.9, ty - 14 + Math.sin(a) * r * 0.45], '#55505c', 2)
        }
      }
      return
    }
    case 'bin': {
      ground(0.9)
      const col = mapId === 'truong' ? '#2fa79a' : '#5f8f7a'
      rr(ctx, x - r * 0.85, y - 34, r * 1.7, 36, 5)
      fs(ctx, col)
      for (let k = 1; k < 4; k++) line(ctx, [x - r * 0.85 + k * (r * 0.425), y - 30, x - r * 0.85 + k * (r * 0.425), y - 2], rgba(dk(col, 0.4), 0.6), 2)
      ell(ctx, x, y - 36, r, r * 0.42)
      fs(ctx, lt(col, 0.15))
      rr(ctx, x - 7, y - 42, 14, 5, 2)
      fs(ctx, dk(col, 0.2), 2)
      return
    }
    case 'globe': {
      ground(0.8)
      ell(ctx, x, y - 2, 12, 5)
      fs(ctx, '#8a5a3a', 2.5)
      line(ctx, [x, y - 4, x, y - 18], INK, 4)
      circle(ctx, x, y - 34, r * 0.9)
      fs(ctx, '#6fb5e0')
      ctx.save()
      circle(ctx, x, y - 34, r * 0.9)
      ctx.clip()
      ell(ctx, x - 6, y - 40, 8, 6, 0.5)
      ctx.fillStyle = '#7cc04a'
      ctx.fill()
      ell(ctx, x + 8, y - 28, 6, 8, 0.2)
      ctx.fill()
      ctx.restore()
      ctx.beginPath()
      ctx.arc(x, y - 34, r * 0.9 + 4, Math.PI * 0.6, Math.PI * 1.6)
      ctx.strokeStyle = '#e3b04a'
      ctx.lineWidth = 3
      ctx.stroke()
      shine(ctx, x - 8, y - 44, 6, 6, 0.6)
      return
    }
    case 'planter': {
      ground()
      rr(ctx, x - r, y - 26, r * 2, 28, 4)
      fs(ctx, '#b4573e')
      ctx.save()
      rr(ctx, x - r, y - 26, r * 2, 28, 4)
      ctx.clip()
      for (let yy = y - 26; yy < y + 2; yy += 9) line(ctx, [x - r, yy, x + r, yy], 'rgba(255,220,200,0.3)', 1.5)
      ctx.restore()
      ell(ctx, x, y - 26, r, r * 0.45)
      fs(ctx, '#6b4a2b')
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2
        circle(ctx, x + Math.cos(a) * r * 0.45, y - 36 + Math.sin(a) * r * 0.25, r * 0.42)
        fs(ctx, k % 2 ? '#4f9a3a' : '#6fb84a', 2)
      }
      circle(ctx, x, y - 42, r * 0.45)
      fs(ctx, '#7cc04a', 2)
      for (let k = 0; k < 4; k++) {
        circle(ctx, x - 8 + (k % 2) * 14, y - 44 + Math.floor(k / 2) * 10, 3)
        fs(ctx, '#f08fb0', 1.2)
      }
      return
    }
    case 'post': {
      ground(1.4)
      rr(ctx, x - 5, y - 78, 10, 80, 3)
      fs(ctx, '#8a5a3a', 2.5)
      line(ctx, [x - 1, y - 74, x - 1, y - 4], 'rgba(255,220,170,0.4)', 2)
      return
    }
    case 'scale': {
      ground()
      rr(ctx, x - r, y - 10, r * 2, 14, 4)
      fs(ctx, '#e6e9eb')
      rr(ctx, x - r + 4, y - 22, r * 2 - 8, 14, 3)
      fs(ctx, '#f6f8f8', 2.5)
      rr(ctx, x - 3, y - 86, 6, 70, 2)
      fs(ctx, '#c7ced2', 2)
      for (let k = 0; k < 6; k++) line(ctx, [x - 2, y - 80 + k * 10, x + 2, y - 80 + k * 10], INK, 1)
      rr(ctx, x - 10, y - 92, 20, 8, 2)
      fs(ctx, '#3d3542', 2)
      circle(ctx, x, y - 16, 4)
      fs(ctx, '#e0644c', 1.5)
      return
    }
    case 'guitar': {
      ground(0.8)
      line(ctx, [x - 8, y, x, y - 20], INK, 3)
      line(ctx, [x + 8, y, x, y - 20], INK, 3)
      ell(ctx, x, y - 18, r * 0.95, r * 0.75)
      fs(ctx, '#d9853f')
      ell(ctx, x, y - 34, r * 0.72, r * 0.58)
      fs(ctx, '#d9853f')
      circle(ctx, x, y - 26, 4.5)
      ctx.fillStyle = INK
      ctx.fill()
      rr(ctx, x - 3, y - 74, 6, 42, 2)
      fs(ctx, '#6b3a22', 2)
      rr(ctx, x - 5, y - 82, 10, 10, 2)
      fs(ctx, '#3a2418', 1.5)
      for (let k = -1; k <= 1; k++) line(ctx, [x + k * 1.6, y - 74, x + k * 1.6, y - 14], 'rgba(255,255,255,0.7)', 0.8)
      return
    }
  }
}

/* ---------- Tán cây ---------- */

export function paintCanopy(r: number, mapId: string, kind: CanopyKind = 'cay'): HTMLCanvasElement {
  if (kind === 'du') return paintUmbrella(r)
  const pad = 26
  const c = document.createElement('canvas')
  c.width = c.height = (r + pad) * 2
  const ctx = c.getContext('2d')!
  const R = rng(r * 7 + (mapId === 'truong' ? 3 : 0) + (kind === 'da' ? 5 : 0))
  const cx = r + pad
  const school = mapId === 'truong'
  const banyan = kind === 'da'
  const blobs: [number, number, number][] = []
  for (let i = 0; i < 18; i++) {
    const a = R() * Math.PI * 2
    const d = Math.sqrt(R()) * r * 0.6
    blobs.push([cx + Math.cos(a) * d, cx + Math.sin(a) * d * 0.92, r * (0.3 + R() * 0.2)])
  }
  // viền ngoài
  ctx.fillStyle = INK
  for (const [x, y, rr2] of blobs) {
    circle(ctx, x, y, rr2 + 3.5)
    ctx.fill()
  }
  const base = banyan ? '#3f7f3c' : school ? '#4f9a46' : '#4c9a42'
  const mid = banyan ? '#529a48' : school ? '#66b45a' : '#62b254'
  const hi = banyan ? '#7cbc5e' : school ? '#8fd06e' : '#88cc66'
  for (const [x, y, rr2] of blobs) {
    circle(ctx, x, y, rr2)
    ctx.fillStyle = base
    ctx.fill()
  }
  // bóng phía dưới-phải từng chùm
  for (const [x, y, rr2] of blobs) {
    circle(ctx, x - rr2 * 0.18, y - rr2 * 0.2, rr2 * 0.78)
    ctx.fillStyle = mid
    ctx.fill()
  }
  for (const [x, y, rr2] of blobs) {
    circle(ctx, x - rr2 * 0.35, y - rr2 * 0.38, rr2 * 0.4)
    ctx.fillStyle = hi
    ctx.fill()
  }
  // vệt lá nhỏ
  ctx.strokeStyle = 'rgba(30,70,25,0.35)'
  ctx.lineWidth = 2
  for (let i = 0; i < 40; i++) {
    const a = R() * Math.PI * 2
    const d = R() * r * 0.8
    const x = cx + Math.cos(a) * d
    const y = cx + Math.sin(a) * d
    ctx.beginPath()
    ctx.arc(x, y, 5, 0.3, 2.2)
    ctx.stroke()
  }
  if (banyan) {
    // cây đa: lá nhỏ dày, trái đa đỏ, ánh hoàng hôn rọi mép tây
    for (let i = 0; i < 70; i++) {
      const a = R() * Math.PI * 2
      const d = Math.sqrt(R()) * r * 0.8
      ell(ctx, cx + Math.cos(a) * d, cx + Math.sin(a) * d, 5, 3, R() * 3)
      ctx.fillStyle = R() < 0.5 ? 'rgba(160,210,110,0.6)' : 'rgba(30,70,30,0.35)'
      ctx.fill()
    }
    for (let i = 0; i < 26; i++) {
      const a = R() * Math.PI * 2
      const d = R() * r * 0.75
      circle(ctx, cx + Math.cos(a) * d, cx + Math.sin(a) * d, 3.2)
      fs(ctx, i % 3 ? '#d9542e' : '#f2a03a', 1.2)
    }
    const g = ctx.createLinearGradient(0, 0, c.width, c.height)
    g.addColorStop(0, 'rgba(255,190,110,0.22)')
    g.addColorStop(0.5, 'rgba(255,190,110,0)')
    ctx.globalCompositeOperation = 'source-atop'
    ctx.fillStyle = g
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.globalCompositeOperation = 'source-over'
  } else if (school) {
    // lá bàng đỏ vàng điểm xuyết
    for (let i = 0; i < 14; i++) {
      const a = R() * Math.PI * 2
      const d = R() * r * 0.75
      ell(ctx, cx + Math.cos(a) * d, cx + Math.sin(a) * d, 9, 6, R() * 3)
      fs(ctx, ['#e0644c', '#f2b632', '#d9853f'][i % 3], 2)
    }
  } else {
    // trái xoài
    for (let i = 0; i < 8; i++) {
      const a = R() * Math.PI * 2
      const d = R() * r * 0.65
      const x = cx + Math.cos(a) * d
      const y = cx + Math.sin(a) * d
      line(ctx, [x, y - 10, x - 2, y - 16], '#4f7a2a', 2)
      ell(ctx, x, y, 7, 10, 0.4)
      fs(ctx, '#f2c14e', 2)
      ell(ctx, x - 2, y - 3, 2.5, 4, 0.4)
      ctx.fillStyle = 'rgba(255,255,255,0.5)'
      ctx.fill()
    }
  }
  return c
}

/** dù bạt che sạp chợ nhìn từ trên: 8 múi xen màu, mép lượn, chóp giữa */
function paintUmbrella(r: number): HTMLCanvasElement {
  const pad = 26
  const c = document.createElement('canvas')
  c.width = c.height = (r + pad) * 2
  const ctx = c.getContext('2d')!
  ctx.lineJoin = 'round'
  const cx = r + pad
  const n = 10
  // màu theo bán kính để mỗi cây dù một màu (r % 3)
  const pal = [['#2f6fb5', '#f6efe2'], ['#2fa79a', '#f6efe2'], ['#e8a030', '#f6efe2']][r % 3]
  const edge = (k: number) => (k / n) * Math.PI * 2 - Math.PI / 2
  const shape = () => {
    ctx.beginPath()
    for (let k = 0; k < n; k++) {
      const a0 = edge(k)
      const a1 = edge(k + 1)
      const am = (a0 + a1) / 2
      if (k === 0) ctx.moveTo(cx + Math.cos(a0) * r, cx + Math.sin(a0) * r)
      ctx.quadraticCurveTo(cx + Math.cos(am) * r * 0.9, cx + Math.sin(am) * r * 0.9, cx + Math.cos(a1) * r, cx + Math.sin(a1) * r)
    }
    ctx.closePath()
  }
  // viền
  shape()
  ctx.lineWidth = 7
  ctx.strokeStyle = INK
  ctx.stroke()
  for (let k = 0; k < n; k++) {
    const a0 = edge(k)
    const a1 = edge(k + 1)
    const am = (a0 + a1) / 2
    ctx.beginPath()
    ctx.moveTo(cx, cx)
    ctx.lineTo(cx + Math.cos(a0) * r, cx + Math.sin(a0) * r)
    ctx.quadraticCurveTo(cx + Math.cos(am) * r * 0.9, cx + Math.sin(am) * r * 0.9, cx + Math.cos(a1) * r, cx + Math.sin(a1) * r)
    ctx.closePath()
    ctx.fillStyle = pal[k % 2]
    ctx.fill()
    // nửa múi tối (nếp vải)
    ctx.beginPath()
    ctx.moveTo(cx, cx)
    ctx.lineTo(cx + Math.cos(am) * r * 0.9, cx + Math.sin(am) * r * 0.9)
    ctx.quadraticCurveTo(cx + Math.cos((am + a1) / 2) * r * 0.97, cx + Math.sin((am + a1) / 2) * r * 0.97, cx + Math.cos(a1) * r, cx + Math.sin(a1) * r)
    ctx.closePath()
    ctx.fillStyle = 'rgba(40,20,30,0.12)'
    ctx.fill()
  }
  // sáng phía tây bắc, tối phía đông nam
  ctx.save()
  shape()
  ctx.clip()
  const g = ctx.createLinearGradient(cx - r, cx - r, cx + r, cx + r)
  g.addColorStop(0, 'rgba(255,240,210,0.25)')
  g.addColorStop(0.55, 'rgba(255,240,210,0)')
  g.addColorStop(1, 'rgba(40,20,30,0.25)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.restore()
  // gân
  for (let k = 0; k < n; k++) {
    const a = edge(k)
    line(ctx, [cx, cx, cx + Math.cos(a) * r, cx + Math.sin(a) * r], 'rgba(58,36,24,0.55)', 1.6)
  }
  shape()
  ctx.lineWidth = 2.5
  ctx.strokeStyle = INK
  ctx.stroke()
  // diềm tua
  for (let k = 0; k < n; k++) {
    const a = edge(k)
    circle(ctx, cx + Math.cos(a) * r, cx + Math.sin(a) * r, 3)
    fs(ctx, '#f2b632', 1.4)
  }
  circle(ctx, cx, cx, 7)
  fs(ctx, '#e8dcc6', 2.5)
  circle(ctx, cx - 2, cx - 2, 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  return c
}
