import type { Vec } from '../types'

/* Kiểu dữ liệu chung cho mọi bản đồ + bộ dựng tường có khe cửa. */

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}
export interface Circle {
  x: number
  y: number
  r: number
}

export type Floor = 'wood' | 'woodDark' | 'tile' | 'tileBlue' | 'carpet' | 'carpetBlue' | 'checker' | 'concrete' | 'grass' | 'stone' | 'woodRed' | 'terracotta' | 'dirt'

/** tiếng nền của phòng */
export type Amb = 'drip' | 'birds' | 'clock' | 'chime' | 'metal' | 'musicbox' | 'hum' | 'humLow' | 'chatter' | 'piano'

export interface Room extends Rect {
  id: string
  name: string
  floor: Floor
  amb?: Amb
  /** chỗ đặt nhãn tên phòng (mặc định: giữa mép dưới) */
  label?: Vec
}

export type PropKind =
  | 'bed'
  | 'nightstand'
  | 'wardrobe'
  | 'vanity'
  | 'bathtub'
  | 'toilet'
  | 'sink'
  | 'desk'
  | 'bookshelf'
  | 'bookshelfV'
  | 'armchair'
  | 'kidbed'
  | 'toybox'
  | 'kiddesk'
  | 'counter'
  | 'fridge'
  | 'island'
  | 'dtable'
  | 'cabinet'
  | 'tv'
  | 'coffee'
  | 'sofa'
  | 'tank'
  | 'altar'
  | 'trangky'
  | 'shelf'
  | 'shelfV'
  | 'boxes'
  | 'boxes2'
  | 'breaker'
  | 'coop'
  | 'vegbed'
  | 'car'
  | 'bike'
  | 'bench'
  | 'washer'
  | 'rack'
  | 'shoerack'
  // trường làng
  | 'blackboard'
  | 'schooldesk'
  | 'drum'
  | 'piano'
  | 'flowerbed'
  | 'medcab'
  // đồ thêm khi vẽ lại
  | 'dresser'
  | 'towelshelf'
  | 'sidetable'
  | 'kidshelf'
  | 'pantry'
  | 'pclock'
  | 'sacks'
  | 'toolbox'
  | 'ironing'
  | 'laundryshelf'
  | 'clothesline'
  | 'tdesk'
  | 'readtable'
  | 'lockers'
  | 'canteen'
  | 'ctable'
  | 'ballcart'
  | 'bicycle'
  | 'clinicbed'
  | 'screen'
  | 'meettable'
  | 'filecab'
  | 'water'
  | 'stalls'
  | 'urinals'
  | 'sinkrow'
  | 'drumkit'
  | 'xylo'
  | 'speaker'
  | 'parkbench'
  | 'printer'
  // chợ quê
  | 'canal'
  | 'bagac'
  | 'duckcage'
  | 'fishstall'
  | 'fishtubs'
  | 'icebox'
  | 'meatstall'
  | 'freezer'
  | 'clothstall'
  | 'clothrack'
  | 'sewing'
  | 'clothtable'
  | 'tollbox'
  | 'vegstall'
  | 'drystall'
  | 'jarstall'
  | 'ricestall'
  | 'fruitstall'
  | 'chestall'
  | 'coalstove'
  | 'lowtable'
  | 'shopshelf'
  | 'shopcounter'
  | 'thantai'
  | 'sackpile'
  | 'handcart'
  | 'crates'
  | 'keng'
  | 'mieu'
  | 'ganh'
  | 'pa'

export interface Prop extends Rect {
  kind: PropKind
  /** độ cao mặt trên so với sàn (để vẽ 3/4) */
  lift: number
  solid: boolean
}

export const P = (kind: PropKind, x: number, y: number, w: number, h: number, lift = 24, solid = true): Prop => ({ kind, x, y, w, h, lift, solid })

export type CircleKind = 'pot' | 'trunk' | 'tank' | 'basket' | 'flag' | 'vase' | 'well' | 'chum' | 'tires' | 'bin' | 'globe' | 'planter' | 'post' | 'scale' | 'guitar' | 'met' | 'candong' | 'thot' | 'gatepost'

/** tán che phía trên: cây đa, bụi tre, cây thường, dù bạt chợ */
export type CanopyKind = 'da' | 'tre' | 'cay' | 'du'

export type GameKind = 'scrub' | 'wires' | 'fill' | 'tap' | 'sort' | 'timing' | 'switches' | 'hold'

export interface TaskSpot {
  id: string
  name: string
  x: number
  y: number
  room: string
  /** thời gian bot làm (giây) */
  dur: number
  game: GameKind
  /** biến thể hình ảnh cho trò chơi nhỏ */
  theme: string
  nest?: boolean
}

export const T = (id: string, name: string, x: number, y: number, room: string, game: GameKind, theme: string, dur = 7): TaskSpot => ({ id, name, x, y, room, game, theme, dur })

export interface Hole extends Vec {
  id: string
  room: string
  net: number
}

export type FixSpot = Vec & { name: string; room: string }

export interface MapDef {
  id: string
  name: string
  /** mô tả ngắn cho màn chọn bản đồ */
  desc: string
  w: number
  h: number
  rooms: Room[]
  walls: Rect[]
  /** khe cửa ghi lại lúc dựng tường */
  doorGaps: Rect[]
  props: Prop[]
  circles: (Circle & { kind: CircleKind })[]
  canopies: (Circle & { kind: CanopyKind })[]
  tasks: TaskSpot[]
  nests: TaskSpot[]
  holes: Hole[]
  /** chỗ gọi họp + tên gọi của nó */
  bell: Vec
  bellName: string
  /** phòng có chỗ gọi họp */
  bellRoom: string
  /** động từ gọi họp trong câu thông báo ("bấm chuông", "đánh trống"…) */
  bellVerb: string
  /** chữ trên nút gọi họp */
  bellButton: string
  /** chú thích chỗ gọi họp trên bản đồ nhỏ */
  bellLegend: string
  /** bán kính vòng đứng lúc vào ván / sau họp quanh chỗ gọi họp (mặc định 225×150) */
  spawnR?: [number, number]
  /** tâm vòng đứng nếu khác chỗ gọi họp (vd kẻng sát tường thì đứng phía trước) */
  spawnAt?: Vec
  breaker: Vec
  /** y của hộp cầu dao gắn tường */
  breakerWallY: number
  fix: { breaker: FixSpot; pipeA: FixSpot; pipeB: FixSpot; fire: FixSpot }
  /** cửa sổ trên tường bao [x, y, w, h] */
  windows: [number, number, number, number][]
}

export const WALL_T = 28
const DOOR = 130

/** Bộ dựng tường: mỗi lời gọi trả về các đoạn tường, khe cửa được ghi vào gaps */
export function wallKit() {
  const gaps: Rect[] = []
  function hWall(y: number, x0: number, x1: number, doors: (number | [number, number])[], vertical = false): Rect[] {
    const gs = doors.map((d) => (Array.isArray(d) ? d : [d, DOOR])).sort((a, b) => a[0] - b[0])
    const out: Rect[] = []
    let cur = x0
    for (const [c, w] of gs) {
      const a = c - w / 2
      gaps.push(vertical ? { x: y, y: a, w: WALL_T, h: w } : { x: a, y, w, h: WALL_T })
      if (a > cur) out.push({ x: cur, y, w: a - cur, h: WALL_T })
      cur = c + w / 2
    }
    if (x1 > cur) out.push({ x: cur, y, w: x1 - cur, h: WALL_T })
    return out
  }
  function vWall(x: number, y0: number, y1: number, doors: (number | [number, number])[]): Rect[] {
    return hWall(x, y0, y1, doors, true).map((r) => ({ x: r.y, y: r.x, w: r.h, h: r.w }))
  }
  function outer(w: number, h: number): Rect[] {
    return [
      { x: 0, y: 0, w, h: 40 },
      { x: 0, y: h - 40, w, h: 40 },
      { x: 0, y: 0, w: 40, h },
      { x: w - 40, y: 0, w: 40, h },
    ]
  }
  return { gaps, hWall, vWall, outer }
}
