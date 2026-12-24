import { P, T, wallKit, type Hole, type MapDef, type Prop, type Rect, type Room, type TaskSpot } from './kit'

/* Bản đồ "Nhà Ông Bảy" — 3200×2400, nhìn từ trên xuống.
   Ba dãy phòng + một hành lang dài. Tường chặn cả đường đi lẫn tầm nhìn. */

const W = 3200
const H = 2400
const { gaps, hWall, vWall, outer } = wallKit()

const rooms: Room[] = [
  { id: 'ngu', name: 'Phòng Ngủ', x: 40, y: 40, w: 860, h: 760, floor: 'wood', amb: 'clock' },
  { id: 'tam', name: 'Phòng Tắm', x: 928, y: 40, w: 572, h: 760, floor: 'tileBlue', amb: 'drip' },
  { id: 'sach', name: 'Thư Phòng', x: 1528, y: 40, w: 672, h: 760, floor: 'woodDark' },
  { id: 'be', name: 'Phòng Bé', x: 2228, y: 40, w: 932, h: 760, floor: 'carpet', amb: 'musicbox' },
  { id: 'hl', name: 'Hành Lang', x: 40, y: 828, w: 3120, h: 132, floor: 'wood', label: { x: 1200, y: 894 } },
  { id: 'bep', name: 'Nhà Bếp', x: 40, y: 988, w: 860, h: 732, floor: 'checker', amb: 'hum' },
  { id: 'an', name: 'Phòng Ăn', x: 928, y: 988, w: 572, h: 732, floor: 'wood' },
  { id: 'khach', name: 'Phòng Khách', x: 1528, y: 988, w: 972, h: 732, floor: 'tile', amb: 'clock' },
  { id: 'tho', name: 'Phòng Thờ', x: 2528, y: 988, w: 632, h: 732, floor: 'woodRed', amb: 'chime' },
  { id: 'kho', name: 'Nhà Kho', x: 40, y: 1748, w: 660, h: 612, floor: 'concrete' },
  { id: 'san', name: 'Sân Sau', x: 728, y: 1748, w: 972, h: 612, floor: 'grass', amb: 'birds' },
  { id: 'gara', name: 'Gara', x: 1728, y: 1748, w: 772, h: 612, floor: 'concrete', amb: 'metal' },
  { id: 'giat', name: 'Phòng Giặt', x: 2528, y: 1748, w: 632, h: 612, floor: 'tile', amb: 'humLow' },
]

const walls: Rect[] = [
  ...outer(W, H),
  // ngang
  ...hWall(800, 40, 3160, [450, 1200, 1850, 2700]),
  ...hWall(960, 40, 3160, [680, 1220, [2000, 220], 2610]),
  ...hWall(1720, 40, 3160, [350, 1200, 1620, 2150, 2850]),
  // dọc dãy trên
  ...vWall(900, 40, 800, [420]),
  ...vWall(1500, 40, 800, []),
  ...vWall(2200, 40, 800, [420]),
  // dọc dãy giữa
  ...vWall(900, 988, 1720, [1350]),
  ...vWall(1500, 988, 1720, [[1350, 180]]),
  ...vWall(2500, 988, 1720, [1350]),
  // dọc dãy dưới
  ...vWall(700, 1748, 2360, [2050]),
  ...vWall(1700, 1748, 2360, [2050]),
  ...vWall(2500, 1748, 2360, [2050]),
]

const props: Prop[] = [
  // phòng ngủ
  P('bed', 120, 120, 300, 360, 30),
  P('nightstand', 48, 120, 64, 64, 30),
  P('nightstand', 428, 120, 64, 64, 30),
  P('dresser', 512, 54, 110, 60, 44),
  P('wardrobe', 640, 50, 230, 90, 104),
  P('vanity', 770, 600, 110, 70, 34),
  // phòng tắm
  P('bathtub', 960, 60, 300, 150, 30),
  P('toilet', 1380, 60, 80, 100, 26),
  P('sink', 1400, 320, 90, 200, 40),
  P('towelshelf', 940, 560, 56, 130, 44),
  // thư phòng
  P('desk', 1600, 80, 260, 110, 40),
  P('bookshelf', 1980, 50, 200, 70, 110),
  P('bookshelfV', 1540, 400, 70, 260, 56),
  P('armchair', 1900, 500, 110, 110, 30),
  P('sidetable', 2034, 540, 56, 56, 34),
  // phòng bé
  P('kidbed', 2950, 70, 180, 280, 26),
  P('toybox', 2300, 70, 140, 90, 40),
  P('kiddesk', 2600, 60, 200, 80, 36),
  P('kidshelf', 2244, 560, 60, 180, 40),
  // hành lang
  P('shoerack', 52, 840, 60, 108, 40),
  // bếp
  P('counter', 50, 1000, 510, 80, 40),
  P('fridge', 790, 1000, 100, 90, 118),
  P('island', 300, 1350, 220, 130, 36),
  P('pantry', 50, 1200, 70, 220, 46),
  // phòng ăn
  P('cabinet', 940, 1000, 150, 70, 96),
  P('dtable', 1060, 1180, 300, 180, 30),
  // phòng khách
  P('tv', 1550, 1000, 200, 60, 70),
  P('coffee', 1780, 1260, 200, 120, 20),
  P('sofa', 1680, 1570, 400, 90, 34),
  P('armchair', 2200, 1250, 90, 90, 30),
  P('tank', 2300, 1000, 180, 70, 80),
  P('sidetable', 2104, 1596, 56, 56, 34),
  // phòng thờ
  P('altar', 2720, 1000, 320, 100, 90),
  P('trangky', 2650, 1400, 220, 120, 30),
  P('pclock', 3092, 1250, 52, 56, 130),
  // nhà kho
  P('shelf', 50, 1760, 220, 70, 104),
  P('shelfV', 50, 2050, 80, 290, 110),
  P('boxes', 400, 2200, 120, 100, 50),
  P('boxes2', 540, 2250, 90, 80, 40),
  P('sacks', 420, 1990, 110, 70, 30),
  // sân sau
  P('coop', 760, 1770, 240, 150, 60),
  P('vegbed', 1000, 2150, 260, 80, 10),
  P('clothesline', 1290, 2318, 230, 14, 78, false),
  // gara
  P('car', 1900, 1820, 200, 380, 50),
  P('bike', 2300, 1850, 70, 160, 40),
  P('bench', 1740, 1760, 70, 180, 40),
  P('toolbox', 1750, 2270, 80, 56, 30),
  // phòng giặt
  P('washer', 2560, 1760, 220, 100, 84),
  P('rack', 2900, 1950, 200, 70, 50),
  P('laundryshelf', 2990, 1756, 150, 56, 50),
  P('ironing', 2780, 2290, 150, 44, 40),
]

const circles: MapDef['circles'] = [
  { x: 700, y: 858, r: 22, kind: 'pot' },
  { x: 1650, y: 858, r: 22, kind: 'pot' },
  { x: 2450, y: 858, r: 22, kind: 'pot' },
  { x: 1562, y: 1690, r: 24, kind: 'pot' },
  { x: 2470, y: 1690, r: 24, kind: 'pot' },
  { x: 1450, y: 1950, r: 30, kind: 'trunk' },
  { x: 1620, y: 2290, r: 45, kind: 'tank' },
  { x: 2700, y: 2250, r: 30, kind: 'basket' },
  // thêm khi vẽ lại
  { x: 2690, y: 1070, r: 18, kind: 'vase' },
  { x: 3070, y: 1070, r: 18, kind: 'vase' },
  { x: 1575, y: 1830, r: 42, kind: 'well' },
  { x: 1040, y: 1806, r: 24, kind: 'chum' },
  { x: 1092, y: 1796, r: 20, kind: 'chum' },
  { x: 1280, y: 2330, r: 8, kind: 'post' },
  { x: 1530, y: 2330, r: 8, kind: 'post' },
  { x: 2450, y: 1800, r: 30, kind: 'tires' },
  { x: 860, y: 1300, r: 18, kind: 'bin' },
  { x: 1450, y: 1040, r: 22, kind: 'pot' },
]

const canopies: MapDef['canopies'] = [{ x: 1450, y: 1930, r: 150, kind: 'cay' }]


const tasks: TaskSpot[] = [
  T('cat-do', 'Cất quần áo vô tủ', 750, 200, 'ngu', 'sort', 'clothes'),
  T('don-giuong', 'Nhặt gối dọn giường', 270, 535, 'ngu', 'tap', 'pillows', 6),
  T('cha-bon', 'Chà bồn tắm', 1110, 265, 'tam', 'scrub', 'tub'),
  T('thong-cong', 'Thông bồn cầu', 1420, 215, 'tam', 'timing', 'plunger', 6),
  T('sua-den', 'Sửa đèn bàn', 1730, 245, 'sach', 'wires', 'lamp'),
  T('xep-sach', 'Xếp sách lên kệ', 2080, 175, 'sach', 'sort', 'books'),
  T('nhat-do-choi', 'Nhặt đồ chơi', 2650, 430, 'be', 'tap', 'toys', 6),
  T('cai-bao-thuc', 'Tắt báo thức', 3040, 410, 'be', 'switches', 'alarm', 6),
  T('tuoi-cay', 'Tưới chậu cây', 1650, 915, 'hl', 'fill', 'plant', 6),
  T('rua-chen', 'Rửa chén', 250, 1135, 'bep', 'scrub', 'dish'),
  T('nau-com', 'Nấu cơm', 470, 1135, 'bep', 'timing', 'rice', 6),
  T('don-tu-lanh', 'Dọn tủ lạnh', 840, 1145, 'bep', 'sort', 'fridge'),
  T('lau-ban', 'Lau bàn ăn', 1210, 1415, 'an', 'scrub', 'table'),
  T('xep-dua', 'Xếp đũa muỗng', 1015, 1125, 'an', 'tap', 'chopsticks', 6),
  T('cho-ca', 'Cho cá ăn', 2390, 1125, 'khach', 'tap', 'fish', 6),
  T('do-kenh', 'Dò kênh tivi', 1650, 1115, 'khach', 'timing', 'tv', 6),
  T('thap-nhang', 'Thắp nhang', 2880, 1160, 'tho', 'fill', 'incense', 6),
  T('lau-ban-tho', 'Lau bàn thờ', 2640, 1150, 'tho', 'scrub', 'altar'),
  T('xep-thung', 'Xếp thùng đồ', 300, 1910, 'kho', 'sort', 'boxes'),
  T('nhat-trung', 'Nhặt trứng gà', 880, 1985, 'san', 'tap', 'eggs', 6),
  T('tuoi-rau', 'Tưới luống rau', 1130, 2110, 'san', 'fill', 'veg', 6),
  T('quet-la', 'Quét lá sân', 1450, 2120, 'san', 'tap', 'leaves', 6),
  T('lau-xe', 'Lau xe hơi', 2160, 2030, 'gara', 'scrub', 'car'),
  T('bom-xe', 'Bơm bánh xe máy', 2335, 2070, 'gara', 'timing', 'pump', 6),
  T('giat-do', 'Cài máy giặt', 2670, 1915, 'giat', 'switches', 'washer', 6),
  T('phan-loai-do', 'Phân loại đồ giặt', 2960, 2100, 'giat', 'sort', 'laundry'),
]

/** Ổ rơm cho Gà Mái */
const nests: TaskSpot[] = [
  { id: 'o-san', name: 'Ổ rơm sân sau', x: 820, y: 2290, room: 'san', dur: 9, game: 'hold', theme: 'nest', nest: true },
  { id: 'o-kho', name: 'Ổ rơm nhà kho', x: 250, y: 2280, room: 'kho', dur: 9, game: 'hold', theme: 'nest', nest: true },
  { id: 'o-giat', name: 'Ổ trong giỏ đồ giặt', x: 3070, y: 2280, room: 'giat', dur: 9, game: 'hold', theme: 'nest', nest: true },
]

const holes: Hole[] = [
  // mạng 0: dãy phòng trên
  { id: 'h-ngu', x: 620, y: 700, room: 'ngu', net: 0 },
  { id: 'h-tam', x: 1250, y: 700, room: 'tam', net: 0 },
  { id: 'h-sach', x: 2120, y: 690, room: 'sach', net: 0 },
  // mạng 1: dọc phía đông
  { id: 'h-be', x: 3080, y: 720, room: 'be', net: 1 },
  { id: 'h-tho', x: 3080, y: 1640, room: 'tho', net: 1 },
  { id: 'h-giat', x: 3080, y: 2300, room: 'giat', net: 1 },
  { id: 'h-khach', x: 2390, y: 1590, room: 'khach', net: 1 },
  // mạng 2: dãy dưới phía tây
  { id: 'h-bep', x: 120, y: 1640, room: 'bep', net: 2 },
  { id: 'h-kho', x: 640, y: 2050, room: 'kho', net: 2 },
  { id: 'h-san', x: 1620, y: 2100, room: 'san', net: 2 },
  { id: 'h-gara', x: 2440, y: 2300, room: 'gara', net: 2 },
]

export const NHA_ONG_BAY: MapDef = {
  id: 'nha',
  name: 'Nhà Ông Bảy',
  desc: '13 phòng trong nhà, hành lang dài, tường chắn tầm nhìn',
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
  bell: { x: 1880, y: 1320 },
  bellName: 'chuông bàn trà Phòng Khách',
  bellRoom: 'khach',
  bellVerb: 'bấm chuông',
  bellButton: 'Bấm chuông',
  bellLegend: 'Chuông họp',
  breaker: { x: 600, y: 1812 },
  breakerWallY: 1750,
  fix: {
    breaker: { x: 600, y: 1812, name: 'Cầu dao', room: 'kho' },
    pipeA: { x: 1330, y: 430, name: 'Van nước nhà tắm', room: 'tam' },
    pipeB: { x: 2880, y: 1830, name: 'Van nước phòng giặt', room: 'giat' },
    fire: { x: 420, y: 1130, name: 'Bếp ga', room: 'bep' },
  },
  windows: [
    [300, 8, 140, 24],
    [1100, 8, 120, 24],
    [1650, 8, 130, 24],
    [2480, 8, 140, 24],
    [2820, 8, 140, 24],
    [8, 300, 24, 140],
    [8, 1250, 24, 140],
    [3168, 300, 24, 140],
    [3168, 1250, 24, 140],
    [3168, 1950, 24, 140],
  ],
}
