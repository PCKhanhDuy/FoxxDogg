import type { Vec } from './types'
import { NHA_ONG_BAY } from './maps/nhaOngBay'
import { TRUONG_LANG } from './maps/truongLang'
import { CHO_QUE } from './maps/choQue'
import type { Circle, FixSpot, Hole, MapDef, Prop, Rect, Room, TaskSpot } from './maps/kit'

export { WALL_T } from './maps/kit'
export type { Amb, CanopyKind, Circle, CircleKind, Floor, GameKind, Hole, MapDef, Prop, PropKind, Rect, Room, TaskSpot } from './maps/kit'

/* Bản đồ đang dùng. Mọi mảng / đối tượng xuất ra đây được nạp lại TẠI CHỖ khi đổi bản đồ,
   nên các module khác cứ import như cũ là thấy bản đồ mới. */

export const MAPS: MapDef[] = [NHA_ONG_BAY, TRUONG_LANG, CHO_QUE]
export type MapId = string

export let WORLD_W = 3200
export let WORLD_H = 2400
/** định nghĩa đầy đủ của bản đồ đang dùng */
export let MAP: MapDef = NHA_ONG_BAY

export const ROOMS: Room[] = []
export const WALLS: Rect[] = []
export const PROPS: Prop[] = []
export const CIRCLES: MapDef['circles'] = []
export const CANOPIES: MapDef['canopies'] = []
/** Vật cản cho đi lại */
export const RECTS: Rect[] = []
export const TASKS: TaskSpot[] = []
/** Ổ rơm cho Gà Mái */
export const NESTS: TaskSpot[] = []
export const ALL_SPOTS: Record<string, TaskSpot> = {}
export const HOLES: Hole[] = []
/** chỗ gọi họp (chuông / trống) — tập trung đầu ván */
export const BELL: Vec = { x: 0, y: 0 }
/** cầu dao — sửa khi bị cúp điện */
export const BREAKER: Vec = { x: 0, y: 0 }
/** chỗ sửa sự cố: cầu dao, hai van nước, bếp cháy */
export const FIXSPOTS: Record<string, FixSpot> = {}

/* ---------- Cửa: khoá được (Cáo phá, Chó Canh Cửa) ---------- */

export interface Door extends Rect {
  id: string
  /** hai phòng hai bên cửa */
  rooms: string[]
  horizontal: boolean
}
export const DOORS: Door[] = []
/** cửa đang khoá — dùng chung cho va chạm, tìm đường, tầm nhìn */
export const lockedDoors = new Set<string>()
export const lockedRects = () => DOORS.filter((d) => lockedDoors.has(d.id))

const listeners: (() => void)[] = []
/** module nào giữ dữ liệu suy ra từ bản đồ (lưới tìm đường, tường chắn mắt…) thì đăng ký ở đây */
export function onMapChange(fn: () => void) {
  listeners.push(fn)
}

const fill = <T>(arr: T[], src: T[]) => {
  arr.length = 0
  arr.push(...src)
}
const fillObj = <T>(obj: Record<string, T>, src: Record<string, T>) => {
  for (const k of Object.keys(obj)) delete obj[k]
  Object.assign(obj, src)
}

export const mapById = (id: string) => MAPS.find((m) => m.id === id) ?? NHA_ONG_BAY

/** nạp bản đồ; gọi trước khi tạo ván */
export function useMap(id: string) {
  const m = mapById(id)
  if (m === MAP && ROOMS.length) return
  MAP = m
  WORLD_W = m.w
  WORLD_H = m.h
  fill(ROOMS, m.rooms)
  fill(WALLS, m.walls)
  fill(PROPS, m.props)
  fill(CIRCLES, m.circles)
  fill(CANOPIES, m.canopies)
  fill(RECTS, [...m.walls, ...m.props.filter((p) => p.solid)])
  fill(TASKS, m.tasks)
  fill(NESTS, m.nests)
  fillObj(ALL_SPOTS, Object.fromEntries([...m.tasks, ...m.nests].map((t) => [t.id, t])))
  fill(HOLES, m.holes)
  Object.assign(BELL, m.bell)
  Object.assign(BREAKER, m.breaker)
  fillObj(FIXSPOTS, { ...m.fix })
  lockedDoors.clear()
  fill(
    DOORS,
    m.doorGaps.map((r, i) => {
      const horizontal = r.w > r.h
      const cx = r.x + r.w / 2
      const cy = r.y + r.h / 2
      const a = horizontal ? roomAt(cx, r.y - 40) : roomAt(r.x - 40, cy)
      const b = horizontal ? roomAt(cx, r.y + r.h + 40) : roomAt(r.x + r.w + 40, cy)
      return { ...r, id: `d${i}`, horizontal, rooms: [a?.id, b?.id].filter(Boolean) as string[] }
    }),
  )
  for (const fn of listeners) fn()
}

/** hang kế tiếp trong cùng mạng (đi vòng) */
export function nextHole(h: Hole) {
  const net = HOLES.filter((q) => q.net === h.net)
  return net[(net.indexOf(h) + 1) % net.length]
}

export function spawnPoint(i: number, n: number): Vec {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2
  const [rx, ry] = MAP.spawnR ?? [225, 150]
  const c = MAP.spawnAt ?? { x: BELL.x, y: BELL.y + 10 }
  return { x: c.x + Math.cos(a) * rx, y: c.y + Math.sin(a) * ry }
}

export function roomAt(x: number, y: number): Room | undefined {
  return ROOMS.find((r) => x >= r.x - 14 && x <= r.x + r.w + 14 && y >= r.y - 14 && y <= r.y + r.h + 14)
}

export function roomName(x: number, y: number) {
  return roomAt(x, y)?.name ?? 'cửa phòng'
}

export const roomById = (id: string) => ROOMS.find((r) => r.id === id)!

/* ---------- Va chạm ---------- */

export const PLAYER_R = 18

export function collide(p: Vec, r = PLAYER_R) {
  for (let pass = 0; pass < 2; pass++) {
    for (const c of CIRCLES as Circle[]) {
      const dx = p.x - c.x
      const dy = p.y - c.y
      const d = Math.hypot(dx, dy)
      const min = c.r + r
      if (d < min && d > 0.0001) {
        p.x = c.x + (dx / d) * min
        p.y = c.y + (dy / d) * min
      }
    }
    for (const b of lockedDoors.size ? [...RECTS, ...lockedRects()] : RECTS) {
      if (p.x < b.x - r || p.x > b.x + b.w + r || p.y < b.y - r || p.y > b.y + b.h + r) continue
      const cx = Math.max(b.x, Math.min(p.x, b.x + b.w))
      const cy = Math.max(b.y, Math.min(p.y, b.y + b.h))
      const dx = p.x - cx
      const dy = p.y - cy
      const d = Math.hypot(dx, dy)
      if (d < r) {
        if (d > 0.0001) {
          p.x = cx + (dx / d) * r
          p.y = cy + (dy / d) * r
        } else {
          const left = p.x - b.x
          const right = b.x + b.w - p.x
          const top = p.y - b.y
          const bottom = b.y + b.h - p.y
          const m = Math.min(left, right, top, bottom)
          if (m === left) p.x = b.x - r
          else if (m === right) p.x = b.x + b.w + r
          else if (m === top) p.y = b.y - r
          else p.y = b.y + b.h + r
        }
      }
    }
  }
  p.x = Math.max(60, Math.min(WORLD_W - 60, p.x))
  p.y = Math.max(60, Math.min(WORLD_H - 60, p.y))
}

export function blocked(x: number, y: number, pad = PLAYER_R + 4) {
  if (x < 40 + pad || y < 40 + pad || x > WORLD_W - 40 - pad || y > WORLD_H - 40 - pad) return true
  for (const c of CIRCLES) if (Math.hypot(x - c.x, y - c.y) < c.r + pad) return true
  for (const b of RECTS) if (x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad) return true
  if (lockedDoors.size) for (const b of lockedRects()) if (x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad) return true
  return false
}

useMap(NHA_ONG_BAY.id)
