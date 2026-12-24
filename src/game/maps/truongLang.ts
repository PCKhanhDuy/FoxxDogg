import { P, T, wallKit, type Hole, type MapDef, type Prop, type Rect, type Room, type TaskSpot } from './kit'

/* Bản đồ "Trường Làng" — 3400×2400. Dãy lớp học phía trên, hành lang,
   sân trường rộng ở giữa (ít tường, dễ bị nhìn thấy), các phòng chức năng hai bên.
   Gọi họp bằng trống trường giữa sân. */

const W = 3400
const H = 2400
const { gaps, hWall, vWall, outer } = wallKit()

const rooms: Room[] = [
  { id: 'lop1', name: 'Lớp 1A', x: 40, y: 40, w: 860, h: 720, floor: 'wood', amb: 'clock' },
  { id: 'lop2', name: 'Lớp 2B', x: 928, y: 40, w: 860, h: 720, floor: 'tile', amb: 'clock' },
  { id: 'thuvien', name: 'Thư Viện', x: 1816, y: 40, w: 744, h: 720, floor: 'woodDark', amb: 'clock' },
  { id: 'nhac', name: 'Phòng Nhạc', x: 2588, y: 40, w: 772, h: 720, floor: 'woodRed', amb: 'piano' },
  { id: 'hl', name: 'Hành Lang', x: 40, y: 788, w: 3320, h: 132, floor: 'tile', label: { x: 1180, y: 854 } },
  { id: 'cantin', name: 'Căn Tin', x: 40, y: 948, w: 860, h: 752, floor: 'checker', amb: 'hum' },
  { id: 'kho', name: 'Kho Dụng Cụ', x: 40, y: 1728, w: 860, h: 632, floor: 'concrete', amb: 'metal' },
  { id: 'san', name: 'Sân Trường', x: 928, y: 948, w: 1632, h: 952, floor: 'stone', amb: 'birds' },
  { id: 'nhaxe', name: 'Nhà Xe', x: 928, y: 1928, w: 772, h: 432, floor: 'concrete', amb: 'metal' },
  { id: 'yte', name: 'Phòng Y Tế', x: 1728, y: 1928, w: 832, h: 432, floor: 'tileBlue', amb: 'drip' },
  { id: 'gv', name: 'Phòng Giáo Viên', x: 2588, y: 948, w: 772, h: 752, floor: 'carpetBlue', amb: 'clock' },
  { id: 'wc', name: 'Nhà Vệ Sinh', x: 2588, y: 1728, w: 772, h: 632, floor: 'tile', amb: 'drip' },
]

const walls: Rect[] = [
  ...outer(W, H),
  // dãy lớp học / hành lang
  ...hWall(760, 40, 3360, [470, 1358, 2188, 2974]),
  ...hWall(920, 40, 3360, [470, [1350, 240], [2140, 240], 2974]),
  ...vWall(900, 40, 760, []),
  ...vWall(1788, 40, 760, []),
  ...vWall(2560, 40, 760, [400]),
  // hai bên sân
  ...vWall(900, 948, 2360, [1320, 2150]),
  ...vWall(2560, 948, 2360, [1320, 1810]),
  ...hWall(1700, 40, 900, [470]),
  ...hWall(1700, 2588, 3360, [2974]),
  // dưới sân: nhà xe + y tế
  ...hWall(1900, 928, 2560, [1314, 2144]),
  ...vWall(1700, 1928, 2360, [2150]),
]

const props: Prop[] = []
// hai lớp học: bảng đen, bàn cô, ba dãy bàn học trò
for (const ox of [0, 888]) {
  props.push(P('blackboard', 100 + ox, 44, 380, 34, 82))
  props.push(P('tdesk', 560 + ox, 140, 200, 90, 40))
  for (const x of [100, 370, 640]) for (const y of [320, 500]) props.push(P('schooldesk', x + ox, y, 170, 64, 30))
}
props.push(
  // thư viện
  P('bookshelf', 1840, 50, 200, 70, 110),
  P('bookshelf', 2090, 50, 200, 70, 110),
  P('bookshelf', 2340, 50, 200, 70, 110),
  P('bookshelfV', 1830, 260, 70, 260, 56),
  P('readtable', 2050, 320, 300, 170, 30),
  P('armchair', 2400, 560, 110, 110, 30),
  // phòng nhạc
  P('piano', 2640, 60, 260, 110, 74),
  P('bookshelf', 3100, 50, 220, 70, 100),
  P('drumkit', 2880, 290, 160, 110, 30),
  P('speaker', 3290, 316, 56, 64, 84),
  P('xylo', 2660, 470, 170, 60, 30),
  P('armchair', 3200, 500, 110, 110, 30),
  // hành lang: tủ đồ học sinh
  P('lockers', 120, 790, 252, 30, 70),
  P('lockers', 2600, 790, 252, 30, 70),
  // căn tin
  P('canteen', 50, 960, 345, 80, 40),
  P('canteen', 545, 960, 230, 80, 40),
  P('fridge', 790, 960, 100, 90, 118),
  P('ctable', 140, 1240, 280, 140, 30),
  P('ctable', 520, 1240, 280, 140, 30),
  P('ctable', 140, 1470, 280, 140, 30),
  P('ctable', 520, 1470, 280, 140, 30),
  // kho dụng cụ
  P('shelf', 50, 1740, 220, 70, 104),
  P('shelfV', 50, 2050, 80, 290, 110),
  P('boxes', 400, 2200, 120, 100, 50),
  P('boxes2', 540, 2250, 90, 80, 40),
  P('ballcart', 740, 2240, 110, 70, 30),
  // sân trường
  P('drum', 1684, 1180, 120, 90, 70),
  P('parkbench', 1020, 1420, 70, 180, 40),
  P('parkbench', 2400, 1420, 70, 180, 40),
  P('flowerbed', 1380, 1700, 260, 80, 14),
  P('flowerbed', 1860, 1700, 260, 80, 14),
  // nhà xe
  P('bicycle', 990, 2180, 70, 160, 40),
  P('bicycle', 1080, 2180, 70, 160, 40),
  P('bicycle', 1170, 2180, 70, 160, 40),
  P('bike', 1450, 2180, 70, 160, 40),
  P('bike', 1540, 2180, 70, 160, 40),
  // phòng y tế
  P('medcab', 1760, 1940, 150, 70, 96),
  P('clinicbed', 2240, 1950, 140, 240, 30),
  P('clinicbed', 2400, 1950, 140, 240, 30),
  P('screen', 1990, 2140, 160, 16, 80),
  // phòng giáo viên
  P('printer', 2620, 990, 260, 110, 40),
  P('bookshelf', 3120, 960, 200, 70, 100),
  P('filecab', 3290, 1066, 62, 100, 100),
  P('meettable', 2780, 1250, 300, 180, 30),
  P('armchair', 3200, 1420, 110, 110, 30),
  P('water', 3060, 1560, 50, 50, 70),
  // nhà vệ sinh
  P('stalls', 3090, 1740, 270, 110, 70),
  P('urinals', 2630, 1736, 220, 40, 54),
  P('sinkrow', 3290, 1960, 60, 220, 40),
)

const circles: MapDef['circles'] = [
  { x: 700, y: 896, r: 22, kind: 'pot' },
  { x: 1650, y: 896, r: 22, kind: 'pot' },
  { x: 2450, y: 896, r: 22, kind: 'pot' },
  { x: 1744, y: 1010, r: 14, kind: 'flag' },
  { x: 1130, y: 1180, r: 30, kind: 'trunk' },
  { x: 2360, y: 1180, r: 30, kind: 'trunk' },
  { x: 2630, y: 1650, r: 22, kind: 'pot' },
  // thêm khi vẽ lại
  { x: 2510, y: 250, r: 18, kind: 'globe' },
  { x: 3320, y: 452, r: 16, kind: 'guitar' },
  { x: 850, y: 690, r: 16, kind: 'bin' },
  { x: 960, y: 690, r: 16, kind: 'bin' },
  { x: 1000, y: 1010, r: 22, kind: 'planter' },
  { x: 2490, y: 1010, r: 22, kind: 'planter' },
  { x: 1056, y: 1650, r: 16, kind: 'bin' },
  { x: 2434, y: 1650, r: 16, kind: 'bin' },
  { x: 2010, y: 1990, r: 18, kind: 'scale' },
]

const canopies: MapDef['canopies'] = [
  { x: 1130, y: 1160, r: 150, kind: 'cay' },
  { x: 2360, y: 1160, r: 150, kind: 'cay' },
]

const tasks: TaskSpot[] = [
  T('lau-bang', 'Lau bảng đen', 290, 140, 'lop1', 'scrub', 'board'),
  T('nhat-phan', 'Nhặt phấn rơi', 760, 700, 'lop1', 'tap', 'chalk', 6),
  T('nhat-giay', 'Nhặt giấy vụn', 1100, 700, 'lop2', 'tap', 'paper', 6),
  T('xep-vo', 'Xếp vở theo màu', 1740, 160, 'lop2', 'sort', 'notebooks'),
  T('xep-sach-tv', 'Xếp sách lên kệ', 2190, 160, 'thuvien', 'sort', 'books'),
  T('sua-den-tv', 'Sửa đèn đọc sách', 2200, 560, 'thuvien', 'wires', 'lamp'),
  T('len-day-dan', 'Lên dây đàn', 2770, 230, 'nhac', 'timing', 'piano', 6),
  T('cam-loa', 'Cắm dây loa', 3150, 420, 'nhac', 'wires', 'speaker'),
  T('tuoi-chau-hl', 'Tưới chậu cây', 1650, 830, 'hl', 'fill', 'plant', 6),
  T('rua-khay', 'Rửa khay cơm', 200, 1090, 'cantin', 'scrub', 'dish'),
  T('nau-chao', 'Nấu nồi cháo', 480, 1095, 'cantin', 'timing', 'rice', 6),
  T('don-tu-lanh-ct', 'Dọn tủ lạnh', 840, 1105, 'cantin', 'sort', 'fridge'),
  T('lau-ban-ct', 'Lau bàn ăn', 470, 1430, 'cantin', 'scrub', 'table'),
  T('xep-thung-kho', 'Xếp thùng dụng cụ', 300, 1910, 'kho', 'sort', 'boxes'),
  T('bom-bong', 'Bơm bóng đá', 700, 2050, 'kho', 'timing', 'pump', 6),
  T('keo-co', 'Kéo cờ', 1744, 1060, 'san', 'timing', 'flag', 6),
  T('quet-la-bang', 'Quét lá bàng', 1250, 1350, 'san', 'tap', 'leaves', 6),
  T('tuoi-bon-hoa', 'Tưới bồn hoa', 1510, 1820, 'san', 'fill', 'veg', 6),
  T('nhat-rac-san', 'Nhặt rác sân', 2250, 1500, 'san', 'tap', 'paper', 6),
  T('bom-xe-dap', 'Bơm bánh xe đạp', 1100, 2100, 'nhaxe', 'timing', 'pump', 6),
  T('xep-thuoc', 'Xếp tủ thuốc', 1835, 2060, 'yte', 'sort', 'meds'),
  T('thay-ga', 'Thay ga giường', 2240, 2290, 'yte', 'tap', 'pillows', 6),
  T('in-de', 'In đề kiểm tra', 2830, 1150, 'gv', 'switches', 'printer', 6),
  T('pha-tra', 'Pha ấm trà', 3000, 1500, 'gv', 'fill', 'tea', 6),
  T('thong-cong-wc', 'Thông bồn cầu', 3150, 1880, 'wc', 'timing', 'plunger', 6),
  T('co-bon-rua', 'Cọ bồn rửa tay', 3200, 2060, 'wc', 'scrub', 'tub'),
]

/** Ổ rơm cho Gà Mái */
const nests: TaskSpot[] = [
  { id: 'o-san-truong', name: 'Ổ rơm gốc bàng', x: 2450, y: 1700, room: 'san', dur: 9, game: 'hold', theme: 'nest', nest: true },
  { id: 'o-kho-dc', name: 'Ổ rơm kho dụng cụ', x: 250, y: 2280, room: 'kho', dur: 9, game: 'hold', theme: 'nest', nest: true },
  { id: 'o-nhaxe', name: 'Ổ rơm nhà xe', x: 1000, y: 2020, room: 'nhaxe', dur: 9, game: 'hold', theme: 'nest', nest: true },
]

const holes: Hole[] = [
  // mạng 0: dãy lớp học
  { id: 'h-lop1', x: 80, y: 700, room: 'lop1', net: 0 },
  { id: 'h-lop2', x: 1720, y: 700, room: 'lop2', net: 0 },
  { id: 'h-tv', x: 1880, y: 650, room: 'thuvien', net: 0 },
  { id: 'h-nhac', x: 3280, y: 700, room: 'nhac', net: 0 },
  // mạng 1: phía đông
  { id: 'h-gv', x: 3280, y: 1640, room: 'gv', net: 1 },
  { id: 'h-wc', x: 3280, y: 2300, room: 'wc', net: 1 },
  { id: 'h-yte', x: 2480, y: 2300, room: 'yte', net: 1 },
  // mạng 2: phía tây + sân
  { id: 'h-cantin', x: 90, y: 1650, room: 'cantin', net: 2 },
  { id: 'h-kho', x: 820, y: 1800, room: 'kho', net: 2 },
  { id: 'h-san', x: 1000, y: 1830, room: 'san', net: 2 },
  { id: 'h-nhaxe', x: 1630, y: 1990, room: 'nhaxe', net: 2 },
]

export const TRUONG_LANG: MapDef = {
  id: 'truong',
  name: 'Trường Làng',
  desc: 'Sân trường rộng ít chỗ núp, hai dãy lớp, gọi họp bằng trống trường',
  w: W,
  h: H,
  rooms,
  walls,
  doorGaps: gaps,
  props,
  circles,
  canopies,
  tasks,
  nests,
  holes,
  bell: { x: 1744, y: 1235 },
  bellName: 'trống trường giữa sân',
  bellRoom: 'san',
  bellVerb: 'đánh trống',
  bellButton: 'Đánh trống',
  bellLegend: 'Trống trường',
  breaker: { x: 600, y: 1792 },
  breakerWallY: 1730,
  fix: {
    breaker: { x: 600, y: 1792, name: 'Cầu dao', room: 'kho' },
    pipeA: { x: 2800, y: 2250, name: 'Van nước nhà vệ sinh', room: 'wc' },
    pipeB: { x: 1900, y: 2250, name: 'Van nước phòng y tế', room: 'yte' },
    fire: { x: 420, y: 1090, name: 'Bếp căn tin', room: 'cantin' },
  },
  windows: [
    [300, 8, 140, 24],
    [1250, 8, 140, 24],
    [2100, 8, 140, 24],
    [2900, 8, 140, 24],
    [8, 1200, 24, 140],
    [8, 1950, 24, 140],
    [3368, 1200, 24, 140],
    [3368, 1950, 24, 140],
  ],
}
