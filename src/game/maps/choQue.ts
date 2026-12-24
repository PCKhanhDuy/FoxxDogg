import { P, T, wallKit, type Hole, type MapDef, type Prop, type Rect, type Room, type TaskSpot } from './kit'

/* Bản đồ "Chợ Quê" — 3400×2400, chợ làng lúc chạng vạng.
   Hàng trên: bến ghe + các gian hàng tươi sống; giữa là lối chợ dài.
   Nhà Lồng ở giữa có vách sạp gấp khúc (nhiều góc khuất),
   Cổng Chợ phía dưới là sân đất rộng có cây đa, gọi họp bằng kẻng của Ban Quản Lý. */

const W = 3400
const H = 2400
const { gaps, hWall, vWall, outer } = wallKit()

const rooms: Room[] = [
  { id: 'ben', name: 'Bến Ghe', x: 40, y: 40, w: 840, h: 680, floor: 'grass', amb: 'birds' },
  { id: 'ca', name: 'Hàng Cá', x: 908, y: 40, w: 632, h: 680, floor: 'concrete', amb: 'drip' },
  { id: 'thit', name: 'Hàng Thịt', x: 1568, y: 40, w: 552, h: 680, floor: 'tile', amb: 'chatter' },
  { id: 'vai', name: 'Hàng Vải', x: 2148, y: 40, w: 592, h: 680, floor: 'wood', amb: 'chatter' },
  { id: 'wc', name: 'Nhà Vệ Sinh', x: 2768, y: 40, w: 592, h: 680, floor: 'tileBlue', amb: 'drip' },
  { id: 'loi', name: 'Lối Chợ', x: 40, y: 748, w: 3320, h: 132, floor: 'terracotta', amb: 'chatter', label: { x: 1530, y: 814 } },
  { id: 'rau', name: 'Hàng Rau', x: 40, y: 908, w: 720, h: 732, floor: 'stone', amb: 'birds' },
  { id: 'long', name: 'Nhà Lồng', x: 788, y: 908, w: 1352, h: 732, floor: 'terracotta', amb: 'chatter', label: { x: 1464, y: 1262 } },
  { id: 'che', name: 'Quán Chè', x: 2168, y: 908, w: 572, h: 732, floor: 'checker', amb: 'hum' },
  { id: 'taphoa', name: 'Tạp Hoá', x: 2768, y: 908, w: 592, h: 732, floor: 'wood', amb: 'clock' },
  { id: 'kho', name: 'Kho Hàng', x: 40, y: 1668, w: 720, h: 692, floor: 'concrete', amb: 'metal' },
  { id: 'cong', name: 'Cổng Chợ', x: 788, y: 1668, w: 1352, h: 692, floor: 'dirt', amb: 'birds', label: { x: 1464, y: 2316 } },
  { id: 'bql', name: 'Ban Quản Lý', x: 2168, y: 1668, w: 572, h: 692, floor: 'tile', amb: 'clock' },
  { id: 'baixe', name: 'Bãi Xe', x: 2768, y: 1668, w: 592, h: 692, floor: 'concrete', amb: 'metal' },
]

/** vách sạp gỗ trong Nhà Lồng: chắn tầm nhìn, tạo lối gấp khúc */
export const CHO_PARTITIONS: Rect[] = [
  { x: 788, y: 1110, w: 460, h: 28 },
  { x: 1680, y: 1110, w: 460, h: 28 },
  { x: 1450, y: 880, w: 28, h: 228 },
  { x: 1050, y: 1400, w: 730, h: 28 },
  { x: 1450, y: 1428, w: 28, h: 212 },
]

const walls: Rect[] = [
  ...outer(W, H),
  // hàng trên → lối chợ
  ...hWall(720, 40, 3360, [460, 1224, 1844, 2444, 3064]),
  // lối chợ → hàng giữa
  ...hWall(880, 40, 3360, [400, [1100, 200], [1830, 200], 2454, 3064]),
  ...vWall(880, 40, 720, [400]),
  ...vWall(1540, 40, 720, []),
  ...vWall(2120, 40, 720, []),
  ...vWall(2740, 40, 720, []),
  // hàng giữa
  ...vWall(760, 908, 1640, [1270]),
  ...vWall(2140, 908, 1640, [1270]),
  ...vWall(2740, 908, 1640, [1270]),
  // hàng giữa → hàng dưới
  ...hWall(1640, 40, 3360, [400, [1000, 200], [1700, 200], 2454, 3064]),
  ...vWall(760, 1668, 2360, [2000]),
  ...vWall(2140, 1668, 2360, [2000]),
  ...vWall(2740, 1668, 2360, [2000]),
  ...CHO_PARTITIONS,
]

const props: Prop[] = [
  // bến ghe: kênh + ghe đậu, xe ba gác, bội vịt
  P('canal', 40, 40, 840, 222, 0),
  P('bagac', 110, 430, 250, 110, 40),
  P('duckcage', 590, 500, 160, 96, 40),
  // hàng cá
  P('fishstall', 930, 64, 290, 104, 38),
  P('fishstall', 1250, 64, 270, 104, 38),
  P('fishtubs', 990, 330, 320, 120, 22),
  P('icebox', 1400, 350, 110, 84, 52),
  // hàng thịt
  P('meatstall', 1590, 64, 270, 110, 40),
  P('meatstall', 1880, 64, 220, 110, 40),
  P('freezer', 1600, 420, 210, 100, 46),
  // hàng vải
  P('clothstall', 2168, 62, 330, 104, 44),
  P('clothrack', 2530, 140, 190, 50, 96),
  P('sewing', 2180, 420, 140, 84, 40),
  P('clothtable', 2420, 360, 250, 124, 30),
  // nhà vệ sinh
  P('stalls', 3080, 52, 270, 110, 70),
  P('urinals', 2800, 50, 220, 40, 54),
  P('sinkrow', 3290, 290, 60, 220, 40),
  P('tollbox', 2800, 520, 130, 72, 34),
  // hàng rau
  P('vegstall', 60, 950, 250, 150, 26),
  P('vegstall', 490, 950, 250, 150, 26),
  P('vegstall', 60, 1250, 220, 150, 26),
  P('vegstall', 480, 1400, 250, 140, 26),
  // nhà lồng
  P('drystall', 806, 924, 180, 84, 44),
  P('drystall', 1232, 924, 200, 84, 44),
  P('drystall', 1500, 924, 210, 84, 44),
  P('drystall', 1950, 924, 172, 84, 44),
  P('jarstall', 920, 1150, 220, 80, 40),
  P('jarstall', 1790, 1150, 220, 80, 40),
  P('ricestall', 1520, 1314, 240, 82, 30),
  P('drystall', 1150, 1462, 260, 76, 44),
  P('fruitstall', 1490, 1452, 100, 150, 30),
  // quán chè
  P('chestall', 2190, 926, 190, 92, 42),
  P('coalstove', 2560, 930, 160, 86, 36),
  P('lowtable', 2210, 1380, 170, 124, 18),
  P('lowtable', 2540, 1380, 170, 124, 18),
  // tạp hoá
  P('shopshelf', 2786, 918, 200, 72, 112),
  P('shopshelf', 3146, 918, 200, 72, 112),
  P('shopcounter', 2800, 1420, 200, 84, 44),
  P('sacks', 3150, 1440, 110, 70, 30),
  P('thantai', 3268, 1530, 80, 76, 56),
  // kho hàng
  P('shelf', 60, 1680, 220, 70, 104),
  P('sackpile', 60, 1880, 180, 120, 44),
  P('handcart', 60, 2070, 170, 84, 30),
  P('crates', 300, 2180, 210, 124, 56),
  P('boxes', 570, 2170, 120, 100, 50),
  // cổng chợ
  P('keng', 1800, 1772, 110, 64, 70),
  P('mieu', 1226, 1994, 92, 66, 62),
  P('ganh', 980, 2250, 140, 54, 28),
  P('ganh', 1400, 1762, 140, 54, 28),
  // ban quản lý
  P('filecab', 2186, 1700, 62, 100, 100),
  P('tdesk', 2540, 1704, 180, 90, 40),
  P('meettable', 2330, 2060, 260, 150, 30),
  P('pa', 2560, 2250, 160, 80, 36),
  // bãi xe
  P('bagac', 2800, 1720, 220, 110, 40),
  P('bike', 2820, 2180, 70, 160, 40),
  P('bike', 2910, 2180, 70, 160, 40),
  P('bike', 3000, 2180, 70, 160, 40),
  P('bicycle', 3180, 2180, 70, 160, 40),
  P('bicycle', 3270, 2180, 70, 160, 40),
]

const circles: MapDef['circles'] = [
  // bến
  { x: 640, y: 330, r: 22, kind: 'chum' },
  { x: 690, y: 344, r: 18, kind: 'chum' },
  { x: 800, y: 300, r: 22, kind: 'basket' },
  // hàng cá
  { x: 1340, y: 236, r: 22, kind: 'candong' },
  // hàng thịt
  { x: 1990, y: 430, r: 30, kind: 'thot' },
  // lối chợ
  { x: 700, y: 786, r: 18, kind: 'basket' },
  { x: 1560, y: 786, r: 18, kind: 'chum' },
  { x: 2700, y: 786, r: 18, kind: 'basket' },
  // hàng rau
  { x: 610, y: 1200, r: 32, kind: 'met' },
  { x: 180, y: 1530, r: 30, kind: 'met' },
  // nhà lồng
  { x: 2090, y: 1480, r: 22, kind: 'basket' },
  { x: 2090, y: 1584, r: 22, kind: 'basket' },
  { x: 1320, y: 1290, r: 18, kind: 'chum' },
  // quán chè
  { x: 2700, y: 1580, r: 18, kind: 'bin' },
  // cổng chợ: cây đa, cột cổng, cờ
  { x: 1272, y: 1880, r: 40, kind: 'trunk' },
  { x: 1290, y: 2326, r: 24, kind: 'gatepost' },
  { x: 1640, y: 2326, r: 24, kind: 'gatepost' },
  { x: 2095, y: 2335, r: 14, kind: 'flag' },
  // bãi xe
  { x: 2830, y: 1900, r: 30, kind: 'tires' },
]

const canopies: MapDef['canopies'] = [
  { x: 1272, y: 1850, r: 200, kind: 'da' },
  { x: 185, y: 1004, r: 99, kind: 'du' },
  { x: 615, y: 1004, r: 100, kind: 'du' },
  { x: 605, y: 1452, r: 101, kind: 'du' },
  { x: 1050, y: 2250, r: 95, kind: 'du' },
  { x: 1570, y: 1780, r: 91, kind: 'du' },
]

const tasks: TaskSpot[] = [
  T('nhat-trung-vit', 'Nhặt trứng vịt', 670, 640, 'ben', 'tap', 'eggs', 6),
  T('nhat-rac-kenh', 'Nhặt rác bờ kênh', 300, 320, 'ben', 'tap', 'paper', 6),
  T('cho-ca-an', 'Cho cá trong thau ăn', 1150, 500, 'ca', 'tap', 'fish', 6),
  T('cha-sap-ca', 'Chà sạp cá', 1080, 210, 'ca', 'scrub', 'table'),
  T('lau-thot', 'Lau thớt thịt', 1725, 225, 'thit', 'scrub', 'table'),
  T('don-tu-dong', 'Dọn tủ đông', 1705, 570, 'thit', 'sort', 'fridge'),
  T('xep-vai', 'Xếp vải lên sạp', 2330, 210, 'vai', 'sort', 'clothes'),
  T('sua-den-may-may', 'Sửa đèn máy may', 2250, 560, 'vai', 'wires', 'lamp'),
  T('thong-cong-cho', 'Thông bồn cầu', 3150, 220, 'wc', 'timing', 'plunger', 6),
  T('co-bon-cho', 'Cọ bồn rửa tay', 3220, 420, 'wc', 'scrub', 'tub'),
  T('quet-loi-cho', 'Quét lối chợ', 1180, 830, 'loi', 'tap', 'leaves', 6),
  T('tuoi-rau-cho', 'Tưới rau cho tươi', 185, 1150, 'rau', 'fill', 'veg', 6),
  T('nhat-la-ua', 'Nhặt lá úa', 615, 1150, 'rau', 'tap', 'leaves', 6),
  T('xep-hu-mam', 'Xếp hũ mắm', 1030, 1270, 'long', 'sort', 'boxes'),
  T('nhat-bao-nilong', 'Nhặt bao ni lông', 1330, 1060, 'long', 'tap', 'paper', 6),
  T('noi-den-sap', 'Nối dây đèn sạp', 1640, 1262, 'long', 'wires', 'lamp'),
  T('rot-tra-da', 'Rót trà đá', 2290, 1070, 'che', 'fill', 'tea', 6),
  T('nau-che', 'Nấu nồi chè', 2635, 1070, 'che', 'timing', 'rice', 6),
  T('gom-dua-muong', 'Gom đũa muỗng', 2460, 1560, 'che', 'tap', 'chopsticks', 6),
  T('xep-mi-goi', 'Xếp thùng mì gói', 2886, 1060, 'taphoa', 'sort', 'boxes'),
  T('lau-ban-than-tai', 'Lau bàn thờ Thần Tài', 3220, 1520, 'taphoa', 'scrub', 'altar'),
  T('xep-sot-ca-chua', 'Xếp sọt cà chua', 405, 2125, 'kho', 'sort', 'boxes'),
  T('bom-xe-day', 'Bơm bánh xe đẩy hàng', 290, 2040, 'kho', 'timing', 'pump', 6),
  T('thap-nhang-mieu', 'Thắp nhang miếu', 1272, 2110, 'cong', 'fill', 'incense', 6),
  T('quet-la-da', 'Quét lá đa', 1130, 1750, 'cong', 'tap', 'leaves', 6),
  T('keo-co-cho', 'Kéo cờ cổng chợ', 2040, 2300, 'cong', 'timing', 'flag', 6),
  T('do-dai', 'Dò đài phát thanh', 2630, 1840, 'bql', 'timing', 'tv', 6),
  T('noi-loa-cho', 'Nối dây loa chợ', 2640, 2200, 'bql', 'wires', 'speaker'),
  T('bom-xe-dap-cho', 'Bơm bánh xe đạp', 3225, 2120, 'baixe', 'timing', 'pump', 6),
  T('lau-ba-gac', 'Lau xe ba gác', 2950, 1880, 'baixe', 'scrub', 'car'),
]

/** Ổ rơm cho Gà Mái */
const nests: TaskSpot[] = [
  { id: 'o-ben-ghe', name: 'Ổ rơm bến ghe', x: 130, y: 640, room: 'ben', dur: 9, game: 'hold', theme: 'nest', nest: true },
  { id: 'o-kho-hang', name: 'Ổ rơm kho hàng', x: 650, y: 2310, room: 'kho', dur: 9, game: 'hold', theme: 'nest', nest: true },
  { id: 'o-bai-xe', name: 'Ổ rơm bãi xe', x: 3190, y: 1990, room: 'baixe', dur: 9, game: 'hold', theme: 'nest', nest: true },
]

const holes: Hole[] = [
  // mạng 0: dãy hàng trên
  { id: 'h-ben', x: 810, y: 650, room: 'ben', net: 0 },
  { id: 'h-thit', x: 2060, y: 660, room: 'thit', net: 0 },
  { id: 'h-vai', x: 2690, y: 640, room: 'vai', net: 0 },
  { id: 'h-wc', x: 3290, y: 660, room: 'wc', net: 0 },
  // mạng 1: phía đông
  { id: 'h-taphoa', x: 3290, y: 1220, room: 'taphoa', net: 1 },
  { id: 'h-baixe', x: 3290, y: 1760, room: 'baixe', net: 1 },
  { id: 'h-bql', x: 2240, y: 2300, room: 'bql', net: 1 },
  // mạng 2: phía tây + nhà lồng
  { id: 'h-rau', x: 110, y: 1580, room: 'rau', net: 2 },
  { id: 'h-kho', x: 330, y: 1980, room: 'kho', net: 2 },
  { id: 'h-cong', x: 850, y: 2300, room: 'cong', net: 2 },
  { id: 'h-long', x: 850, y: 1580, room: 'long', net: 2 },
]

export const CHO_QUE: MapDef = {
  id: 'cho',
  name: 'Chợ Quê',
  desc: 'Nhà lồng nhiều góc khuất, sân cổng chợ rộng, gọi họp bằng kẻng',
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
  bell: { x: 1855, y: 1880 },
  spawnAt: { x: 1855, y: 2085 },
  spawnR: [240, 150],
  bellName: 'kẻng Ban Quản Lý ở cổng chợ',
  bellRoom: 'cong',
  bellVerb: 'gõ kẻng',
  bellButton: 'Gõ kẻng',
  bellLegend: 'Kẻng chợ',
  breaker: { x: 600, y: 1732 },
  breakerWallY: 1670,
  fix: {
    breaker: { x: 600, y: 1732, name: 'Cầu dao', room: 'kho' },
    pipeA: { x: 1470, y: 640, name: 'Vòi nước hàng cá', room: 'ca' },
    pipeB: { x: 2900, y: 400, name: 'Van nước nhà vệ sinh', room: 'wc' },
    fire: { x: 2640, y: 1060, name: 'Bếp than quán chè', room: 'che' },
  },
  windows: [
    [3368, 300, 24, 140],
    [8, 1200, 24, 140],
    [8, 1950, 24, 140],
    [3368, 1200, 24, 140],
    [3368, 1950, 24, 140],
  ],
}
