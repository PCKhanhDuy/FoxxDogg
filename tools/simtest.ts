// Cho bot tự chơi nhiều ván để soát luật (chạy: npx tsx tools/simtest.ts)
import { createGame, step, tasksDone } from '../src/game/sim'
import { newBrain } from '../src/game/bots'
import { DEFAULT_SETTINGS } from '../src/game/roles'
import type { Input } from '../src/game/types'

const N = Number(process.argv[2] ?? 40)
const results: Record<string, number> = {}
const fxCount: Record<string, number> = {}
let taskPct = 0, blackouts = 0, kills = 0, totalT = 0, totalMeet = 0, stuck = 0, ejectRight = 0, ejectWrong = 0, ejectNone = 0
for (let i = 0; i < N; i++) {
  const players = 6 + (i % 7)
  const g = createGame({ ...DEFAULT_SETTINGS, players, foxes: players <= 7 ? 1 : players <= 10 ? 2 : 3, neutrals: players <= 8 ? 1 : 2, discussTime: 10, voteTime: 10, ...JSON.parse(process.env.OV ?? "{}") }, { name: 'Test', coatIdx: 0 })
  g.players[0].isBot = true
  g.players[0].bot = newBrain()
  const input: Input = { mx: 0, my: 0, use: false, kill: false, report: false, bell: false, sabotage: false, skill: false, vent: false }
  let meetings = 0
  let lastPhase = g.phase
  let hadBo = false
  while (g.phase !== 'end' && g.t < 1200) {
    step(g, 1 / 30, input)
    for (const f of g.fx) fxCount[f.k] = (fxCount[f.k] ?? 0) + 1
    g.fx.length = 0
    if (g.blackout && !hadBo) blackouts++
    hadBo = !!g.blackout
    if (g.phase !== lastPhase) {
      if (g.phase === 'meeting') meetings++
      if (g.phase === 'eject' && g.eject) {
        if (g.eject.playerId === null) ejectNone++
        else if (['cao', 'chon'].includes(g.players[g.eject.playerId].role)) ejectRight++
        else ejectWrong++
      }
      lastPhase = g.phase
    }
  }
  if (g.phase !== 'end') { stuck++; continue }
  results[g.win!.kind + ' · ' + g.win!.text] = (results[g.win!.kind + ' · ' + g.win!.text] ?? 0) + 1
  totalT += g.t
  taskPct += tasksDone(g) / g.taskTotal
  kills += g.players.filter((p) => p.fate?.startsWith('Bị cắn')).length
  totalMeet += meetings
}
console.log('Ván:', N, '| treo quá 20 phút:', stuck)
console.log('Thời lượng TB:', (totalT / (N - stuck) / 60).toFixed(1), 'phút | họp TB:', (totalMeet / (N - stuck)).toFixed(1))
console.log('Cắn TB / ván:', (kills / (N - stuck)).toFixed(1), '| việc xong TB:', Math.round((taskPct / (N - stuck)) * 100) + '%', '| cúp điện TB:', (blackouts / N).toFixed(1))
console.log('Đuổi đúng kẻ xấu:', ejectRight, '| đuổi oan:', ejectWrong, '| không đuổi ai:', ejectNone)
console.log('Sự kiện:', JSON.stringify(fxCount))
for (const [k, v] of Object.entries(results).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(3), k)
