import { useId } from 'react'
import { OL, Shadow, Eye, Cheeks, Shine, Limb, stroke, type Pair } from './kit'

/* ===================== 1. ẾCH / CÓC ===================== */

function FrogBase({ skin, belly, children }: { skin: string; belly: string; children: React.ReactNode }) {
  return (
    <>
      <Shadow />
      <g className="mv">
        <ellipse cx="60" cy="158" rx="14" ry="6" fill={skin} {...stroke} />
        <ellipse cx="100" cy="158" rx="14" ry="6" fill={skin} {...stroke} />
        <path d="M50 130 C48 104 62 92 80 92 C98 92 112 104 110 130 C110 150 98 158 80 158 C62 158 50 150 50 130Z" fill={skin} {...stroke} />
        <ellipse cx="80" cy="133" rx="19" ry="19" fill={belly} />
        <Limb d="M55 112 Q44 124 53 136" color={skin} />
        <Limb d="M105 112 Q116 124 107 136" color={skin} />
        <circle cx="58" cy="56" r="16" fill={skin} {...stroke} />
        <circle cx="102" cy="56" r="16" fill={skin} {...stroke} />
        <ellipse cx="80" cy="80" rx="42" ry="27" fill={skin} {...stroke} />
        <circle cx="76" cy="75" r="1.6" fill={OL} />
        <circle cx="84" cy="75" r="1.6" fill={OL} />
        {children}
      </g>
    </>
  )
}

function Ech() {
  return (
    <FrogBase skin="#6cc04a" belly="#dff5b0">
      <Shine cx={62} cy={68} />
      <g className="blink">
        <Eye x={58} y={54} r={10} />
        <Eye x={102} y={54} r={10} />
      </g>
      <path d="M58 86 Q80 103 102 86" {...stroke} fill="none" />
      <Cheeks y={90} dx={30} />
      {/* lá sen nhỏ đội đầu */}
      <path d="M68 40 Q80 26 94 38 Q84 34 80 42Z" fill="#3f8f2c" {...stroke} strokeWidth={2.5} />
    </FrogBase>
  )
}

function Coc() {
  const SK = '#a08c4a'
  const lid = (x: number, y: number) => `M${x - 10} ${y} A10 10 0 0 1 ${x + 10} ${y} Z`
  return (
    <FrogBase skin={SK} belly="#efdca0">
      {/* mụn sần */}
      {[
        [56, 76, 4], [66, 70, 2.5], [96, 72, 3.5], [108, 80, 2.5], [88, 68, 2], [62, 116, 3.5],
        [100, 112, 3], [58, 140, 2.5], [104, 142, 3.5], [50, 60, 2.5], [110, 62, 3],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#6e5f2c" opacity=".55" />
      ))}
      <g>
        {[58, 102].map((x) => (
          <g key={x}>
            <circle cx={x} cy={54} r={10} fill="#f2a33a" stroke={OL} strokeWidth="3" />
            <ellipse cx={x} cy={56} rx={5.5} ry={2.2} fill={OL} />
            <path d={lid(x, 54)} fill={SK} stroke={OL} strokeWidth="3" strokeLinejoin="round" />
          </g>
        ))}
      </g>
      <path d="M46 42 L68 48 M114 42 L92 48" {...stroke} strokeWidth={3} fill="none" />
      <path d="M56 90 Q78 98 104 82" {...stroke} fill="none" />
      <path d="M98 86 q4 6 0 10 q-4 -4 0 -10Z" fill="#e05a6a" stroke={OL} strokeWidth="2" />
    </FrogBase>
  )
}

/* ===================== 2. ONG MẬT / ONG BẮP CÀY ===================== */

function OngMat() {
  const id = 'b' + useId().replace(/:/g, '')
  const Y = '#ffcf33'
  return (
    <>
      <Shadow rx={24} />
      <g className="mv hover">
        <g transform="rotate(-32 50 70)">
          <ellipse className="wing" cx="50" cy="70" rx="15" ry="24" fill="#e6f6ff" stroke={OL} strokeWidth="3" opacity=".95" />
        </g>
        <g transform="rotate(32 110 70)">
          <ellipse className="wing" cx="110" cy="70" rx="15" ry="24" fill="#e6f6ff" stroke={OL} strokeWidth="3" opacity=".95" />
        </g>
        <path d="M70 74 Q64 56 58 48 M90 74 Q96 56 102 48" {...stroke} fill="none" />
        <circle cx="58" cy="46" r="5" fill={OL} />
        <circle cx="102" cy="46" r="5" fill={OL} />
        <path d="M68 146 l-4 9 M92 146 l4 9" {...stroke} fill="none" />
        <path d="M75 146 L80 160 L85 146Z" fill={OL} />
        <clipPath id={id}>
          <ellipse cx="80" cy="108" rx="38" ry="42" />
        </clipPath>
        <ellipse cx="80" cy="108" rx="38" ry="42" fill={Y} />
        <g clipPath={`url(#${id})`}>
          <path d="M30 120 Q80 130 130 120 V132 Q80 142 30 132Z M30 142 Q80 152 130 142 V160 H30Z" fill={OL} />
        </g>
        <ellipse cx="80" cy="108" rx="38" ry="42" fill="none" {...stroke} />
        <Shine cx={62} cy={80} rx={10} ry={5} />
        <g className="blink">
          <Eye x={67} y={96} r={9} />
          <Eye x={93} y={96} r={9} />
        </g>
        <path d="M73 110 Q80 116 87 110" {...stroke} fill="none" />
        <Cheeks y={108} dx={24} />
      </g>
    </>
  )
}

function OngBapCay() {
  const id = 'h' + useId().replace(/:/g, '')
  const O = '#f08a24'
  return (
    <>
      <Shadow rx={22} />
      <g className="mv hover">
        <path className="wing wing--l" d="M62 80 C40 52 26 40 22 46 C26 64 42 80 62 88Z" fill="#fff1d6" stroke={OL} strokeWidth="3" strokeLinejoin="round" opacity=".95" />
        <path className="wing wing--r" d="M98 80 C120 52 134 40 138 46 C134 64 118 80 98 88Z" fill="#fff1d6" stroke={OL} strokeWidth="3" strokeLinejoin="round" opacity=".95" />
        <path d="M70 64 L60 50 L50 50 M90 64 L100 50 L110 50" {...stroke} fill="none" />
        <path d="M74 150 L80 174 L86 150Z" fill={OL} />
        <clipPath id={id}>
          <ellipse cx="80" cy="130" rx="24" ry="26" />
        </clipPath>
        <ellipse cx="80" cy="130" rx="24" ry="26" fill={O} />
        <g clipPath={`url(#${id})`}>
          <path d="M50 124 H110 V132 H50Z M50 140 H110 V148 H50Z" fill={OL} />
        </g>
        <ellipse cx="80" cy="130" rx="24" ry="26" fill="none" {...stroke} />
        <path d="M64 112 l-8 10 M96 112 l8 10" {...stroke} fill="none" />
        <ellipse cx="80" cy="86" rx="32" ry="28" fill={O} {...stroke} />
        <Shine cx={64} cy={70} />
        <path d="M56 86 Q64 72 76 86 Q66 94 56 86Z M104 86 Q96 72 84 86 Q94 94 104 86Z" fill={OL} />
        <circle cx="67" cy="84" r="2" fill="#fff" />
        <circle cx="93" cy="84" r="2" fill="#fff" />
        <path d="M56 74 L74 80 M104 74 L86 80" {...stroke} fill="none" />
        <path d="M72 102 q-5 6 2 9 M88 102 q5 6 -2 9" {...stroke} strokeWidth={3} fill="none" />
        <path d="M74 100 Q80 103 86 100" {...stroke} strokeWidth={2.6} fill="none" />
      </g>
    </>
  )
}

/* ===================== 3. NẤM RƠM / NẤM ĐỘC ===================== */

function MushBase({ cap, capD, stem, children, capShape }: { cap: string; capD: string; stem: string; children: React.ReactNode; capShape: string }) {
  return (
    <>
      <Shadow rx={30} />
      <g className="mv">
        <ellipse cx="68" cy="158" rx="10" ry="5" fill={stem} {...stroke} strokeWidth={3} />
        <ellipse cx="92" cy="158" rx="10" ry="5" fill={stem} {...stroke} strokeWidth={3} />
        <Limb d="M62 120 Q50 126 50 136" color={stem} w={10} />
        <Limb d="M98 120 Q110 126 110 136" color={stem} w={10} />
        <path d="M60 152 C58 126 64 106 68 92 L92 92 C96 106 102 126 100 152 C94 160 66 160 60 152Z" fill={stem} {...stroke} />
        <path d={capShape} fill={cap} {...stroke} />
        <path d="M40 95 Q80 104 120 95" stroke={capD} strokeWidth="3" fill="none" strokeLinecap="round" />
        {children}
      </g>
    </>
  )
}

const CAP_ROUND = 'M26 94 C26 52 52 32 80 32 C108 32 134 52 134 94 C120 103 40 103 26 94Z'
const CAP_DROOP = 'M24 98 C24 56 50 30 84 30 C114 32 136 56 136 96 C132 100 128 104 124 100 C116 104 96 104 80 103 C62 104 40 104 30 101 C27 103 24 102 24 98Z'

function NamRom() {
  return (
    <MushBase cap="#d98c4a" capD="#a85f25" stem="#f6ead0" capShape={CAP_ROUND}>
      {[
        [56, 58, 8, 6], [92, 46, 6, 4], [110, 72, 9, 6], [72, 80, 5, 4], [40, 82, 4, 3],
      ].map(([x, y, rx, ry], i) => (
        <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#f7d9a8" />
      ))}
      <Shine cx={60} cy={44} rx={10} ry={4} />
      <g className="blink">
        <Eye x={71} y={116} r={6.5} />
        <Eye x={89} y={116} r={6.5} />
      </g>
      <path d="M74 130 Q80 135 86 130" {...stroke} strokeWidth={3} fill="none" />
      <Cheeks y={126} dx={16} r={4} />
    </MushBase>
  )
}

function NamDoc() {
  return (
    <>
      <g className="spores">
        <circle cx="30" cy="70" r="3" fill="#b6ff5a" />
        <circle cx="132" cy="56" r="2.5" fill="#b6ff5a" />
        <circle cx="120" cy="120" r="2" fill="#b6ff5a" />
        <circle cx="40" cy="128" r="2.5" fill="#b6ff5a" />
      </g>
      <MushBase cap="#7b3fb0" capD="#4a2270" stem="#ece0f5" capShape={CAP_DROOP}>
        {[
          [56, 58, 8, 6], [94, 46, 6, 4], [112, 72, 9, 6], [72, 80, 5, 4], [40, 84, 4, 3],
        ].map(([x, y, rx, ry], i) => (
          <ellipse key={i} className="glowspot" cx={x} cy={y} rx={rx} ry={ry} fill="#b6ff5a" />
        ))}
        <path d="M58 102 q2 9 0 12 q-3 -4 0 -12Z M102 102 q2 8 0 11 q-3 -4 0 -11Z" fill="#7b3fb0" stroke={OL} strokeWidth="2" />
        <Shine cx={60} cy={44} rx={10} ry={4} />
        {[71, 89].map((x) => (
          <g key={x}>
            <circle cx={x} cy={116} r={6.5} fill="#e9ffd0" stroke={OL} strokeWidth="3" />
            <circle cx={x + 1} cy={117} r={3} fill="#4a8a10" />
            <path d={`M${x - 6.5} 116 A6.5 6.5 0 0 1 ${x + 6.5} 116Z`} fill="#ece0f5" stroke={OL} strokeWidth="3" strokeLinejoin="round" />
          </g>
        ))}
        <path d="M64 108 L76 112 M96 108 L84 112" {...stroke} strokeWidth={2.6} fill="none" />
        <path d="M70 128 Q80 136 92 126" {...stroke} strokeWidth={3} fill="none" />
        <path d="M86 129 l2 5 l2 -6" fill="#fff" stroke={OL} strokeWidth="1.8" strokeLinejoin="round" />
      </MushBase>
    </>
  )
}

export const pairsA: Pair[] = [
  {
    id: 'ech-coc',
    world: 'Ao Sen',
    hook: 'Da trơn hay da sần? Đứng gần mới biết — mà đứng gần thì đã muộn.',
    good: { name: 'Ếch', note: 'Dân ao, hiền, hay hát', Comp: Ech },
    evil: { name: 'Cóc', note: '"Cậu ông trời", muốn chiếm cả ao', Comp: Coc },
    neutral: 'Nòng Nọc — sống sót tới cuối ván thì hoá ếch và thắng riêng',
    map: 'Ao làng: lá sen làm bè, cống nước, bờ ruộng, giếng, chòi canh',
    meeting: 'Kêu "ộp ộp" — cả ao bơi về lá sen to',
    tell: 'Cóc đi qua bùn để lại dấu chân sần',
    bg: 'linear-gradient(#cfeee0, #9fd8c0)',
  },
  {
    id: 'ong',
    world: 'Tổ Ong',
    hook: 'Cùng sọc vàng đen, nhưng một bên làm mật, một bên đi săn.',
    good: { name: 'Ong Mật', note: 'Thợ trong tổ, chăm như ong', Comp: OngMat },
    evil: { name: 'Ong Bắp Cày', note: 'Đội lốt ong thợ để vào tổ', Comp: OngBapCay },
    neutral: 'Bướm — chỉ cần hút đủ 5 bông hoa trên bản đồ',
    map: 'Tổ ong lục giác nhiều tầng, vườn hoa, gốc cây, hũ mật của người nuôi',
    meeting: 'Rung tổ — cả đàn bay về phòng ong chúa',
    tell: 'Bay ngang hoa thì Ong Mật dính phấn vàng, Bắp Cày không dính',
    bg: 'linear-gradient(#fff1c2, #ffd97a)',
  },
  {
    id: 'nam',
    world: 'Rừng Ẩm',
    hook: 'Nấm nào cũng xinh. Có nấm ăn được, có nấm ăn xong khỏi về.',
    good: { name: 'Nấm Rơm', note: 'Hiền, mọc thành bụi', Comp: NamRom },
    evil: { name: 'Nấm Độc', note: 'Tô mũ cho giống, phát sáng trong tối', Comp: NamDoc },
    neutral: 'Đom Đóm — thắp đủ đèn khắp rừng thì thắng',
    map: 'Rừng đêm sau mưa: gốc cây mục, hang rễ, suối, ụ mối',
    meeting: 'Sấm nổ — cả bọn chui dưới tán lá to',
    tell: 'Cúp đèn thì đốm mũ Nấm Độc loé sáng một chút',
    bg: 'linear-gradient(#d9ecd0, #a9cfa0)',
  },
]
