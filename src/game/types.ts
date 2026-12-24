import type { Coat } from '../art/ChoCo'

export type Team = 'cho' | 'cao' | 'le'
export type RoleId =
  | 'cho'
  | 'cho-nv'
  | 'cho-dh'
  | 'cho-canh'
  | 'cho-bao'
  | 'cho-tt'
  | 'cho-san'
  | 'cho-nghe'
  | 'cho-bv'
  | 'cao'
  | 'cao-ht'
  | 'cao-th'
  | 'cao-bay'
  | 'cao-xac'
  | 'ga-mai'
  | 'meo-muop'
  | 'chon'
  | 'qua'
  | 'heo'
/** chiêu bấm lúc đang chơi */
export type Skill = 'arrest' | 'sniff' | 'disguise' | 'lockdoor' | 'invis' | 'trap' | 'hidebody' | 'shoot' | 'bug' | 'guard'
/** chiêu dùng trong cuộc họp */
export type MeetSkill = 'inspect' | 'guess'
export type SabKind = 'blackout' | 'doors' | 'pipe' | 'fire'

export interface RoleDef {
  id: RoleId
  name: string
  team: Team
  canKill: boolean
  /** việc nhà của vai này có tính vào thanh tiến độ chung không */
  realTasks: boolean
  goal: string
  short: string
  /** chiêu riêng của vai đặc biệt */
  skill?: Skill
  /** vai đặc biệt (chỉ có khi bật "Vai đặc biệt") */
  special?: boolean
  /** chui được Hang Cáo */
  vents?: boolean
  /** chiêu trong cuộc họp */
  meetSkill?: MeetSkill
}

export interface Settings {
  players: number // 6–12
  foxes: number
  neutrals: number
  killCooldown: number // giây
  discussTime: number
  voteTime: number
  tasksPerPlayer: number
  meetingsPerPlayer: number
  revealOnEject: boolean
  /** chia vai đặc biệt: Chó Nghiệp Vụ, Chó Đánh Hơi, Cáo Hoá Trang */
  specialRoles: boolean
  /** chỉ để thử: ép vai cho người chơi */
  myRole: 'random' | RoleId
  /** bản đồ: id trong MAPS hoặc 'random' */
  map: string
}

export interface Vec {
  x: number
  y: number
}

export interface TaskRef {
  spotId: string
  done: boolean
}

export interface BotBrain {
  path: Vec[]
  goal: 'task' | 'wander' | 'hunt' | 'report' | 'flee' | 'bell' | 'idle' | 'fix' | 'vent' | 'chase' | 'hide'
  /** đang chạy đi sửa chỗ nào (cầu dao, van nước, bếp) */
  fixKey?: string
  goalSpot?: string
  targetId?: number
  bodyId?: number
  wait: number
  repathT: number
  sus: Record<number, number>
  knownKiller?: number
  dest?: Vec
  huntT: number
  stuckT: number
  lx: number
  ly: number
  /** lần cuối tận mắt thấy từng người: lúc nào, ở đâu */
  seen: Record<number, { t: number; x: number; y: number }>
  scanT: number
  /** ai đã bị mình thấy quanh chỗ đó ngay trước lúc có người chết: id xác → danh sách */
  nearKill: Record<number, number[]>
}

export interface Player {
  id: number
  name: string
  coat: Coat
  isBot: boolean
  role: RoleId
  x: number
  y: number
  facing: 1 | -1
  moving: boolean
  walkT: number
  alive: boolean
  killCd: number
  meetingsLeft: number
  tasks: TaskRef[]
  working: { spotId: string; t: number } | null
  /** thời điểm hết loé nguyên hình (Cáo vừa cắn) */
  revealUntil: number
  bot?: BotBrain
  /** lý do chết, để hiện ở màn kết */
  fate?: string
  /** hồi chiêu riêng (bắt, hoá trang) */
  skillCd: number
  /** đang hoá trang thành ai, tới lúc nào */
  disguise?: { as: number; until: number }
  /** hồi chui hang */
  ventCd: number
  /** Chó Đánh Hơi: những xác đã ngửi */
  clues: { body: number; a: number; b: number }[]
  /** tàng hình tới lúc nào */
  invisUntil: number
  /** dính bẫy, đứng im tới lúc nào */
  stunUntil: number
  /** các phòng đã đi qua từ cuộc họp trước (Thám Tử soi) */
  trail: string[]
  /** Heo Ỉn: người thương */
  lover?: number
  /** đã dùng chiêu họp trong cuộc họp này / Quạ đã đoán */
  meetUsed?: boolean
  /** lúc vừa ló ra khỏi hang (để vẽ hoạt hình trồi lên) */
  ventT: number
  /** Chó Thợ Săn: số viên đạn còn lại */
  ammo?: number
  /** được Chó Bảo Vệ che tới lúc nào, và ai che */
  guardUntil: number
  guardBy?: number
  /** trang phục, phụ kiện */
  outfit: Outfit
}

/** trang phục: id món đồ ở từng chỗ (không có = để trống) */
export interface Outfit {
  head?: string
  face?: string
  neck?: string
  body?: string
}

/** máy nghe lén của Chó Nghe Lén */
export interface Bug {
  owner: number
  room: string
  /** tên những ai đi vào phòng (thấy sao ghi vậy — đội lốt thì ghi tên cái lốt) */
  heard: string[]
  /** tiếng động lạ */
  events: string[]
}

export interface Body {
  id: number // = id người chết
  x: number
  y: number
  t: number
  killerId: number
}

export interface Tutorial {
  step: 'move' | 'map' | 'task' | 'body' | 'vote' | 'done'
  sx: number
  sy: number
  mapSeen: boolean
  t: number
}

export interface ChatLine {
  from: number
  text: string
  t: number
}

export interface Meeting {
  reason: 'report' | 'bell'
  callerId: number
  bodyId?: number
  t: number
  votes: Record<number, number | 'skip'>
  chat: ChatLine[]
  plan: { at: number; from: number; text: string }[]
  voteAt: Record<number, number>
  /** ai ở phòng nào lúc gọi họp */
  where: Record<number, string>
  /** ghi chú riêng từng người (Thám Tử soi ra gì) */
  notes: Record<number, string[]>
}

export interface Eject {
  playerId: number | null
  title: string
  sub: string
  t: number
}

export interface Win {
  kind: 'cho' | 'cao' | 'chon' | 'meo' | 'qua'
  title: string
  text: string
  winners: number[]
}

export interface Toast {
  id: number
  text: string
  t: number
  tone?: 'good' | 'bad' | 'info'
}

export interface Game {
  t: number
  phase: 'play' | 'meeting' | 'eject' | 'end'
  players: Player[]
  bodies: Body[]
  settings: Settings
  meId: number
  meeting?: Meeting
  eject?: Eject
  win?: Win
  taskTotal: number
  toasts: Toast[]
  /** lần bị cắn gần nhất của mình, để hiện màn "bạn bị cắn" */
  myDeath?: { killerId: number; t: number }
  seq: number
  /** đang cúp điện: lúc bắt đầu + tiến độ bật cầu dao */
  blackout?: { t0: number; fix: number }
  /** sự kiện cho âm thanh / hiệu ứng, giao diện đọc rồi xoá */
  fx: Fx[]
  /** cửa đang khoá: id cửa → lúc mở lại */
  doors: Record<string, number>
  /** bẫy của Cáo Bẫy */
  traps: { id: number; x: number; y: number; owner: number }[]
  /** sự cố gấp: không sửa kịp là phe Cáo thắng */
  crisis?: Crisis
  /** nhật ký ván cho màn tổng kết */
  log: LogEntry[]
  /** ván chơi thử có hướng dẫn */
  tutorial?: Tutorial
  /** hồi chiêu phá hoại chung của phe Cáo */
  sabCd: number
  /** bản đồ của ván */
  mapId: string
  /** máy nghe lén đang gắn */
  bugs: Bug[]
  /** thành tích của người chơi trong ván (để mở khoá đồ) */
  mine: { reports: number; goodVotes: number }
}

export type FxKind =
  | 'kill'
  | 'report'
  | 'bell'
  | 'task'
  | 'blackout'
  | 'power'
  | 'vent'
  | 'arrest'
  | 'sniff'
  | 'disguise'
  | 'eject'
  | 'win'
  | 'lose'
  | 'door'
  | 'trap'
  | 'invis'
  | 'howl'
  | 'alarm'
  | 'fixed'
  | 'hide'
  | 'shot'
  | 'bug'
  | 'guard'
  | 'block'

export interface Crisis {
  kind: 'pipe' | 'fire'
  t0: number
  dur: number
  /** tiến độ sửa của từng chỗ */
  prog: Record<string, number>
  /** van nước: chỗ này sửa xong lúc nào (giữ được vài giây) */
  doneAt: Record<string, number>
}

export interface LogEntry {
  t: number
  kind: 'kill' | 'arrest' | 'misarrest' | 'eject' | 'skip' | 'meeting' | 'sab' | 'vent' | 'grief' | 'guess' | 'block'
  text: string
  /** ai bầu ai trong buổi họp (chỉ có ở eject/skip) */
  votes?: Record<number, number | 'skip'>
}
export interface Fx {
  k: FxKind
  x?: number
  y?: number
}

export interface Input {
  mx: number
  my: number
  use: boolean
  kill: boolean
  report: boolean
  bell: boolean
  sabotage: false | { kind: SabKind; room?: string }
  skill: boolean
  vent: boolean
}
