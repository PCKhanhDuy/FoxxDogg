import type { Outfit } from './types'

/* Tủ đồ: trang phục + phụ kiện cho Chó Cỏ. Một ít có sẵn từ đầu (tủ đồ ban đầu),
   còn lại mở khoá dần theo thành tích chơi. Bot mặc ngẫu nhiên cho vui mắt. */

export type Slot = keyof Outfit

export interface Stats {
  games: number
  wins: number
  foxWins: number
  leWins: number
  tasks: number
  reports: number
  /** số lần cả nhà đuổi đúng Cáo mà mình có bầu */
  goodVotes: number
  /** số ván còn sống tới cuối */
  survived: number
  schoolGames: number
  tutorialDone: number
}

export const EMPTY_STATS: Stats = { games: 0, wins: 0, foxWins: 0, leWins: 0, tasks: 0, reports: 0, goodVotes: 0, survived: 0, schoolGames: 0, tutorialDone: 0 }

export interface Item {
  id: string
  slot: Slot
  name: string
  /** không có = có sẵn trong tủ đồ ban đầu */
  need?: { stat: keyof Stats; n: number; text: string }
}

export const SLOTS: { id: Slot; name: string }[] = [
  { id: 'head', name: 'Đầu' },
  { id: 'face', name: 'Mặt' },
  { id: 'neck', name: 'Cổ' },
  { id: 'body', name: 'Áo' },
]

const need = (stat: keyof Stats, n: number, text: string) => ({ stat, n, text })

export const ITEMS: Item[] = [
  // đầu
  { id: 'nonla', slot: 'head', name: 'Nón lá' },
  { id: 'luoitrai', slot: 'head', name: 'Mũ lưỡi trai' },
  { id: 'no', slot: 'head', name: 'Nơ hồng' },
  { id: 'mulen', slot: 'head', name: 'Mũ len', need: need('games', 3, 'Chơi 3 ván') },
  { id: 'baohiem', slot: 'head', name: 'Mũ bảo hiểm', need: need('games', 10, 'Chơi 10 ván') },
  { id: 'phot', slot: 'head', name: 'Mũ phớt', need: need('foxWins', 1, 'Thắng 1 ván phe Cáo') },
  { id: 'tainghe', slot: 'head', name: 'Tai nghe', need: need('tasks', 30, 'Làm xong 30 việc') },
  { id: 'vonghoa', slot: 'head', name: 'Vòng hoa', need: need('leWins', 1, 'Thắng 1 ván Phe Lẻ') },
  { id: 'vuongmien', slot: 'head', name: 'Vương miện giấy', need: need('wins', 10, 'Thắng 10 ván') },
  // mặt
  { id: 'kinhtron', slot: 'face', name: 'Kính tròn' },
  { id: 'kinhram', slot: 'face', name: 'Kính râm', need: need('wins', 3, 'Thắng 3 ván') },
  { id: 'kinhtim', slot: 'face', name: 'Kính trái tim', need: need('games', 5, 'Chơi 5 ván') },
  { id: 'khautrang', slot: 'face', name: 'Khẩu trang', need: need('goodVotes', 1, 'Bầu đuổi trúng Cáo 1 lần') },
  { id: 'rau', slot: 'face', name: 'Râu mép', need: need('foxWins', 3, 'Thắng 3 ván phe Cáo') },
  // cổ
  { id: 'khanquang', slot: 'neck', name: 'Khăn quàng đỏ' },
  { id: 'nocovat', slot: 'neck', name: 'Nơ cổ' },
  { id: 'chuong', slot: 'neck', name: 'Chuông vàng', need: need('reports', 5, 'Báo xác 5 lần') },
  { id: 'khanran', slot: 'neck', name: 'Khăn rằn', need: need('tutorialDone', 1, 'Học xong bài hướng dẫn') },
  { id: 'daychuyen', slot: 'neck', name: 'Dây chuyền', need: need('wins', 20, 'Thắng 20 ván') },
  // áo
  { id: 'aothun', slot: 'body', name: 'Áo thun' },
  { id: 'yem', slot: 'body', name: 'Yếm' },
  { id: 'aomua', slot: 'body', name: 'Áo mưa', need: need('schoolGames', 3, 'Chơi 3 ván ở Trường Làng') },
  { id: 'aobaba', slot: 'body', name: 'Áo bà ba', need: need('survived', 5, 'Sống tới cuối 5 ván') },
  { id: 'aolen', slot: 'body', name: 'Áo len', need: need('games', 20, 'Chơi 20 ván') },
]

export const itemById = (id?: string) => ITEMS.find((i) => i.id === id)

export const isUnlocked = (it: Item, s: Stats) => !it.need || s[it.need.stat] >= it.need.n

/** món mới mở khi chỉ số đổi từ a sang b */
export function newlyUnlocked(a: Stats, b: Stats) {
  return ITEMS.filter((it) => it.need && !isUnlocked(it, a) && isUnlocked(it, b))
}

/** đồ ngẫu nhiên cho bot: mỗi chỗ có khoảng một nửa cơ hội được mặc */
export function randomOutfit(rand = Math.random): Outfit {
  const o: Outfit = {}
  for (const s of SLOTS) {
    if (rand() < (s.id === 'face' ? 0.3 : 0.5)) {
      const pool = ITEMS.filter((i) => i.slot === s.id)
      o[s.id] = pool[Math.floor(rand() * pool.length)].id
    }
  }
  return o
}
