import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE } from 'react'
import { Check, X } from 'lucide-react'
import type { TaskSpot } from '../game/map'
import { play } from './sfx'

/* Trò chơi nhỏ cho việc nhà của phe Chó. Mỗi loại một kiểu tay, mỗi chỗ một bộ hình. */

const INK = '#3a2418'

interface GameProps {
  theme: string
  onDone: () => void
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
function shuffle<T>(a: T[]) {
  const b = a.slice()
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

/** đổi toạ độ con trỏ sang toạ độ trong khung SVG */
function svgPoint(e: { clientX: number; clientY: number }, svg: SVGSVGElement) {
  const r = svg.getBoundingClientRect()
  const vb = svg.viewBox.baseVal
  return { x: ((e.clientX - r.left) / r.width) * vb.width, y: ((e.clientY - r.top) / r.height) * vb.height }
}

/* ===================== CHÀ RỬA ===================== */

const SCRUB: Record<string, { bg: string; dirt: string; hint: string; surface: (w: number, h: number) => JSX.Element }> = {
  tub: {
    bg: '#cfe9ef',
    dirt: '#9b7b4f',
    hint: 'Chà hết vết bẩn trong bồn',
    surface: () => (
      <g>
        <rect x="20" y="30" width="320" height="200" rx="90" fill="#ffffff" stroke={INK} strokeWidth="5" />
        <rect x="44" y="52" width="272" height="156" rx="70" fill="#e4f4f8" stroke="#b9d6de" strokeWidth="3" />
        <circle cx="300" cy="130" r="10" fill="#9aa3a8" stroke={INK} strokeWidth="3" />
      </g>
    ),
  },
  dish: {
    bg: '#9fc4cf',
    dirt: '#c98d3e',
    hint: 'Rửa sạch cái đĩa',
    surface: () => (
      <g>
        <circle cx="180" cy="130" r="108" fill="#ffffff" stroke={INK} strokeWidth="5" />
        <circle cx="180" cy="130" r="72" fill="#f4f7f8" stroke="#d6e0e3" strokeWidth="3" />
        <circle cx="180" cy="130" r="96" fill="none" stroke="#7fb3d5" strokeWidth="4" strokeDasharray="10 8" />
      </g>
    ),
  },
  table: {
    bg: '#8a5a34',
    dirt: '#e7c27a',
    hint: 'Lau sạch vụn cơm, vết nước mắm',
    surface: () => (
      <g>
        <rect x="16" y="24" width="328" height="212" rx="14" fill="#b77a4a" stroke={INK} strokeWidth="5" />
        {[60, 110, 160, 210].map((y) => (
          <path key={y} d={`M24 ${y} Q180 ${y - 10} 336 ${y + 4}`} stroke="rgba(0,0,0,0.12)" strokeWidth="3" fill="none" />
        ))}
      </g>
    ),
  },
  altar: {
    bg: '#3e1612',
    dirt: '#b9b3a9',
    hint: 'Phủi bụi bàn thờ cho sạch',
    surface: () => (
      <g>
        <rect x="16" y="24" width="328" height="212" rx="10" fill="#7a2a22" stroke={INK} strokeWidth="5" />
        <rect x="34" y="42" width="292" height="176" rx="6" fill="none" stroke="#e3a82b" strokeWidth="4" />
      </g>
    ),
  },
  board: {
    bg: '#5b3a24',
    dirt: '#f4f1ea',
    hint: 'Lau sạch bụi phấn trên bảng',
    surface: () => (
      <g>
        <rect x="12" y="20" width="336" height="220" rx="8" fill="#8a5c36" stroke={INK} strokeWidth="5" />
        <rect x="26" y="34" width="308" height="192" rx="4" fill="#2f5a46" stroke={INK} strokeWidth="3" />
        <rect x="40" y="224" width="120" height="8" rx="3" fill="#b98454" />
      </g>
    ),
  },
  car: {
    bg: '#bdb6ab',
    dirt: '#6b4a2b',
    hint: 'Lau sạch bùn trên nắp capo',
    surface: () => (
      <g>
        <rect x="20" y="20" width="320" height="220" rx="70" fill="#e0533f" stroke={INK} strokeWidth="5" />
        <rect x="60" y="150" width="240" height="70" rx="20" fill="#9fd3e6" stroke={INK} strokeWidth="4" />
        <rect x="70" y="40" width="70" height="14" rx="7" fill="rgba(255,255,255,0.35)" />
      </g>
    ),
  },
}

function Scrub({ theme, onDone }: GameProps) {
  const cfg = SCRUB[theme] ?? SCRUB.table
  const svgRef = useRef<SVGSVGElement>(null)
  const [spots, setSpots] = useState(() =>
    Array.from({ length: 8 }, () => ({ x: rnd(70, 290), y: rnd(60, 200), r: rnd(16, 28), life: 1, rot: rnd(0, 6) })),
  )
  const down = useRef(false)
  const [sponge, setSponge] = useState<{ x: number; y: number } | null>(null)
  const scrubAt = (e: RPE) => {
    const pt = svgPoint(e, svgRef.current!)
    setSponge(pt)
    if (!down.current) return
    setSpots((ss) => {
      const next = ss.map((s) => (Math.hypot(s.x - pt.x, s.y - pt.y) < s.r + 26 ? { ...s, life: Math.max(0, s.life - 0.09) } : s))
      if (next.every((s) => s.life <= 0) && ss.some((s) => s.life > 0)) setTimeout(onDone, 250)
      return next
    })
  }
  return (
    <div className="mg-body">
      <p className="mg-hint">{cfg.hint}</p>
      <svg
        ref={svgRef}
        viewBox="0 0 360 260"
        className="mg-svg mg-svg--scrub"
        style={{ background: cfg.bg }}
        onPointerDown={(e) => {
          down.current = true
          ;(e.target as Element).setPointerCapture?.(e.pointerId)
          scrubAt(e)
        }}
        onPointerMove={scrubAt}
        onPointerUp={() => (down.current = false)}
        onPointerLeave={() => setSponge(null)}
      >
        {cfg.surface(360, 260)}
        {spots.map((s, i) => (
          <g key={i} opacity={s.life} transform={`translate(${s.x} ${s.y}) rotate(${(s.rot * 180) / Math.PI})`}>
            <ellipse rx={s.r} ry={s.r * 0.75} fill={cfg.dirt} />
            <circle cx={s.r * 0.8} cy={-s.r * 0.4} r={s.r * 0.3} fill={cfg.dirt} />
            <circle cx={-s.r * 0.7} cy={s.r * 0.5} r={s.r * 0.22} fill={cfg.dirt} />
          </g>
        ))}
        {sponge && (
          <g transform={`translate(${sponge.x} ${sponge.y})`} pointerEvents="none">
            <rect x="-26" y="-18" width="52" height="36" rx="10" fill="#ffd25e" stroke={INK} strokeWidth="3.5" />
            <rect x="-26" y="-18" width="52" height="12" rx="6" fill="#5fbf6a" stroke={INK} strokeWidth="3" />
            {down.current && [0, 1, 2].map((k) => <circle key={k} cx={-20 + k * 20} cy={26} r="5" fill="#ffffff" opacity="0.8" />)}
          </g>
        )}
      </svg>
    </div>
  )
}

/* ===================== NỐI DÂY ===================== */

const WIRE_COLORS = ['#e4483a', '#3d8bd9', '#f2b632', '#5fbf6a']

function Wires({ onDone }: GameProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const right = useMemo(() => shuffle([0, 1, 2, 3]), [])
  const [links, setLinks] = useState<Record<number, number>>({})
  const [drag, setDrag] = useState<{ from: number; x: number; y: number } | null>(null)
  const LY = (i: number) => 50 + i * 54
  const finish = (to: number | null) => {
    if (drag && to !== null && right[to] === drag.from) {
      play('tick')
      setLinks((l) => {
        const n = { ...l, [drag.from]: to }
        if (Object.keys(n).length === 4) setTimeout(onDone, 350)
        return n
      })
    } else if (drag && to !== null) play('wrong')
    setDrag(null)
  }
  return (
    <div className="mg-body">
      <p className="mg-hint">Nối dây cùng màu để đèn sáng lại</p>
      <svg
        ref={svgRef}
        viewBox="0 0 360 260"
        className="mg-svg"
        style={{ background: '#3a3340' }}
        onPointerMove={(e) => drag && setDrag({ ...drag, ...svgPoint(e, svgRef.current!) })}
        onPointerUp={(e) => {
          if (!drag) return
          const pt = svgPoint(e, svgRef.current!)
          const to = [0, 1, 2, 3].find((i) => Math.hypot(pt.x - 320, pt.y - LY(i)) < 34)
          finish(to ?? null)
        }}
      >
        {/* bóng đèn */}
        <circle cx="180" cy="34" r="20" fill={Object.keys(links).length === 4 ? '#ffe27a' : '#5d5866'} stroke={INK} strokeWidth="4" />
        <rect x="170" y="52" width="20" height="12" rx="3" fill="#9aa3a8" stroke={INK} strokeWidth="3" />
        {Object.entries(links).map(([f, t]) => (
          <path key={f} d={`M40 ${LY(+f)} C180 ${LY(+f)} 180 ${LY(t)} 320 ${LY(t)}`} stroke={WIRE_COLORS[+f]} strokeWidth="12" fill="none" strokeLinecap="round" />
        ))}
        {drag && <path d={`M40 ${LY(drag.from)} L${drag.x} ${drag.y}`} stroke={WIRE_COLORS[drag.from]} strokeWidth="12" strokeLinecap="round" />}
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect
              x="8"
              y={LY(i) - 16}
              width="44"
              height="32"
              rx="8"
              fill={WIRE_COLORS[i]}
              stroke={INK}
              strokeWidth="3.5"
              style={{ cursor: 'grab' }}
              onPointerDown={(e) => {
                if (links[i] !== undefined) return
                ;(e.currentTarget.ownerSVGElement as SVGSVGElement).setPointerCapture?.(e.pointerId)
                setDrag({ from: i, ...svgPoint(e, svgRef.current!) })
              }}
            />
            <rect x="308" y={LY(i) - 16} width="44" height="32" rx="8" fill={WIRE_COLORS[right[i]]} stroke={INK} strokeWidth="3.5" />
            <circle cx="320" cy={LY(i)} r="6" fill="#2a2530" />
          </g>
        ))}
      </svg>
    </div>
  )
}

/* ===================== GIỮ ĐỂ ĐỔ ĐẦY ===================== */

const FILL: Record<string, { hint: string; liquid: string; target: [number, number]; label: string }> = {
  plant: { hint: 'Giữ để tưới, buông khi nước tới vạch xanh', liquid: '#5ab0e0', target: [0.62, 0.8], label: 'Tưới' },
  veg: { hint: 'Giữ vòi cho đủ nước, đừng để ngập luống', liquid: '#5ab0e0', target: [0.68, 0.86], label: 'Tưới' },
  incense: { hint: 'Giữ để mồi lửa, buông khi nhang vừa cháy đỏ', liquid: '#ff8a3d', target: [0.55, 0.72], label: 'Mồi lửa' },
  tea: { hint: 'Giữ để rót trà, buông khi tới vạch — tràn là bỏng tay', liquid: '#b5793a', target: [0.6, 0.76], label: 'Rót' },
}

function Fill({ theme, onDone }: GameProps) {
  const cfg = FILL[theme] ?? FILL.plant
  const [lvl, setLvl] = useState(0)
  const [state, setState] = useState<'idle' | 'fill' | 'over' | 'ok'>('idle')
  const lvlRef = useRef(0)
  useEffect(() => {
    if (state !== 'fill') return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      lvlRef.current = Math.min(1, lvlRef.current + ((now - last) / 1000) * 0.42)
      last = now
      setLvl(lvlRef.current)
      if (lvlRef.current >= 1) setState('over')
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [state])
  const release = () => {
    if (state !== 'fill') return
    const v = lvlRef.current
    if (v >= cfg.target[0] && v <= cfg.target[1]) {
      setState('ok')
      setTimeout(onDone, 400)
    } else if (v > cfg.target[1]) {
      play('wrong')
      setState('over')
    } else setState('idle')
  }
  const reset = () => {
    lvlRef.current = 0
    setLvl(0)
    setState('idle')
  }
  const H = 180
  return (
    <div className="mg-body">
      <p className="mg-hint">{state === 'over' ? 'Tràn mất rồi! Làm lại nha' : cfg.hint}</p>
      <div className="mg-fill">
        <svg viewBox="0 0 120 220" className="mg-svg mg-svg--tall">
          <rect x="20" y="20" width="80" height={H} rx="14" fill="#2a2530" stroke={INK} strokeWidth="5" />
          <rect x="26" y={20 + H * (1 - cfg.target[1])} width="68" height={H * (cfg.target[1] - cfg.target[0])} fill="rgba(95,191,106,0.35)" />
          <rect x="26" y={20 + H - H * lvl} width="68" height={H * lvl} rx="8" fill={cfg.liquid} />
          {theme === 'incense' && lvl > 0.05 && (
            <g>
              {[0, 1, 2].map((k) => (
                <circle key={k} cx={45 + k * 15} cy={14 + H - H * lvl} r={4 + Math.sin(Date.now() / 90 + k) * 1.5} fill="#ffe27a" />
              ))}
            </g>
          )}
          <line x1="16" x2="104" y1={20 + H * (1 - cfg.target[0])} y2={20 + H * (1 - cfg.target[0])} stroke="#5fbf6a" strokeWidth="3" />
          <line x1="16" x2="104" y1={20 + H * (1 - cfg.target[1])} y2={20 + H * (1 - cfg.target[1])} stroke="#5fbf6a" strokeWidth="3" />
        </svg>
        {state === 'over' ? (
          <button className="btn btn--ghost" onClick={reset}>
            Làm lại
          </button>
        ) : (
          <button
            className={`mg-hold ${state === 'fill' ? 'is-on' : ''}`}
            onPointerDown={(e) => {
              e.preventDefault()
              if (state === 'idle') {
                lvlRef.current = 0
                setLvl(0)
                setState('fill')
              }
            }}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
          >
            Giữ để {cfg.label.toLowerCase()}
          </button>
        )}
      </div>
    </div>
  )
}

/* ===================== CHẠM NHẶT ===================== */

function TapItem({ theme, i }: { theme: string; i: number }) {
  const c = ['#e4483a', '#3d8bd9', '#f2b632', '#5fbf6a', '#9b6bd6', '#ff9ec7'][i % 6]
  switch (theme) {
    case 'pillows':
      return <rect x="-30" y="-20" width="60" height="40" rx="16" fill={['#ffffff', '#f7d3cc', '#cfe9ef'][i % 3]} stroke={INK} strokeWidth="3.5" />
    case 'eggs':
      return <ellipse rx="17" ry="22" fill={i % 2 ? '#fff8ee' : '#f1d2a8'} stroke={INK} strokeWidth="3.5" />
    case 'leaves':
      return (
        <g transform={`rotate(${i * 47})`}>
          <path d="M-24 0 Q0 -20 24 0 Q0 20 -24 0Z" fill={['#e0a83a', '#c96f3a', '#9cb84a'][i % 3]} stroke={INK} strokeWidth="3" />
          <path d="M-20 0 L22 0" stroke={INK} strokeWidth="2" />
        </g>
      )
    case 'chopsticks':
      return (
        <g transform={`rotate(${i * 30 - 40})`}>
          <rect x="-30" y="-6" width="60" height="5" rx="2.5" fill="#c98b5a" stroke={INK} strokeWidth="2" />
          <rect x="-30" y="2" width="60" height="5" rx="2.5" fill="#c98b5a" stroke={INK} strokeWidth="2" />
        </g>
      )
    case 'chalk':
      return (
        <g transform={`rotate(${i * 37 - 40})`}>
          <rect x="-24" y="-6" width="48" height="12" rx="5" fill={['#ffffff', '#f2c14e', '#ff9ec7', '#9ad3e6'][i % 4]} stroke={INK} strokeWidth="3" />
        </g>
      )
    case 'paper':
      return (
        <g transform={`rotate(${i * 53})`}>
          <path d="M-20 -16 L6 -22 L22 -4 L14 20 L-12 18 L-22 2Z" fill={i % 2 ? '#ffffff' : '#f6f1e8'} stroke={INK} strokeWidth="3" />
          <path d="M-12 -6 L10 -10 M-10 4 L12 0" stroke="#9ad3e6" strokeWidth="2" />
        </g>
      )
    case 'fish':
      return (
        <g>
          <ellipse rx="22" ry="13" fill={['#ff7a3d', '#f2c14e', '#ff5d8f'][i % 3]} stroke={INK} strokeWidth="3" />
          <path d="M18 0 L32 -10 L32 10Z" fill={['#ff7a3d', '#f2c14e', '#ff5d8f'][i % 3]} stroke={INK} strokeWidth="3" />
          <circle cx="-10" cy="-3" r="3" fill={INK} />
        </g>
      )
    default:
      // đồ chơi: bóng, khối, sao
      if (i % 3 === 0) return <circle r="20" fill={c} stroke={INK} strokeWidth="3.5" />
      if (i % 3 === 1) return <rect x="-18" y="-18" width="36" height="36" rx="6" fill={c} stroke={INK} strokeWidth="3.5" />
      return <path d="M0 -22 L6 -7 L22 -7 L9 3 L14 19 L0 9 L-14 19 L-9 3 L-22 -7 L-6 -7Z" fill={c} stroke={INK} strokeWidth="3" />
  }
}

const TAP_HINT: Record<string, string> = {
  pillows: 'Chạm từng cái gối để xếp lại',
  toys: 'Nhặt hết đồ chơi bỏ vô thùng',
  chopsticks: 'Gom hết đũa muỗng',
  fish: 'Chạm vào từng con cá để cho ăn',
  eggs: 'Nhặt hết trứng, nhẹ tay nha',
  leaves: 'Quét sạch lá rụng',
  chalk: 'Nhặt hết mấy viên phấn rơi',
  paper: 'Nhặt hết giấy vụn bỏ sọt rác',
}
const TAP_BG: Record<string, string> = {
  pillows: '#f6f1e8',
  toys: '#9ad3e6',
  chopsticks: '#d9b87a',
  fish: '#7fd0e6',
  eggs: '#e0b54e',
  leaves: '#a3d06f',
  chalk: '#b98454',
  paper: '#c9b89a',
}

function Tap({ theme, onDone }: GameProps) {
  const [items, setItems] = useState(() => {
    const out: { x: number; y: number; got: boolean }[] = []
    while (out.length < 7) {
      const x = rnd(40, 320)
      const y = rnd(40, 220)
      if (out.every((o) => Math.hypot(o.x - x, o.y - y) > 60)) out.push({ x, y, got: false })
    }
    return out
  })
  const [t, setT] = useState(0)
  useEffect(() => {
    if (theme !== 'fish') return
    const id = setInterval(() => setT((v) => v + 1), 50)
    return () => clearInterval(id)
  }, [theme])
  return (
    <div className="mg-body">
      <p className="mg-hint">{TAP_HINT[theme] ?? 'Chạm hết các món'}</p>
      <svg viewBox="0 0 360 260" className="mg-svg" style={{ background: TAP_BG[theme] ?? '#f6f1e8' }}>
        {items.map((it, i) => {
          const dx = theme === 'fish' ? Math.sin(t / 14 + i) * 20 : 0
          return (
            <g
              key={i}
              className={`mg-tap ${it.got ? 'is-got' : ''}`}
              transform={`translate(${it.x + dx} ${it.y})`}
              onPointerDown={() => {
                if (it.got) return
                play('tick')
                setItems((ss) => {
                  const n = ss.map((s, k) => (k === i ? { ...s, got: true } : s))
                  if (n.every((s) => s.got)) setTimeout(onDone, 350)
                  return n
                })
              }}
            >
              <circle r="34" fill="transparent" />
              <TapItem theme={theme} i={i} />
              {it.got && theme === 'fish' && [0, 1, 2].map((k) => <circle key={k} cx={-8 + k * 8} cy={-26 - k * 3} r="3" fill="#c98b5a" />)}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* ===================== PHÂN LOẠI ===================== */

interface SortCfg {
  hint: string
  bins: { name: string; color: string }[]
  item: (bin: number, k: number) => JSX.Element
}

const SORT: Record<string, SortCfg> = {
  clothes: {
    hint: 'Áo treo bên trái, quần xếp bên phải',
    bins: [
      { name: 'Ngăn áo', color: '#5aa9c9' },
      { name: 'Ngăn quần', color: '#c96f5c' },
    ],
    item: (b, k) =>
      b === 0 ? (
        <path d="M-30 -22 L-12 -28 Q0 -18 12 -28 L30 -22 L36 -4 L22 0 L22 30 L-22 30 L-22 0 L-36 -4Z" fill={['#e4483a', '#f2b632', '#ffffff'][k % 3]} stroke={INK} strokeWidth="3.5" />
      ) : (
        <path d="M-22 -30 L22 -30 L26 32 L6 32 L0 -6 L-6 32 L-26 32Z" fill={['#3d6bb5', '#5d5866', '#c9985a'][k % 3]} stroke={INK} strokeWidth="3.5" />
      ),
  },
  books: {
    hint: 'Xếp sách theo màu gáy',
    bins: [
      { name: 'Kệ đỏ', color: '#e4483a' },
      { name: 'Kệ xanh', color: '#3d8bd9' },
      { name: 'Kệ vàng', color: '#f2b632' },
    ],
    item: (b) => (
      <g>
        <rect x="-18" y="-32" width="36" height="64" rx="4" fill={['#e4483a', '#3d8bd9', '#f2b632'][b]} stroke={INK} strokeWidth="3.5" />
        <rect x="-12" y="-20" width="24" height="6" fill="rgba(255,255,255,0.6)" />
      </g>
    ),
  },
  fridge: {
    hint: 'Rau ngăn dưới, thịt cá ngăn đông, nước ngăn cửa',
    bins: [
      { name: 'Ngăn rau', color: '#5fbf6a' },
      { name: 'Ngăn đông', color: '#7fc8e6' },
      { name: 'Cánh cửa', color: '#f2b632' },
    ],
    item: (b, k) =>
      b === 0 ? (
        <g>
          <ellipse rx="26" ry="22" fill={k % 2 ? '#7cc04a' : '#ff7a3d'} stroke={INK} strokeWidth="3.5" />
          <path d="M-4 -22 Q0 -34 8 -30" stroke="#3f9f4a" strokeWidth="5" fill="none" />
        </g>
      ) : b === 1 ? (
        <g>
          <ellipse rx="32" ry="14" fill={k % 2 ? '#f7b5a8' : '#9fc4cf'} stroke={INK} strokeWidth="3.5" />
          <path d="M28 0 L42 -10 L42 10Z" fill={k % 2 ? '#f7b5a8' : '#9fc4cf'} stroke={INK} strokeWidth="3" />
        </g>
      ) : (
        <g>
          <rect x="-12" y="-30" width="24" height="60" rx="8" fill={k % 2 ? '#e4483a' : '#5ab0e0'} stroke={INK} strokeWidth="3.5" />
          <rect x="-6" y="-38" width="12" height="10" rx="2" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        </g>
      ),
  },
  boxes: {
    hint: 'Đồ dễ vỡ để riêng, đồ thường chất chung',
    bins: [
      { name: 'Dễ vỡ', color: '#ff8a65' },
      { name: 'Đồ thường', color: '#c9985a' },
    ],
    item: (b) => (
      <g>
        <rect x="-30" y="-26" width="60" height="52" rx="4" fill="#d4a465" stroke={INK} strokeWidth="3.5" />
        {b === 0 ? (
          <g>
            <rect x="-16" y="-12" width="32" height="24" rx="3" fill="#ffffff" stroke="#e4483a" strokeWidth="3" />
            <path d="M-6 -6 L0 4 L6 -6" stroke="#e4483a" strokeWidth="3" fill="none" />
          </g>
        ) : (
          <rect x="-6" y="-26" width="12" height="52" fill="#e8d4a8" />
        )}
      </g>
    ),
  },
  notebooks: {
    hint: 'Vở bìa xanh một chồng, bìa hồng một chồng',
    bins: [
      { name: 'Chồng xanh', color: '#3d8bd9' },
      { name: 'Chồng hồng', color: '#ff9ec7' },
    ],
    item: (b) => (
      <g>
        <rect x="-26" y="-32" width="52" height="64" rx="4" fill={b === 0 ? '#3d8bd9' : '#ff9ec7'} stroke={INK} strokeWidth="3.5" />
        <rect x="-16" y="-18" width="32" height="14" rx="2" fill="#ffffff" stroke={INK} strokeWidth="2" />
        <path d="M-26 -32 V32" stroke="rgba(0,0,0,0.25)" strokeWidth="6" />
      </g>
    ),
  },
  meds: {
    hint: 'Thuốc viên một ngăn, băng gạc một ngăn',
    bins: [
      { name: 'Thuốc', color: '#f2b632' },
      { name: 'Băng gạc', color: '#f3f6f7' },
    ],
    item: (b, k) =>
      b === 0 ? (
        <g transform={`rotate(${k * 25 - 20})`}>
          <rect x="-28" y="-12" width="56" height="24" rx="12" fill="#ffffff" stroke={INK} strokeWidth="3.5" />
          <path d="M0 -12 V12" stroke={INK} strokeWidth="3" />
          <rect x="-28" y="-12" width="28" height="24" rx="12" fill={['#e4483a', '#3d8bd9', '#5fbf6a'][k % 3]} stroke={INK} strokeWidth="3.5" />
        </g>
      ) : (
        <g>
          <rect x="-24" y="-24" width="48" height="48" rx="8" fill="#ffffff" stroke={INK} strokeWidth="3.5" />
          <path d="M-6 -14 h12 v8 h8 v12 h-8 v8 h-12 v-8 h-8 v-12 h8Z" fill="#e4483a" />
        </g>
      ),
  },
  laundry: {
    hint: 'Đồ trắng giặt riêng, đồ màu giặt riêng',
    bins: [
      { name: 'Giỏ trắng', color: '#f3f6f7' },
      { name: 'Giỏ màu', color: '#ff9ec7' },
    ],
    item: (b, k) => (
      <path
        d="M-30 -22 L-12 -28 Q0 -18 12 -28 L30 -22 L36 -4 L22 0 L22 30 L-22 30 L-22 0 L-36 -4Z"
        fill={b === 0 ? '#ffffff' : ['#e4483a', '#3d8bd9', '#5fbf6a'][k % 3]}
        stroke={INK}
        strokeWidth="3.5"
      />
    ),
  },
}

function Sort({ theme, onDone }: GameProps) {
  const cfg = SORT[theme] ?? SORT.boxes
  const queue = useMemo(() => shuffle(Array.from({ length: 6 }, (_, k) => ({ bin: k % cfg.bins.length, k }))), [cfg])
  const [idx, setIdx] = useState(0)
  const [shake, setShake] = useState(0)
  const cur = queue[idx]
  const pick = (b: number) => {
    if (!cur) return
    if (b === cur.bin) {
      play('tick')
      if (idx + 1 >= queue.length) setTimeout(onDone, 300)
      setIdx(idx + 1)
    } else {
      play('wrong')
      setShake((s) => s + 1)
    }
  }
  return (
    <div className="mg-body">
      <p className="mg-hint">{cfg.hint}</p>
      <div className="mg-sort">
        <svg viewBox="-60 -50 120 100" className={`mg-svg mg-svg--item ${shake ? 'shake' : ''}`} key={`${idx}-${shake}`}>
          {cur && cfg.item(cur.bin, cur.k)}
        </svg>
        <div className="mg-sort__count">
          {idx}/{queue.length}
        </div>
        <div className="mg-bins">
          {cfg.bins.map((b, i) => (
            <button key={i} className="mg-bin" style={{ ['--bin' as string]: b.color }} onClick={() => pick(i)}>
              {b.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ===================== CANH NHỊP ===================== */

const TIMING: Record<string, { hint: string; btn: string; zone: number; speed: number }> = {
  plunger: { hint: 'Ấn đúng lúc kim vào vùng xanh, 3 lần là thông', btn: 'Thụt', zone: 0.2, speed: 1.1 },
  rice: { hint: 'Vặn lửa đúng lúc kim vào vùng xanh', btn: 'Vặn lửa', zone: 0.18, speed: 1 },
  tv: { hint: 'Dò sóng: dừng kim ngay vạch sóng mạnh', btn: 'Dừng', zone: 0.14, speed: 1.3 },
  pump: { hint: 'Bơm đúng nhịp, 3 lần đủ hơi', btn: 'Bơm', zone: 0.2, speed: 1.2 },
  piano: { hint: 'Vặn khoá đàn đúng lúc kim vào vùng xanh, 3 dây là xong', btn: 'Vặn', zone: 0.16, speed: 1.15 },
  flag: { hint: 'Kéo dây đúng nhịp, 3 lần là cờ lên tới đỉnh', btn: 'Kéo', zone: 0.2, speed: 1 },
}

function Timing({ theme, onDone }: GameProps) {
  const cfg = TIMING[theme] ?? TIMING.plunger
  const [hits, setHits] = useState(0)
  const [pos, setPos] = useState(0)
  const [zone, setZone] = useState(() => rnd(0.15, 0.85 - cfg.zone))
  const [miss, setMiss] = useState(0)
  const posRef = useRef(0)
  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = ((now - t0) / 1000) * cfg.speed * (1 + hits * 0.15)
      posRef.current = (Math.sin(t * Math.PI) + 1) / 2
      setPos(posRef.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [cfg, hits])
  const press = () => {
    const p = posRef.current
    if (p >= zone && p <= zone + cfg.zone) {
      const n = hits + 1
      play('tick')
      setHits(n)
      setZone(rnd(0.1, 0.9 - cfg.zone))
      if (n >= 3) setTimeout(onDone, 300)
    } else {
      play('wrong')
      setMiss((m) => m + 1)
    }
  }
  return (
    <div className="mg-body">
      <p className="mg-hint">{cfg.hint}</p>
      <div className="mg-timing">
        <div className={`mg-bar ${miss ? 'shake' : ''}`} key={miss}>
          <i className="mg-bar__zone" style={{ left: `${zone * 100}%`, width: `${cfg.zone * 100}%` }} />
          <b className="mg-bar__needle" style={{ left: `${pos * 100}%` }} />
        </div>
        <div className="mg-dots">
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < hits ? 'is-on' : ''} />
          ))}
        </div>
        <button
          className="mg-hold"
          onPointerDown={(e) => {
            e.preventDefault()
            press()
          }}
        >
          {cfg.btn}
        </button>
      </div>
    </div>
  )
}

/* ===================== CÔNG TẮC ===================== */

function Switches({ theme, onDone }: GameProps) {
  const n = 5
  const target = useMemo(() => {
    if (theme === 'alarm') return Array(n).fill(false)
    let t: boolean[]
    do t = Array.from({ length: n }, () => Math.random() < 0.5)
    while (t.every((v) => !v))
    return t
  }, [theme])
  const [cur, setCur] = useState(() => {
    let c: boolean[]
    do c = Array.from({ length: n }, () => Math.random() < 0.5)
    while (c.every((v, i) => v === target[i]))
    return c
  })
  const [ok, setOk] = useState(false)
  const flip = (i: number) => {
    if (ok) return
    play('click')
    const nx = cur.map((v, k) => (k === i ? !v : v))
    setCur(nx)
    if (nx.every((v, k) => v === target[k])) {
      setOk(true)
      setTimeout(onDone, 400)
    }
  }
  return (
    <div className="mg-body">
      <p className="mg-hint">{theme === 'alarm' ? 'Gạt tắt hết 5 cái báo thức của bé' : 'Gạt công tắc cho khớp đèn mẫu phía trên'}</p>
      <div className="mg-switches">
        {theme !== 'alarm' && (
          <div className="mg-lights">
            {target.map((v, i) => (
              <span key={i} className={v ? 'is-on' : ''} />
            ))}
          </div>
        )}
        <div className="mg-toggles">
          {cur.map((v, i) => (
            <button key={i} className={`mg-toggle ${v ? 'is-on' : ''} ${theme === 'alarm' && v ? 'ring' : ''}`} onClick={() => flip(i)} aria-label={`Công tắc ${i + 1}`}>
              <i />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ===================== KHUNG ===================== */

export function Minigame({ spot, onDone, onClose }: { spot: TaskSpot; onDone: () => void; onClose: () => void }) {
  const [won, setWon] = useState(false)
  const done = () => {
    if (won) return
    setWon(true)
    setTimeout(onDone, 650)
  }
  const props = { theme: spot.theme, onDone: done }
  let body: JSX.Element
  switch (spot.game) {
    case 'scrub':
      body = <Scrub {...props} />
      break
    case 'wires':
      body = <Wires {...props} />
      break
    case 'fill':
      body = <Fill {...props} />
      break
    case 'tap':
      body = <Tap {...props} />
      break
    case 'sort':
      body = <Sort {...props} />
      break
    case 'timing':
      body = <Timing {...props} />
      break
    default:
      body = <Switches {...props} />
  }
  return (
    <div className="mg-scrim" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`mg-card ${won ? 'is-won' : ''}`}>
        <header className="mg-head">
          <b>{spot.name}</b>
          <button className="icon-btn" aria-label="Đóng" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        {body}
        {won && (
          <div className="mg-won">
            <Check size={44} strokeWidth={3} />
            <span>Xong!</span>
          </div>
        )}
      </div>
    </div>
  )
}
