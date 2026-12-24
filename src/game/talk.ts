import { ALL_SPOTS, roomName } from './map'
import { ROLES } from './roles'
import { isFox, pick, rand, shuffle } from './sim'
import type { Game, Meeting, Player } from './types'

/* Lời thoại bot trong cuộc họp — giọng GenZ. */

/** Câu đã nói trong cuộc họp này — tránh hai bot nói y chang nhau */
const used = new Set<string>()
function say(options: string[]): string {
  const fresh = options.filter((o) => !used.has(o))
  const line = pick(fresh.length ? fresh : options)
  used.add(line)
  return line
}

function others(g: Game, p: Player, filter: (q: Player) => boolean = () => true) {
  return g.players.filter((q) => q.alive && q.id !== p.id && filter(q))
}

function lastTaskName(p: Player) {
  const done = p.tasks.filter((t) => t.done)
  const t = done.length ? done[done.length - 1] : p.tasks[0]
  return t ? ALL_SPOTS[t.spotId].name.toLowerCase() : 'việc nhà'
}

function linesFor(g: Game, m: Meeting, p: Player): string[] {
  const out: string[] = []
  const here = m.where[p.id]
  const body = m.bodyId !== undefined ? g.bodies.find((b) => b.id === m.bodyId) : undefined
  const victim = body ? g.players[body.id].name : ''
  const bodyRoom = body ? roomName(body.x, body.y) : ''
  const b = p.bot!
  const k = b.knownKiller !== undefined ? g.players[b.knownKiller] : undefined

  if (p.role === 'meo-muop') {
    out.push(
      say([
        'Hehe đoán xem ai là Cáo 😼',
        'T không nói đâu, vote t thử đi rồi biết',
        'Ủa sao ai cũng nhìn t vậy, t có làm gì đâu... chắc vậy',
        `Nãy t ở ${here}, mà thôi khỏi tin t cũng được`,
        'Cáo hả? Biết đâu là t đó 👀',
      ]),
    )
    return out
  }

  if (isFox(p) || p.role === 'chon') {
    if (m.callerId === p.id && m.reason === 'report') out.push(`Ủa t mới đi ngang ${bodyRoom} là thấy ${victim} nằm đó rồi 😨`)
    const dogs = others(g, p, (q) => !isFox(q))
    const r = Math.random()
    if (r < 0.4 && dogs.length) {
      const x = pick(dogs)
      out.push(say([`${x.name} nãy giờ lảng vảng một mình, sus lắm nha`, `T thấy ${x.name} đi hướng ${bodyRoom || m.where[x.id]} đó`, `Vote ${x.name} đi mấy ní, linh cảm t mách vậy`]))
    } else if (r < 0.8) {
      out.push(say([`T ở ${here} ${lastTaskName(p)} nãy giờ nha`, `Có ai đi ngang ${here} thấy t hông, t làm việc mà`, 'Chưa chắc ai hết, skip cho an toàn đi']))
    } else {
      out.push(say(['Gì căng vậy trời', 'T mới tới, chưa thấy gì hết', 'Ủa ai bấm chuông vậy, đang làm dở 😩']))
    }
    return out
  }

  // Chó Đánh Hơi khai mùi vừa ngửi
  const clue = p.clues[p.clues.length - 1]
  if (clue && (g.players[clue.a].alive || g.players[clue.b].alive) && !(k && k.alive)) {
    const A = g.players[clue.a].name
    const B = g.players[clue.b].name
    out.push(say([`T là Chó Đánh Hơi nè. Ngửi xác ${g.players[clue.body].name} thấy mùi ${A} với ${B}, một trong hai đứa đó`, `Mũi t không bao giờ sai: ${A} hoặc ${B} á`]))
    return out
  }

  // Chó Cỏ / Gà Mái
  if (k && k.alive) {
    out.push(
      say([
        `T thấy tận mắt ${k.name} cắn người! Lộ nguyên hình Cáo luôn á 😤`,
        `${k.name} là Cáo nha mấy ní, t thấy rõ ràng ở ${m.where[k.id]}`,
        `VOTE ${k.name.toUpperCase()}! T đứng ngay đó mà`,
      ]),
    )
    return out
  }
  if (m.callerId === p.id) {
    out.push(m.reason === 'report' ? `Xác ${victim} nằm ở ${bodyRoom} nè, ai ở gần đó khai mau` : 'T bấm chuông vì thấy kỳ kỳ, có ai thấy gì hông?')
  }
  if (p.role === 'ga-mai' && Math.random() < 0.5) {
    out.push(`T ấp trứng ở ${here}, không có thấy gì hết á`)
    return out
  }
  const sus = Object.entries(b.sus)
    .map(([id, v]) => ({ q: g.players[Number(id)], v }))
    .filter((x) => x.q.alive && x.q.id !== p.id)
    .sort((a, c) => c.v - a.v)[0]
  const someone = pick(others(g, p))
  const pool = [
    `T ở ${here} nãy giờ, khum thấy gì hết`,
    'Chưa có bằng chứng thì skip đi mấy ní',
    'Làm việc lẹ lên mấy ní, gần xong rồi',
    someone ? `Nãy t thấy ${someone.name} ở ${m.where[someone.id]}` : 'Ai đang ở đâu khai ra coi',
  ]
  if (body) pool.push(`Ai ở gần ${bodyRoom} lúc đó?`)
  if (sus && sus.v >= 20) pool.push(`${sus.q.name} đứng gần chỗ đó nhất, hơi sus nha`)
  for (const line of shuffle(pool.filter((l) => !used.has(l))).slice(0, Math.random() < 0.45 ? 2 : 1)) {
    used.add(line)
    out.push(line)
  }
  return out
}

export function planChat(g: Game, m: Meeting) {
  used.clear()
  const d = g.settings.discussTime
  const plan: Meeting['plan'] = []
  for (const p of g.players) {
    if (!p.bot || !p.alive) continue
    const lines = linesFor(g, m, p)
    let at = p.id === m.callerId ? rand(0.6, 2) : rand(1.5, Math.max(2, d * 0.6))
    for (const text of lines) {
      plan.push({ at, from: p.id, text })
      at += rand(2.5, 6)
    }
  }
  m.plan = plan.sort((a, b) => a.at - b.at)
}

/** Người chơi gõ tên ai đó → bot nghi thêm, người bị gọi tên lên tiếng */
export function reactToChat(g: Game, m: Meeting, text: string) {
  const low = text.toLowerCase()
  const named = g.players.filter((q) => q.alive && q.id !== g.meId && low.includes(q.name.toLowerCase()))
  for (const x of named) {
    for (const w of g.players) {
      if (!w.bot || !w.alive || w.id === x.id) continue
      const team = ROLES[w.role].team
      if (team === 'cao' && isFox(x)) continue
      w.bot.sus[x.id] = (w.bot.sus[x.id] ?? 0) + (isFox(w) ? 18 : 11)
    }
    if (x.bot) {
      const reply =
        x.role === 'meo-muop'
          ? pick(['Ờ đúng rồi đó vote t đi 😼', 'Hihi bị phát hiện rồi'])
          : isFox(x)
            ? pick([`Đổ thừa hoài, t ${lastTaskName(x)} ở ${m.where[x.id]} nãy giờ`, 'Bằng chứng đâu? Nói có sách mách có chứng nha'])
            : pick([`Ủa t hả?? t ở ${m.where[x.id]} mà 😭`, 'Khum phải t nha, t là chó hiền', `T đang ${lastTaskName(x)}, oan quá trời`])
      m.plan.push({ at: m.t + rand(1, 2.2), from: x.id, text: reply })
    }
    const agree = g.players.find((w) => w.bot && w.alive && w.id !== x.id && (w.bot.sus[x.id] ?? 0) >= 30)
    if (agree && Math.random() < 0.6) m.plan.push({ at: m.t + rand(2.4, 4), from: agree.id, text: `Đúng đó, ${x.name} sus thiệt` })
  }
  m.plan.sort((a, b) => a.at - b.at)
}

export function botVote(g: Game, p: Player): number | 'skip' {
  const m = g.meeting!
  const alive = g.players.filter((q) => q.alive && q.id !== p.id)
  if (isFox(p)) {
    const counts: Record<number, number> = {}
    for (const v of Object.values(m.votes)) if (v !== 'skip') counts[v] = (counts[v] ?? 0) + 1
    const lead = alive.filter((q) => !isFox(q) && counts[q.id]).sort((a, b) => counts[b.id] - counts[a.id])[0]
    if (lead) return lead.id
    const dogs = alive.filter((q) => !isFox(q))
    return Math.random() < 0.55 && dogs.length ? pick(dogs).id : 'skip'
  }
  if (p.role === 'meo-muop' || p.role === 'chon') return Math.random() < 0.5 ? pick(alive).id : 'skip'
  let best: Player | null = null
  let bv = 0
  for (const q of alive) {
    const v = p.bot!.sus[q.id] ?? 0
    if (v > bv) {
      bv = v
      best = q
    }
  }
  if (best && bv >= 25) return best.id
  return Math.random() < 0.75 ? 'skip' : pick(alive).id
}
