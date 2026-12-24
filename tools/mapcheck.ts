import { ALL_SPOTS, BELL, BREAKER, DOORS, FIXSPOTS, HOLES, MAPS, ROOMS, blocked, roomAt, spawnPoint, useMap } from '../src/game/map'
import { clearLine, findPath } from '../src/game/nav'
import { BELL_RANGE, BREAKER_RANGE, USE_RANGE } from '../src/game/sim'

let total = 0
for (const M of MAPS) {
useMap(M.id)
let bad = 0
const start = spawnPoint(0, 8)
for (let i = 0; i < 12; i++) {
  const s = spawnPoint(i, 12)
  if (blocked(s.x, s.y)) {
    console.log('spawn blocked', i, s)
    bad++
  }
}
/** tìm điểm đứng được gần nhất trong tầm r */
function reach(t: { x: number; y: number }, r: number) {
  for (let d = 0; d < r; d += 6)
    for (let a = 0; a < Math.PI * 2; a += 0.2) {
      const x = t.x + Math.cos(a) * d
      const y = t.y + Math.sin(a) * d
      if (!blocked(x, y)) return { x, y }
    }
  return null
}
const check = (name: string, t: { x: number; y: number }, r: number) => {
  const p = reach(t, r - 8)
  if (!p) {
    console.log('UNREACHABLE (no standing spot)', name, t)
    bad++
    return
  }
  const path = findPath(start, p)
  const pts = [start, ...path]
  const ok = pts.every((q, i) => i === 0 || clearLine(pts[i - 1], q))
  if (!ok) {
    console.log('NO PATH', name, t)
    bad++
  }
}
for (const s of Object.values(ALL_SPOTS)) {
  check(s.id, s, USE_RANGE)
  const r = roomAt(s.x, s.y)
  if (!r || r.id !== s.room) console.log('room mismatch', s.id, s.room, r?.id)
}
check('bell', BELL, BELL_RANGE)
for (const h of HOLES) {
  check(h.id, h, 50)
  if (roomAt(h.x, h.y)?.id !== h.room) console.log('hole room mismatch', h.id)
}
check('breaker', BREAKER, BREAKER_RANGE)
for (const [k, v] of Object.entries(FIXSPOTS)) {
  check(k, v, BREAKER_RANGE)
  if (roomAt(v.x, v.y)?.id !== v.room) console.log('fix room mismatch', k)
}
for (const r of ROOMS) check('room ' + r.id, { x: r.x + r.w / 2, y: r.y + r.h / 2 }, 200)
for (const d of DOORS) if (d.rooms.length !== 2) { console.log('door with', d.rooms.length, 'rooms', d.id, d.x, d.y); bad++ }
console.log(M.name + ': ' + (bad ? `${bad} problems` : 'map OK') + ` · ${ROOMS.length} phòng, ${Object.keys(ALL_SPOTS).length} điểm việc, ${DOORS.length} cửa`)
total += bad
}
if (total) process.exit(1)
