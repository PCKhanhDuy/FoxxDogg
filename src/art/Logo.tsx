import { useId } from 'react'
import { TAG, WORD, type Glyph } from './logoGlyphs'

/* Nhận diện FoxxDogg.
   - Head: cái đầu nửa Chó Cỏ (trái) nửa Cáo (phải), đường nối răng cưa như lông — "Ai là Cáo?".
   - Emblem: biểu tượng app (nền hoàng hôn + trăng), bản tràn viền cho Android, bản trần cho favicon.
   - Wordmark: chữ FoxxDogg kiểu nhãn dán, "Foxx" màu cáo, "Dogg" màu chó, hai chữ o có tai. */

const OL = '#3a2418'
const DOG = { fur: '#f0a254', shade: '#cf7f36', cream: '#fff3e0' }
const FOX = { fur: '#ec6a2c', shade: '#c24d1c', white: '#fff3e0' }

const DOG_HEAD = 'M100 40 C62 40 30 66 30 104 C30 142 62 166 100 166'
const FOX_HEAD = 'M100 40 C136 40 162 60 170 90 L190 126 L170 124 L182 146 L156 142 C142 158 122 166 100 166'
const DOG_EAR = 'M40 86 C29 58 33 30 44 15 C61 23 77 37 88 50Z'
const FOX_EAR = 'M112 50 C125 31 148 11 171 1 C177 26 177 58 167 86Z'
/** đường nối hai nửa: răng cưa ở trán như chỏm lông, thẳng từ mũi trở xuống */
const SEAM = '100,40 94,49 103,56 94,64 103,72 96,80 101,88 100,96'

/** bold: nét dày hơn, bỏ chi tiết li ti — cho favicon 16–48px */
export function Head({ bold = false }: { bold?: boolean }) {
  const u = useId().replace(/:/g, '')
  const sw = bold ? 9 : 5.5
  // nửa chó lấn qua đường nối 2px, nửa cáo vẽ đè lên: không hở vệt sáng ở đường nối
  const seamL = SEAM.split(' ')
    .map((p) => {
      const [x, y] = p.split(',').map(Number)
      return `${x + 2.5},${y}`
    })
    .join(' ')
  const left = `-60,-60 102.5,-60 ${seamL} 102.5,260 -60,260`
  const right = `100,-60 260,-60 260,260 100,260 ${SEAM.split(' ').reverse().join(' ')}`
  return (
    <g>
      <defs>
        <clipPath id={`l${u}`}>
          <polygon points={left} />
        </clipPath>
        <clipPath id={`r${u}`}>
          <polygon points={right} />
        </clipPath>
        <clipPath id={`dh${u}`}>
          <path d={`${DOG_HEAD} L112 166 L112 40Z`} />
        </clipPath>
        <clipPath id={`fh${u}`}>
          <path d={`${FOX_HEAD} L88 166 L88 40Z`} />
        </clipPath>
        <clipPath id={`de${u}`}>
          <path d={DOG_EAR} />
        </clipPath>
        <clipPath id={`fe${u}`}>
          <path d={FOX_EAR} />
        </clipPath>
      </defs>

      {/* tai: chó tai mềm, cáo tai nhọn chóp đen */}
      <path d={DOG_EAR} fill={DOG.fur} />
      <g clipPath={`url(#de${u})`}>
        <path d="M20 60 L92 40 L92 100 L20 100Z" fill={DOG.shade} opacity=".55" />
        <path d="M48 74 C43 55 45 38 50 29 C60 36 71 46 77 54Z" fill="#f6b3a1" />
      </g>
      <path d={DOG_EAR} fill="none" stroke={OL} strokeWidth={sw} strokeLinejoin="round" />
      <path d={FOX_EAR} fill={FOX.fur} />
      <g clipPath={`url(#fe${u})`}>
        <path d="M124 54 C135 39 151 25 164 17 C167 36 167 58 160 76Z" fill={FOX.white} />
        <path d="M148 -10 L200 -10 L200 36 C184 30 164 22 148 -10Z" fill={OL} />
      </g>
      <path d={FOX_EAR} fill="none" stroke={OL} strokeWidth={sw} strokeLinejoin="round" />

      {/* nửa chó */}
      <g clipPath={`url(#l${u})`}>
        <g clipPath={`url(#dh${u})`}>
          <rect x="0" y="30" width="110" height="150" fill={DOG.fur} />
          <path d="M20 118 C40 160 80 172 110 170 L110 190 L20 190Z" fill={DOG.shade} />
          <ellipse cx="100" cy="136" rx="42" ry="28" fill={DOG.cream} />
          <ellipse cx="66" cy="81" rx="7.5" ry="4.6" fill={DOG.cream} />
          {!bold && <ellipse cx="56" cy="62" rx="16" ry="7" fill="#fff" opacity=".25" transform="rotate(-28 56 62)" />}
          {!bold && <ellipse cx="51" cy="124" rx="8.5" ry="5.2" fill="#ff8f9c" opacity=".55" />}
        </g>
        <path d={DOG_HEAD} fill="none" stroke={OL} strokeWidth={sw} strokeLinecap="round" />
      </g>

      {/* nửa cáo */}
      <g clipPath={`url(#r${u})`}>
        <g clipPath={`url(#fh${u})`}>
          <rect x="90" y="30" width="110" height="150" fill={FOX.fur} />
          <path d="M100 52 C122 50 140 58 150 70 C134 66 116 68 100 76Z" fill={FOX.shade} opacity=".45" />
          <path d="M100 120 C118 116 140 117 160 124 L190 126 L170 124 L182 146 L156 142 C142 158 122 166 100 166Z" fill={FOX.white} />
          <path d="M150 126 L170 124 L182 146 L156 142Z" fill="#e9dccb" />
        </g>
        <path d={FOX_HEAD} fill="none" stroke={OL} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
      </g>

      {/* che vệt ráp nối ở vùng mõm kem */}
      <path d="M100 126 V161" stroke={DOG.cream} strokeWidth="3" />
      {/* mắt chó: tròn, long lanh */}
      <ellipse cx="68" cy="101" rx="12.5" ry="14.5" fill={OL} />
      {!bold && <ellipse cx="68" cy="104" rx="8.6" ry="9.6" fill="#7a4626" />}
      <circle cx="72.5" cy="95" r={bold ? 4.6 : 4.2} fill="#fff" />
      {!bold && <circle cx="63.5" cy="108" r="2" fill="#fff" />}

      {/* mắt cáo: hí hí, mí sụp, lông mày xếch */}
      <path d="M113 104 C120 92 138 88 153 95 C147 107 128 111 113 104Z" fill="#ffd84a" stroke={OL} strokeWidth={bold ? 5 : 3.6} strokeLinejoin="round" />
      <ellipse cx="135" cy="100" rx={bold ? 4 : 3.2} ry="7" fill={OL} />
      {!bold && <circle cx="138.5" cy="97" r="1.7" fill="#fff" />}
      <path d="M110 99 C121 87 140 84 156 91" fill="none" stroke={OL} strokeWidth={bold ? 7 : 5.5} strokeLinecap="round" />
      <path d="M117 80 L150 70" fill="none" stroke={OL} strokeWidth={bold ? 7 : 5.5} strokeLinecap="round" />

      {/* mũi chung + miệng: bên chó cười lè lưỡi, bên cáo nhếch mép có răng nanh */}
      <path d="M86 117 Q100 109 114 117 Q112 128 100 130 Q88 128 86 117Z" fill={OL} />
      {!bold && <ellipse cx="95" cy="115.5" rx="3.6" ry="1.8" fill="#fff" opacity=".6" />}
      {!bold && <path d="M87 139 C86 151 98 152 98 141" fill="#ff7e8f" stroke={OL} strokeWidth="3" strokeLinejoin="round" />}
      {!bold && <path d="M108 137.5 L111.5 146 L115 136Z" fill="#fff" stroke={OL} strokeWidth="2.4" strokeLinejoin="round" />}
      <path d="M100 130 V135 M100 135 Q92 143 82 137 M100 135 Q111 142 123 132" fill="none" stroke={OL} strokeWidth={bold ? 6 : 4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/** biểu tượng 512×512.
   icon: nền bo góc · square: vuông tràn viền, đầu to (iPhone tự bo góc) ·
   maskable: tràn viền, đầu thu vào vùng an toàn của Android · bare: chỉ cái đầu (favicon) */
export function Emblem({ variant = 'icon' }: { variant?: 'icon' | 'maskable' | 'square' | 'bare' }) {
  const u = useId().replace(/:/g, '')
  if (variant === 'bare') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="18 -6 184 184">
        <Head bold />
      </svg>
    )
  }
  const full = variant === 'maskable'
  const k = full ? 1.42 : 1.8
  const cx = 256
  const cy = full ? 262 : 270
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <defs>
        <linearGradient id={`bg${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c1d48" />
          <stop offset=".55" stopColor="#6b2f4a" />
          <stop offset="1" stopColor="#f07a3a" />
        </linearGradient>
        <radialGradient id={`moon${u}`} cx=".42" cy=".38" r=".7">
          <stop offset="0" stopColor="#fff7dc" />
          <stop offset="1" stopColor="#ffd98a" />
        </radialGradient>
        <clipPath id={`sq${u}`}>
          <rect width="512" height="512" rx={variant === 'icon' ? 116 : 0} />
        </clipPath>
      </defs>
      <g clipPath={`url(#sq${u})`}>
        <rect width="512" height="512" fill={`url(#bg${u})`} />
        {/* sao */}
        {[
          [70, 84, 5],
          [118, 150, 3],
          [430, 70, 4],
          [462, 168, 3],
          [64, 236, 3],
          [452, 262, 3.5],
        ].map(([x, y, r]) => (
          <path key={x} d={`M${x} ${y - r * 2} Q${x} ${y} ${x + r * 2} ${y} Q${x} ${y} ${x} ${y + r * 2} Q${x} ${y} ${x - r * 2} ${y} Q${x} ${y} ${x} ${y - r * 2}Z`} fill="#fff1c9" opacity=".9" />
        ))}
        {/* trăng sau lưng: bóng cái đầu in lên trăng */}
        <circle cx={cx} cy={cy - 24} r={full ? 172 : 200} fill="#ffe7a8" opacity=".14" />
        <circle cx={cx} cy={cy - 24} r={full ? 146 : 170} fill={`url(#moon${u})`} />
        <circle cx={cx + 70} cy={cy - 110} r="14" fill="#f2cf7c" opacity=".55" />
        <circle cx={cx - 92} cy={cy + 10} r="9" fill="#f2cf7c" opacity=".45" />
        {/* đồi */}
        <ellipse cx="256" cy={full ? 600 : 590} rx="420" ry="170" fill="#24172e" />
        <g transform={`translate(${cx} ${cy}) scale(${k}) translate(-110 -96)`}>
          <Head />
        </g>
      </g>
    </svg>
  )
}

/** trăng + cái đầu, không nền (để đặt lên nền khác, vd ảnh chia sẻ) */
export function MoonHead() {
  const u = useId().replace(/:/g, '')
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <radialGradient id={`m${u}`} cx=".42" cy=".38" r=".7">
          <stop offset="0" stopColor="#fff7dc" />
          <stop offset="1" stopColor="#ffd98a" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="196" fill="#ffe7a8" opacity=".12" />
      <circle cx="200" cy="200" r="168" fill={`url(#m${u})`} />
      <circle cx="270" cy="110" r="14" fill="#f2cf7c" opacity=".55" />
      <circle cx="100" cy="250" r="10" fill="#f2cf7c" opacity=".45" />
      <g transform="translate(200 214) scale(1.75) translate(-110 -96)">
        <Head />
      </g>
    </svg>
  )
}

/* ---------- chữ FoxxDogg ---------- */

const TILT = [-4, 3, -3, 4, -3, 3, -4, 3]
const LIFT = [0, -5, 2, -4, 1, -5, 2, -3]

function place(g: Glyph, i: number) {
  const cx = (g.x1 + g.x2) / 2
  const cy = (g.y1 + g.y2) / 2
  return `translate(0 ${LIFT[i]}) rotate(${TILT[i]} ${cx} ${cy})`
}

/** đôi tai trên chữ o: cáo nhọn, chó mềm */
function ears(g: Glyph, fox: boolean) {
  const l = g.x1 + 16
  const r = g.x2 - 16
  const t = g.y1 + 16
  if (fox) {
    return [`M${l - 12} ${t + 8} L${l - 16} ${t - 46} L${l + 28} ${t - 8}Z`, `M${r + 12} ${t + 8} L${r + 16} ${t - 46} L${r - 28} ${t - 8}Z`]
  }
  return [
    `M${l - 14} ${t + 6} C${l - 26} ${t - 20} ${l - 22} ${t - 40} ${l - 10} ${t - 46} C${l + 8} ${t - 38} ${l + 24} ${t - 22} ${l + 30} ${t - 6}Z`,
    `M${r + 14} ${t + 6} C${r + 26} ${t - 20} ${r + 22} ${t - 40} ${r + 10} ${t - 46} C${r - 8} ${t - 38} ${r - 24} ${t - 22} ${r - 30} ${t - 6}Z`,
  ]
}
function earInner(g: Glyph, fox: boolean) {
  const l = g.x1 + 16
  const r = g.x2 - 16
  const t = g.y1 + 16
  if (fox) {
    return [
      {
        d: `M${l - 16} ${t - 46} L${l - 14} ${t - 24} L${l - 1} ${t - 30}Z`,
        fill: OL,
      },
      {
        d: `M${r + 16} ${t - 46} L${r + 14} ${t - 24} L${r + 1} ${t - 30}Z`,
        fill: OL,
      },
    ]
  }
  return [
    {
      d: `M${l - 8} ${t - 4} C${l - 16} ${t - 20} ${l - 14} ${t - 32} ${l - 8} ${t - 36} C${l + 2} ${t - 30} ${l + 12} ${t - 18} ${l + 16} ${t - 8}Z`,
      fill: '#f6b3a1',
    },
    {
      d: `M${r + 8} ${t - 4} C${r + 16} ${t - 20} ${r + 14} ${t - 32} ${r + 8} ${t - 36} C${r - 2} ${t - 30} ${r - 12} ${t - 18} ${r - 16} ${t - 8}Z`,
      fill: '#f6b3a1',
    },
  ]
}

/** mỗi chữ: hình chữ + tai (nếu là chữ o) */
function shapes(g: Glyph, i: number) {
  const out = [g.d]
  if (g.ch === 'o') out.push(...ears(g, i < 4))
  return out
}

/** tagline: chữ "AI LÀ CÁO?" trên dải ruy băng; cx = tâm, y = đỉnh dải */
function Ribbon({ cx, y }: { cx: number; y: number }) {
  const tw = TAG.at(-1)!.x2 - TAG[0].x1
  const w = tw + 56
  const h = 58
  const x = cx - w / 2
  const tx = cx - tw / 2 - TAG[0].x1
  return (
    <g>
      {/* đuôi ruy băng gập ra sau */}
      <path
        d={`M${x + 10} ${y + 14} L${x - 34} ${y + 14} L${x - 18} ${y + h / 2 + 14} L${x - 34} ${y + h + 14} L${x + 10} ${y + h + 14}Z`}
        fill="#3d1d4f"
        stroke={OL}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d={`M${x + w - 10} ${y + 14} L${x + w + 34} ${y + 14} L${x + w + 18} ${y + h / 2 + 14} L${x + w + 34} ${y + h + 14} L${x + w - 10} ${y + h + 14}Z`}
        fill="#3d1d4f"
        stroke={OL}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d={`M${x} ${y + h} L${x + 10} ${y + h + 14} L${x + 10} ${y + h}Z M${x + w} ${y + h} L${x + w - 10} ${y + h + 14} L${x + w - 10} ${y + h}Z`} fill="#24102e" />
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#6a2f86" stroke={OL} strokeWidth="5" />
      <rect x={x + 8} y={y + 6} width={w - 16} height="8" rx="4" fill="#fff" opacity=".14" />
      <g transform={`translate(${tx} ${y + h / 2 + 15})`} fill="#fff1dc">
        {TAG.map((t) => (
          <path key={t.x} d={t.d} />
        ))}
      </g>
    </g>
  )
}

const WORD_X1 = WORD[0].x1
const WORD_X2 = WORD.at(-1)!.x2
const WORD_W = WORD_X2 - WORD_X1

/** chữ FoxxDogg (có thể kèm dải "AI LÀ CÁO?") — vẽ theo toạ độ gốc chữ, viewBox tự tính */
export function Wordmark({ tagline = true, className, title = 'FoxxDogg' }: { tagline?: boolean; className?: string; title?: string }) {
  const u = useId().replace(/:/g, '')
  const pad = 34
  const top = -210
  const bottom = tagline ? 150 : 76
  const vb = `${WORD_X1 - pad} ${top} ${WORD_W + pad * 2} ${bottom - top}`
  const all = WORD.map((g, i) => ({ g, i, ds: shapes(g, i) }))
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={vb} className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id={`fx${u}`} x1="0" y1="-150" x2="0" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffa24d" />
          <stop offset="1" stopColor="#e6452a" />
        </linearGradient>
        <linearGradient id={`dg${u}`} x1="0" y1="-150" x2="0" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff2c4" />
          <stop offset="1" stopColor="#f2ad45" />
        </linearGradient>
        {all.map(({ i, ds }) => (
          <clipPath key={i} id={`c${u}${i}`}>
            {ds.map((d) => (
              <path key={d} d={d} />
            ))}
          </clipPath>
        ))}
      </defs>
      {/* bóng khối đổ xuống */}
      <g fill="#1d1026" stroke="#1d1026" strokeWidth="30" strokeLinejoin="round" transform="translate(4 16)">
        {all.map(({ g, i, ds }) => (
          <g key={i} transform={place(g, i)}>
            {ds.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        ))}
      </g>
      {/* viền nhãn dán màu kem, các chữ dính liền nhau */}
      <g fill="#fff3df" stroke="#fff3df" strokeWidth="30" strokeLinejoin="round">
        {all.map(({ g, i, ds }) => (
          <g key={i} transform={place(g, i)}>
            {ds.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        ))}
      </g>
      {/* viền đậm + màu chữ + vạch sáng */}
      {all.map(({ g, i, ds }) => {
        const fox = i < 4
        return (
          <g key={i} transform={place(g, i)}>
            {ds.map((d) => (
              <path key={d} d={d} fill="none" stroke={OL} strokeWidth="13" strokeLinejoin="round" />
            ))}
            {ds.map((d) => (
              <path key={d} d={d} fill={`url(#${fox ? 'fx' : 'dg'}${u})`} />
            ))}
            <g clipPath={`url(#c${u}${i})`}>
              <rect x={g.x1 - 60} y={g.y1 - 80} width={g.x2 - g.x1 + 120} height={80 + (g.y2 - g.y1) * 0.3} fill="#fff" opacity=".28" />
              <rect x={g.x1 - 60} y={(g.y1 + g.y2) / 2 + 26} width={g.x2 - g.x1 + 120} height="120" fill="#000" opacity=".12" />
            </g>
            {g.ch === 'o' && earInner(g, fox).map((e) => <path key={e.d} d={e.d} fill={e.fill} />)}
          </g>
        )
      })}
      {tagline && <Ribbon cx={WORD_X1 + WORD_W / 2} y={62} />}
    </svg>
  )
}
