import { DEFAULT_SETTINGS } from './roles'
import { TASKS, blocked } from './map'
import { lineOfSight } from './vision'
import { createGame, isFox, logEv, me } from './sim'
import type { Game, Outfit, Player, Tutorial } from './types'

/* Ván chơi thử có hướng dẫn: 6 người, bạn là Chó Cỏ, 1 Cáo do máy chơi.
   Từng bước: đi lại → mở bản đồ → làm một việc → phát hiện xác, báo → họp, đuổi Cáo. */

export function createTutorial(name: string, coatIdx: number, outfit?: Outfit): Game {
  const g = createGame(
    {
      ...DEFAULT_SETTINGS,
      players: 6,
      foxes: 1,
      neutrals: 0,
      specialRoles: false,
      myRole: 'cho',
      tasksPerPlayer: 3,
      discussTime: 20,
      voteTime: 25,
      revealOnEject: true,
    },
    { name, coatIdx, outfit },
  )
  // máy làm nhiều việc hơn để ván không tự kết thúc trước khi bạn học xong
  for (const p of g.players) {
    if (!p.isBot) continue
    const have = new Set(p.tasks.map((t) => t.spotId))
    for (const t of TASKS) {
      if (p.tasks.length >= 8) break
      if (!have.has(t.id)) p.tasks.push({ spotId: t.id, done: false })
    }
  }
  g.taskTotal = g.players.reduce((s, p) => s + p.tasks.length, 0)
  const m = me(g)
  g.tutorial = { step: 'move', sx: m.x, sy: m.y, mapSeen: false, t: 0 }
  return g
}

export const COACH: Record<Tutorial['step'], { title: string; text: string }> = {
  move: { title: 'Đi lại', text: 'Kéo cần điều khiển góc trái (máy tính: WASD hoặc phím mũi tên) để đi quanh nhà.' },
  map: { title: 'Xem bản đồ', text: 'Bấm nút Bản đồ (phím M) — chấm vàng là việc của bạn, chuông họp ở Phòng Khách.' },
  task: { title: 'Làm một việc', text: 'Đi theo mũi tên vàng dưới chân tới chỗ có việc, rồi bấm Làm (phím E).' },
  body: { title: 'Có chuyện rồi!', text: 'Có người vừa bị cắn gần đây. Lại gần xác rồi bấm Báo để gọi cả nhà họp.' },
  vote: { title: 'Họp và bỏ phiếu', text: 'Đọc mọi người nói gì. Hết giờ bàn bạc thì chạm vào kẻ đáng nghi rồi bấm Đuổi.' },
  done: { title: 'Xong bài học', text: 'Bạn đã biết đủ để chơi thật. Về sảnh, bấm Chơi với máy và thử vai khác nhé!' },
}

function scriptedKill(g: Game) {
  const m = me(g)
  const fox = g.players.find((p) => isFox(p))!
  // nạn nhân: một Chó máy, xác đặt cách bạn vài bước để dễ thấy
  const victim = g.players.filter((p) => p.isBot && p.alive && !isFox(p)).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0] as Player | undefined
  if (!victim) return
  // chỗ trống quanh bạn, nhìn thấy được từ chỗ bạn đứng
  let bx = m.x + 50
  let by = m.y
  outer: for (const d of [160, 120, 90]) {
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2
      const x = m.x + Math.cos(a) * d
      const y = m.y + Math.sin(a) * d
      if (!blocked(x, y, 30) && lineOfSight(m, { x, y })) {
        bx = x
        by = y
        break outer
      }
    }
  }
  victim.alive = false
  victim.working = null
  victim.fate = `Bị ${fox.name} cắn`
  g.bodies.push({ id: victim.id, x: bx, y: by, t: g.t, killerId: fox.id })
  logEv(g, 'kill', `${fox.name} (Cáo) cắn ${victim.name}`)
  g.fx.push({ k: 'kill', x: bx, y: by })
  // các Chó máy "nhớ" đã thấy Cáo lảng vảng chỗ đó
  for (const p of g.players) if (p.bot && !isFox(p)) {
    p.bot.sus[fox.id] = 80
    p.bot.knownKiller = fox.id
  }
}

/** gọi mỗi khung hình khi đang ở ván hướng dẫn */
export function stepTutorial(g: Game, dt: number, mapOpen: boolean) {
  const tu = g.tutorial
  if (!tu) return
  tu.t += dt
  const m = me(g)
  const fox = g.players.find((p) => isFox(p))
  // Cáo máy không tự cắn, không phá — chỉ có màn cắn theo kịch bản
  if (fox) fox.killCd = Math.max(fox.killCd, 99)
  g.sabCd = Math.max(g.sabCd, 99)
  if (mapOpen) tu.mapSeen = true
  if (g.phase === 'end') {
    tu.step = 'done'
    return
  }
  if (g.phase === 'meeting' || g.phase === 'eject') {
    if (tu.step !== 'vote' && g.phase === 'meeting' && fox && g.meeting) {
      const talker = g.players.find((p) => p.isBot && p.alive && !isFox(p))
      if (talker) g.meeting.chat.push({ from: talker.id, text: `t thấy ${fox.name} lượn lờ gần xác đó nha, sus thật sự 👀`, t: g.meeting.t })
    }
    tu.step = 'vote'
    return
  }
  switch (tu.step) {
    case 'move':
      if (Math.hypot(m.x - tu.sx, m.y - tu.sy) > 140) tu.step = 'map'
      break
    case 'map':
      if (tu.mapSeen && !mapOpen) tu.step = 'task'
      break
    case 'task':
      if (m.tasks.some((t) => t.done)) {
        tu.step = 'body'
        tu.t = 0
      }
      break
    case 'body':
      if (tu.t > 2.5 && !g.bodies.length) scriptedKill(g)
      break
  }
}
