import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { ALL_SPOTS, BELL, DOORS, FIXSPOTS, HOLES, MAP, ROOMS, WORLD_H, WORLD_W, lockedDoors } from '../game/map'
import { ROLES } from '../game/roles'
import { fixNeeded, me } from '../game/sim'
import type { Game } from '../game/types'

/* Bản đồ thu nhỏ: chỉ hiện chỗ mình đứng, việc của mình, chuông họp và cầu dao (khi cúp điện). */

let thumb: HTMLCanvasElement | null = null
function getThumb(world: HTMLCanvasElement) {
  if (thumb) return thumb
  const c = document.createElement('canvas')
  c.width = 800
  c.height = 600
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(world, 0, 0, c.width, c.height)
  thumb = c
  return c
}

const pct = (x: number, y: number) => ({ left: `${(x / WORLD_W) * 100}%`, top: `${(y / WORLD_H) * 100}%` })

export function Minimap({ g, world, onClose }: { g: Game; world: HTMLCanvasElement; onClose: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const src = getThumb(world)
    c.width = src.width
    c.height = src.height
    c.getContext('2d')!.drawImage(src, 0, 0)
  }, [world])
  const p = me(g)
  const showTasks = !(p.role === 'meo-muop' && !p.alive)
  return (
    <div className="mm-scrim" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mm-card">
        <header className="mg-head">
          <b>{MAP.name}</b>
          <button className="icon-btn" aria-label="Đóng bản đồ" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        <div className="mm-map">
          <canvas ref={ref} />
          {ROOMS.map((r) => (
            <span key={r.id} className="mm-room" style={pct(r.x + r.w / 2, r.y + r.h / 2)}>
              {r.name}
            </span>
          ))}
          {showTasks &&
            p.tasks
              .filter((t) => !t.done)
              .map((t) => {
                const s = ALL_SPOTS[t.spotId]
                return <i key={t.spotId} className="mm-dot mm-dot--task" style={pct(s.x, s.y)} title={s.name} />
              })}
          <i className="mm-dot mm-dot--bell" style={pct(BELL.x, BELL.y)} />
          {ROLES[p.role].vents && HOLES.map((h) => <i key={h.id} className={`mm-dot mm-dot--hole mm-net${h.net}`} style={pct(h.x, h.y)} />)}
          {fixNeeded(g).map((k) => (
            <i key={k} className="mm-dot mm-dot--breaker" style={pct(FIXSPOTS[k].x, FIXSPOTS[k].y)} />
          ))}
          {DOORS.filter((d) => lockedDoors.has(d.id)).map((d) => (
            <i key={d.id} className="mm-dot mm-dot--door" style={pct(d.x + d.w / 2, d.y + d.h / 2)} />
          ))}
          <i className="mm-dot mm-dot--me" style={pct(p.x, p.y)} />
        </div>
        <div className="mm-legend">
          <span>
            <i className="mm-dot mm-dot--me" /> Bạn
          </span>
          <span>
            <i className="mm-dot mm-dot--task" /> Việc còn lại
          </span>
          <span>
            <i className="mm-dot mm-dot--bell" /> {MAP.bellLegend}
          </span>
          {ROLES[p.role].vents && (
            <span>
              <i className="mm-dot mm-dot--hole mm-net0" /> Hang (cùng màu là thông nhau)
            </span>
          )}
          {fixNeeded(g).length > 0 && (
            <span>
              <i className="mm-dot mm-dot--breaker" /> {g.blackout ? 'Cầu dao' : g.crisis?.kind === 'fire' ? 'Bếp cháy' : 'Van nước'}
            </span>
          )}
          {lockedDoors.size > 0 && (
            <span>
              <i className="mm-dot mm-dot--door" /> Cửa đang khoá
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
