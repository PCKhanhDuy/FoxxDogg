import { CIRCLES, MAP, PROPS, WORLD_H, WORLD_W, roomAt, type CanopyKind } from './map'
import { rng, type C } from './art/paint'
import { paintWorld, CAP_UP } from './art/world'
import { drawProp } from './art/props'
import { drawCircleProp, paintCanopy } from './art/round'

/* Đồ hoạ bản đồ: sàn + tường + thảm vẽ một lần vào nền (art/world.ts);
   đồ đạc vẽ thành từng ảnh nhỏ để xếp trước–sau với nhân vật (art/props.ts, art/round.ts). */

export function renderHouse(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = WORLD_W
  c.height = WORLD_H
  const ctx = c.getContext('2d')!
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  paintWorld(ctx, WORLD_W, WORLD_H, rng(11))
  return c
}

export interface PropSprite {
  img: HTMLCanvasElement
  x: number
  y: number
  /** mép dưới chân — dùng để xếp trước sau */
  sortY: number
}

/** cắt bỏ viền trong suốt để ảnh đồ đạc nhỏ gọn (đỡ tốn bộ nhớ, vẽ nhanh hơn) */
function trim(c: HTMLCanvasElement) {
  const { width: w, height: h } = c
  let data: Uint8ClampedArray
  try {
    data = c.getContext('2d')!.getImageData(0, 0, w, h).data
  } catch {
    return { img: c, dx: 0, dy: 0 }
  }
  let x0 = w
  let y0 = h
  let x1 = -1
  let y1 = -1
  for (let y = 0; y < h; y++) {
    const row = y * w * 4
    for (let x = 0; x < w; x++) {
      if (data[row + x * 4 + 3] > 2) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
    }
  }
  if (x1 < 0) return null
  const out = document.createElement('canvas')
  out.width = x1 - x0 + 1
  out.height = y1 - y0 + 1
  out.getContext('2d')!.drawImage(c, -x0, -y0)
  return { img: out, dx: x0, dy: y0 }
}

export function buildProps(): PropSprite[] {
  const R = rng(23)
  const out: PropSprite[] = []
  const pad = 70
  const make = (x: number, y: number, w: number, h: number, sortY: number, draw: (ctx: C) => void, free = false) => {
    const c = document.createElement('canvas')
    c.width = Math.ceil(w + pad * 2)
    c.height = Math.ceil(h + pad * 2)
    const ctx = c.getContext('2d')!
    ctx.translate(pad - x, pad - y)
    // không cho đồ đạc lấn qua tường sang phòng khác (được phép đè lên mũ tường phía sau)
    const room = roomAt(x + w / 2, sortY - 10)
    if (room && !free) {
      const up = 28 + CAP_UP
      ctx.beginPath()
      ctx.rect(room.x - 2, room.y - up, room.w + 4, room.h + up + 2)
      ctx.clip()
    }
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    draw(ctx)
    const t = trim(c)
    if (t) out.push({ img: t.img, x: x - pad + t.dx, y: y - pad + t.dy, sortY })
  }
  for (const p of PROPS) make(p.x - 40, p.y - p.lift - 110, p.w + 80, p.h + p.lift + 170, p.y + p.h, (ctx) => drawProp(ctx, p, R, MAP.id))
  for (const c of CIRCLES) {
    const up = c.kind === 'flag' ? 290 : 120
    const wide = c.kind === 'flag' ? 110 : 30
    make(c.x - c.r - 30, c.y - c.r - up, c.r * 2 + 30 + wide, c.r * 2 + up + 20, c.y + c.r * 0.5, (ctx) => drawCircleProp(ctx, c, R, MAP.id), c.kind === 'flag')
  }
  return out
}

/* ---------- Tán cây ---------- */

const canopyCache = new Map<string, HTMLCanvasElement>()

export function canopySprite(r: number, kind: CanopyKind = 'cay') {
  const key = MAP.id + ':' + r + ':' + kind
  const hit = canopyCache.get(key)
  if (hit) return hit
  const c = paintCanopy(r, MAP.id, kind)
  canopyCache.set(key, c)
  return c
}
