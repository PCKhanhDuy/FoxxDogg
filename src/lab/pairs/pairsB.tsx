import { OL, Shadow, Eye, Cheeks, Shine, Limb, stroke, type Pair } from './kit'

/* ===================== 4. CHÓ CỎ / CÁO ===================== */

function ChoCo() {
  const T = '#e9a15b'
  const W = '#fff5e6'
  return (
    <>
      <Shadow />
      <g className="mv">
        <g className="wag">
          <Limb d="M106 132 C130 130 132 102 114 102 C102 102 104 118 114 116" color={T} w={15} />
        </g>
        <path d="M52 156 C46 126 58 104 80 104 C102 104 114 126 108 156Z" fill={T} {...stroke} />
        <path d="M66 112 Q80 128 94 112 Q98 140 80 152 Q62 140 66 112Z" fill={W} />
        <ellipse cx="67" cy="156" rx="10" ry="6" fill={W} {...stroke} strokeWidth={3} />
        <ellipse cx="93" cy="156" rx="10" ry="6" fill={W} {...stroke} strokeWidth={3} />
        <path d="M52 58 L54 24 L78 46Z" fill={T} {...stroke} />
        <path d="M57 50 L58 34 L70 46Z" fill="#f7b9a0" />
        <path d="M108 58 L106 24 L82 46Z" fill={T} {...stroke} />
        <path d="M103 50 L102 34 L90 46Z" fill="#f7b9a0" />
        <ellipse cx="80" cy="74" rx="35" ry="30" fill={T} {...stroke} />
        <path d="M48 82 C54 98 68 103 80 103 C92 103 106 98 112 82 C102 88 92 82 80 84 C68 82 58 88 48 82Z" fill={W} />
        <ellipse cx="80" cy="74" rx="35" ry="30" fill="none" {...stroke} />
        <Shine cx={64} cy={56} />
        <ellipse cx="66" cy="60" rx="4" ry="3" fill={W} />
        <ellipse cx="94" cy="60" rx="4" ry="3" fill={W} />
        <g className="blink">
          <ellipse cx="68" cy="72" rx="4.5" ry="5.5" fill={OL} />
          <ellipse cx="92" cy="72" rx="4.5" ry="5.5" fill={OL} />
          <circle cx="69.5" cy="70" r="1.5" fill="#fff" />
          <circle cx="93.5" cy="70" r="1.5" fill="#fff" />
        </g>
        <ellipse cx="80" cy="84" rx="5.5" ry="4" fill={OL} />
        <path d="M74 90 Q77 94 80 90 Q83 94 86 90" {...stroke} strokeWidth={2.6} fill="none" />
        <path d="M78 93 q2 7 4 0" fill="#ff7a8a" stroke={OL} strokeWidth="2" />
        <Cheeks y={88} dx={22} r={4.5} />
      </g>
    </>
  )
}

function Cao() {
  const O = '#e5672b'
  const W = '#fff5e6'
  return (
    <>
      <Shadow />
      <g className="mv">
        <g className="wag wag--slow">
          <path d="M100 146 C132 150 152 118 140 88 C138 84 132 82 130 86 C134 110 120 126 100 128Z" fill={O} {...stroke} />
          <path d="M131 86 C134 82 139 84 140 88 C143 96 143 104 141 110 C138 102 135 94 131 90Z" fill={W} stroke={OL} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
        <path d="M54 156 C48 126 60 104 80 104 C100 104 112 126 106 156Z" fill={O} {...stroke} />
        <path d="M68 112 Q80 126 92 112 Q96 138 80 150 Q64 138 68 112Z" fill={W} />
        <ellipse cx="68" cy="156" rx="10" ry="6" fill={OL} />
        <ellipse cx="92" cy="156" rx="10" ry="6" fill={OL} />
        <path d="M50 62 L46 16 L78 44Z" fill={O} {...stroke} />
        <path d="M46 16 L48 32 L59 27Z" fill={OL} />
        <path d="M110 62 L114 16 L82 44Z" fill={O} {...stroke} />
        <path d="M114 16 L112 32 L101 27Z" fill={OL} />
        <path d="M44 74 C44 52 60 42 80 42 C100 42 116 52 116 74 L126 88 C112 92 98 104 80 104 C62 104 48 92 34 88Z" fill={O} {...stroke} />
        <path d="M37 88 C50 92 64 100 80 102 C96 100 110 92 123 88 C112 82 100 84 80 86 C60 84 48 82 37 88Z" fill={W} />
        <path d="M44 74 C44 52 60 42 80 42 C100 42 116 52 116 74 L126 88 C112 92 98 104 80 104 C62 104 48 92 34 88Z" fill="none" {...stroke} />
        <Shine cx={64} cy={54} />
        <path d="M58 72 Q67 62 76 72 Q67 77 58 72Z M102 72 Q93 62 84 72 Q93 77 102 72Z" fill="#ffd23f" stroke={OL} strokeWidth="2.6" strokeLinejoin="round" />
        <ellipse cx="67" cy="71" rx="1.6" ry="4" fill={OL} />
        <ellipse cx="93" cy="71" rx="1.6" ry="4" fill={OL} />
        <path d="M56 62 L74 66 M104 62 L86 66" {...stroke} strokeWidth={3} fill="none" />
        <ellipse cx="80" cy="86" rx="5" ry="3.6" fill={OL} />
        <path d="M70 94 Q82 99 92 91" {...stroke} strokeWidth={2.8} fill="none" />
      </g>
    </>
  )
}

/* ===================== 5. ỐC / SÊN ĐỘI VỎ ===================== */

function SlugBody({ color }: { color: string }) {
  return (
    <>
      <path d="M26 154 C24 124 32 98 50 98 C66 98 70 116 70 138 L124 142 C136 144 140 154 130 158 C108 162 40 162 26 154Z" fill={color} {...stroke} />
      <Limb d="M44 102 L34 70" color={color} w={9} />
      <Limb d="M58 100 L60 66" color={color} w={9} />
    </>
  )
}

function Oc() {
  return (
    <>
      <Shadow rx={50} cy={162} />
      <g className="mv crawl">
        <SlugBody color="#9fd4c9" />
        <circle cx="100" cy="112" r="32" fill="#f2a65a" {...stroke} />
        <path d="M100 108 A4 4 0 1 1 96 112 A9 9 0 1 1 105 121 A15 15 0 1 1 89 105 A22 22 0 1 1 118 130" stroke="#c46f2a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <Shine cx={88} cy={92} />
        <g className="blink">
          <Eye x={34} y={64} r={8} />
          <Eye x={60} y={60} r={8} />
        </g>
        <path d="M38 124 Q46 130 54 124" {...stroke} strokeWidth={3} fill="none" />
        <Cheeks cx={46} y={118} dx={12} r={4} />
      </g>
    </>
  )
}

function Sen() {
  const C = '#9a8fb8'
  return (
    <>
      <Shadow rx={50} cy={162} />
      <path className="slime" d="M2 162 Q20 156 36 160 Q26 164 2 162Z" fill="#c9f0ff" opacity=".8" />
      <g className="mv crawl">
        <SlugBody color={C} />
        <circle cx="44" cy="140" r="3" fill="#fff" opacity=".5" />
        <circle cx="90" cy="150" r="2.5" fill="#fff" opacity=".5" />
        {/* vỏ giả: gáo dừa sơn vẽ, có quai đeo và nhãn giá */}
        <path d="M76 126 Q92 158 116 142" stroke="#5b3a2a" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="100" cy="110" r="30" fill="#c98b5a" {...stroke} />
        <path d="M100 110 m-6 0 l6 -6 l8 8 l-10 10 l-14 -14 l18 -18 l20 20" stroke="#8a5530" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M80 92 l6 6 m0 -6 l-6 6 M114 126 l6 6 m0 -6 l-6 6" stroke="#5b3a2a" strokeWidth="2" strokeLinecap="round" />
        <path d="M124 92 L134 108" stroke={OL} strokeWidth="1.6" />
        <g className="tag">
          <rect x="128" y="106" width="16" height="11" rx="2" fill="#fff" stroke={OL} strokeWidth="2" transform="rotate(18 136 112)" />
          <path d="M132 111 h7" stroke="#d7263d" strokeWidth="2" transform="rotate(18 136 112)" />
        </g>
        {[34, 60].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={64 - i * 4} r={8} fill="#fff" stroke={OL} strokeWidth="3" />
            <circle cx={x + 2} cy={66 - i * 4} r={3.4} fill={OL} />
            <path d={`M${x - 8} ${64 - i * 4} A8 8 0 0 1 ${x + 8} ${64 - i * 4}Z`} fill={C} stroke={OL} strokeWidth="3" strokeLinejoin="round" />
          </g>
        ))}
        <path d="M36 122 Q48 132 60 120" {...stroke} strokeWidth={3} fill="none" />
        <path d="M50 127 q3 8 7 1" fill="#ff7a8a" stroke={OL} strokeWidth="2" />
      </g>
    </>
  )
}

/* ===================== 6. GẤU TRÚC / GẤU MÈO ===================== */

function GauTruc() {
  const W = '#fbfbf7'
  const K = '#33333d'
  return (
    <>
      <Shadow />
      <g className="mv">
        <ellipse cx="66" cy="156" rx="12" ry="7" fill={K} {...stroke} strokeWidth={3} />
        <ellipse cx="94" cy="156" rx="12" ry="7" fill={K} {...stroke} strokeWidth={3} />
        <ellipse cx="80" cy="128" rx="33" ry="30" fill={W} {...stroke} />
        <g className="munch">
          <rect x="104" y="92" width="6" height="52" rx="3" fill="#7cc04a" stroke={OL} strokeWidth="2.5" transform="rotate(14 107 118)" />
          <path d="M112 96 q12 -8 16 -2 q-8 6 -16 2Z" fill="#5aa83a" stroke={OL} strokeWidth="2" />
        </g>
        <path d="M54 108 C40 116 40 134 50 140 C58 142 62 126 64 116Z" fill={K} {...stroke} strokeWidth={3} />
        <path d="M106 108 C120 116 120 134 110 140 C102 142 98 126 96 116Z" fill={K} {...stroke} strokeWidth={3} />
        <circle cx="54" cy="46" r="12" fill={K} {...stroke} strokeWidth={3} />
        <circle cx="106" cy="46" r="12" fill={K} {...stroke} strokeWidth={3} />
        <ellipse cx="80" cy="74" rx="37" ry="32" fill={W} {...stroke} />
        <Shine cx={62} cy={54} />
        <ellipse cx="65" cy="74" rx="10" ry="13" fill={K} transform="rotate(28 65 74)" />
        <ellipse cx="95" cy="74" rx="10" ry="13" fill={K} transform="rotate(-28 95 74)" />
        <g className="blink">
          <circle cx="66" cy="72" r="4.5" fill={W} />
          <circle cx="94" cy="72" r="4.5" fill={W} />
          <circle cx="67" cy="73" r="2.4" fill={OL} />
          <circle cx="93" cy="73" r="2.4" fill={OL} />
        </g>
        <ellipse cx="80" cy="86" rx="5" ry="3.6" fill={K} />
        <path d="M75 92 Q80 96 85 92" {...stroke} strokeWidth={2.6} fill="none" />
        <Cheeks y={90} dx={24} r={4.5} />
      </g>
    </>
  )
}

function GauMeo() {
  const G = '#9a9ca8'
  const GD = '#55576a'
  const W = '#eeeff3'
  return (
    <>
      <Shadow />
      <g className="mv">
        <g className="wag wag--slow">
          <path d="M100 142 C130 148 148 124 142 100 C138 94 130 96 130 102 C132 118 120 128 102 126Z" fill={G} {...stroke} />
          <path d="M112 134 L120 124 M124 132 L130 118 M134 122 L138 108" stroke={GD} strokeWidth="6" strokeLinecap="round" />
        </g>
        <ellipse cx="66" cy="156" rx="11" ry="6.5" fill={GD} {...stroke} strokeWidth={3} />
        <ellipse cx="94" cy="156" rx="11" ry="6.5" fill={GD} {...stroke} strokeWidth={3} />
        <ellipse cx="80" cy="128" rx="32" ry="29" fill={G} {...stroke} />
        <ellipse cx="80" cy="134" rx="17" ry="17" fill={W} />
        {/* bao tải chôm được */}
        <path d="M106 128 C98 108 116 100 124 112 C132 124 124 140 110 136Z" fill="#c9a46a" {...stroke} strokeWidth={3} />
        <path d="M108 112 l8 -6 l4 6" stroke={OL} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <Limb d="M58 112 Q46 124 54 136" color={GD} />
        <Limb d="M102 112 Q110 118 108 126" color={GD} />
        <path d="M50 60 C44 36 62 34 70 48Z" fill={G} {...stroke} strokeWidth={3} />
        <path d="M110 60 C116 36 98 34 90 48Z" fill={G} {...stroke} strokeWidth={3} />
        <path d="M54 52 C52 42 60 42 64 48Z M106 52 C108 42 100 42 96 48Z" fill={GD} />
        <ellipse cx="80" cy="76" rx="36" ry="31" fill={G} {...stroke} />
        <path d="M48 66 Q64 54 78 66 M112 66 Q96 54 82 66" stroke={W} strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M45 72 C56 62 70 66 80 74 C90 66 104 62 115 72 C112 86 100 86 92 80 C86 82 74 82 68 80 C60 86 48 86 45 72Z" fill={OL} />
        <ellipse cx="80" cy="91" rx="14" ry="10" fill={W} />
        <ellipse cx="80" cy="76" rx="36" ry="31" fill="none" {...stroke} />
        <circle cx="66" cy="74" r="4.2" fill="#fff" />
        <circle cx="94" cy="74" r="4.2" fill="#fff" />
        <circle cx="67.5" cy="74.5" r="2.2" fill={OL} />
        <circle cx="95.5" cy="74.5" r="2.2" fill={OL} />
        <ellipse cx="80" cy="86" rx="4.6" ry="3.4" fill={OL} />
        <path d="M70 93 Q80 100 91 91" {...stroke} strokeWidth={2.6} fill="none" />
        <path d="M84 95 l2 5 l2 -5.5" fill="#fff" stroke={OL} strokeWidth="1.6" strokeLinejoin="round" />
      </g>
    </>
  )
}

export const pairsB: Pair[] = [
  {
    id: 'cho-cao',
    world: 'Xóm Gà',
    hook: 'Tai vểnh, đuôi xù, lông vàng cam — Chó Cỏ giữ xóm, Cáo trà trộn rình chuồng gà.',
    good: { name: 'Chó Cỏ', note: 'Giữ xóm, trung thành, hay sủa', Comp: ChoCo },
    evil: { name: 'Cáo', note: 'Nhuộm lông cho giống, đi rón rén', Comp: Cao },
    neutral: 'Gà Mái — ấp nở đủ trứng trước khi bị bắt thì thắng',
    map: 'Xóm quê: chuồng gà, đống rơm, bụi tre, cổng làng, giếng',
    meeting: 'Sủa báo động — cả xóm chạy ra sân đình',
    tell: 'Cáo không vẫy đuôi khi được khen',
    bg: 'linear-gradient(#ffe6cc, #f6c99a)',
  },
  {
    id: 'oc-sen',
    world: 'Vườn Rau',
    hook: 'Ai cũng có vỏ. Nhưng có vỏ là nhà, có vỏ là... gáo dừa mua ngoài chợ.',
    good: { name: 'Ốc', note: 'Chậm mà chắc, vỏ thật', Comp: Oc },
    evil: { name: 'Sên', note: 'Đeo vỏ giả, còn dính nhãn giá', Comp: Sen },
    neutral: 'Chim Sẻ — mổ trúng 2 con là thắng, nhưng ai cũng sợ',
    map: 'Vườn rau sau mưa: luống cải, chậu kiểng, vòi tưới, đống lá',
    meeting: 'Mưa rào — cả bọn rút vào dưới tàu lá chuối',
    tell: 'Sên để lại vệt nhớt sáng; Ốc thì không',
    bg: 'linear-gradient(#e2f2d4, #b8dca0)',
  },
  {
    id: 'gau',
    world: 'Rừng Tre',
    hook: 'Đeo mặt nạ đen trắng cả hai. Một con ăn tre, một con... ăn trộm.',
    good: { name: 'Gấu Trúc', note: 'Hiền, lười, ăn tre cả ngày', Comp: GauTruc },
    evil: { name: 'Gấu Mèo', note: 'Đội lốt gấu trúc, khoái chôm đồ', Comp: GauMeo },
    neutral: 'Khỉ — giấu đủ 3 món đồ của người khác mà không bị bắt',
    map: 'Rừng tre: suối, cầu khỉ, hang đá, kho măng, chòi kiểm lâm',
    meeting: 'Gõ ống tre — tụ về bãi đá giữa rừng',
    tell: 'Gấu Mèo hay rửa tay ở suối trước khi họp',
    bg: 'linear-gradient(#e0efe0, #b2d4b4)',
  },
]
