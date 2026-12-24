import type { Coat } from './ChoCo'

/* Hoa văn lông: vẽ bên trong khối đầu / thân / tai (đã bị cắt gọn theo khối),
   nên chỉ cần đặt nét và mảng ở đúng chỗ, không lo tràn viền. */

const mirror = (d: string) => <path d={d} transform="matrix(-1 0 0 1 200 0)" />

/** các vệt vện ở một bên (bên kia lật gương) */
const BRINDLE_HEAD = ['M56 78 q7 -4 13 0', 'M54 90 q8 -4 15 1', 'M55 102 q7 -3 12 1', 'M66 66 q6 -5 12 -2']
const BRINDLE_BODY = ['M74 158 q6 -3 11 1', 'M72 170 q7 -3 13 1', 'M73 182 q7 -3 13 1', 'M76 193 q6 -2 11 1']
const SPOTS_HEAD: [number, number, number][] = [
  [68, 70, 5],
  [127, 66, 4.2],
  [59, 96, 3.6],
  [142, 92, 4.6],
  [110, 59, 3],
  [88, 63, 2.6],
  [137, 113, 2.8],
]
const SPOTS_BODY: [number, number, number][] = [
  [79, 165, 4.6],
  [122, 177, 5],
  [83, 188, 3],
  [119, 158, 3.2],
  [126, 192, 2.6],
]

/** dưới mõm (vẽ trước mảng kem ở mõm) */
export function HeadMarks({ coat }: { coat: Coat }) {
  const m = coat.mark ?? coat.shade
  switch (coat.pattern) {
    case 'brindle':
      return (
        <g stroke={m} strokeWidth={3.2} strokeLinecap="round" fill="none" opacity={0.6}>
          {BRINDLE_HEAD.map((d) => (
            <g key={d}>
              <path d={d} />
              {mirror(d)}
            </g>
          ))}
          <path d="M92 60 q8 4 16 0" strokeWidth={2.6} />
        </g>
      )
    case 'spots':
      return (
        <g fill={m}>
          {SPOTS_HEAD.map(([x, y, r]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.86} transform={`rotate(${(x * 7) % 40 - 20} ${x} ${y})`} />
          ))}
        </g>
      )
    case 'cow':
      return (
        <g fill={m}>
          <path d="M103 72 C108 60 136 61 143 80 C148 97 140 113 124 113 C109 113 100 99 103 72Z" />
          <ellipse cx="74" cy="65" rx="6.5" ry="5" transform="rotate(-25 74 65)" />
        </g>
      )
    case 'sesame':
      return <rect x="40" y="40" width="120" height="66" fill={`url(#mk-${coat.id})`} />
    case 'tri':
      return (
        <g fill={m}>
          <ellipse cx="67" cy="121" rx="9" ry="7.5" />
          <ellipse cx="133" cy="121" rx="9" ry="7.5" />
        </g>
      )
    case 'mask':
      return (
        <path
          d="M52 106 C52 93 60 85 71 85 C80 85 87 89 92 95 L100 107 L108 95 C113 89 120 85 129 85 C140 85 148 93 148 106 L152 152 L48 152Z"
          fill={coat.cream}
        />
      )
    default:
      return null
  }
}

/** trên thân (vẽ trước mảng kem ở ngực) */
export function BodyMarks({ coat }: { coat: Coat }) {
  const m = coat.mark ?? coat.shade
  switch (coat.pattern) {
    case 'brindle':
      return (
        <g stroke={m} strokeWidth={3.2} strokeLinecap="round" fill="none" opacity={0.6}>
          {BRINDLE_BODY.map((d) => (
            <g key={d}>
              <path d={d} />
              {mirror(d)}
            </g>
          ))}
        </g>
      )
    case 'spots':
      return (
        <g fill={m}>
          {SPOTS_BODY.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
          ))}
        </g>
      )
    case 'cow':
      return <path d="M66 160 C72 148 92 150 93 165 C94 180 80 188 70 183Z" fill={m} />
    default:
      return null
  }
}

/** chân trước: vẽ sau khối chân, trước bàn chân */
export function LegMarks({ coat, x }: { coat: Coat; x: number }) {
  const m = coat.mark ?? coat.shade
  switch (coat.pattern) {
    case 'brindle':
      return <path d={`M${x + 2.5} 186 q5 -2.5 10 0`} stroke={m} strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.6} />
    case 'spots':
      return <circle cx={x + (x < 100 ? 5 : 10)} cy={184} r={2.6} fill={m} />
    case 'tri':
      return <rect x={x + 1.6} y={187} width={11.8} height={11} fill={m} />
    default:
      return null
  }
}

/** màu tai (Bò Sữa có một tai đen) + hoa văn trên tai */
export function earFill(coat: Coat, side: 'l' | 'r') {
  if (coat.pattern === 'cow' && side === 'r') return coat.mark ?? coat.fur
  return coat.fur
}
export function EarMarks({ coat, side }: { coat: Coat; side: 'l' | 'r' }) {
  const m = coat.mark ?? coat.shade
  if (coat.pattern === 'sesame') return <rect x="40" y="20" width="120" height="70" fill={`url(#mk-${coat.id})`} />
  if (coat.pattern === 'spots' && side === 'l') return <circle cx="71" cy="52" r="3.4" fill={m} />
  return null
}

/** gradient dùng chung (Mè: đầu và tai sẫm dần lên trên) */
export function CoatDefs({ coat }: { coat: Coat }) {
  if (coat.pattern !== 'sesame') return null
  return (
    <defs>
      <linearGradient id={`mk-${coat.id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={coat.mark} stopOpacity=".78" />
        <stop offset=".55" stopColor={coat.mark} stopOpacity=".38" />
        <stop offset="1" stopColor={coat.mark} stopOpacity="0" />
      </linearGradient>
    </defs>
  )
}
