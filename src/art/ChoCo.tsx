import { OL, Part, Shadow, line } from './parts'
import { BodyBack, BodyFront, EAR_MODE, FaceWear, HeadWear, NeckWear } from './Outfit'
import type { Outfit } from '../game/types'
import { BodyMarks, CoatDefs, EarMarks, HeadMarks, LegMarks, earFill } from './coatMarks'

/* Chó Cỏ — chó ta lông ngắn, tai vểnh hơi ngả, đuôi cuộn, mõm sáng màu,
   hai chấm lông mày. Khung 200×220, mặt đất y≈206. */

export interface Coat {
  id: string
  name: string
  fur: string
  shade: string
  cream: string
  brow: string
  /** Khoang: mảng lông quanh một mắt */
  patch?: string
  /** hoa văn lông: vện, đốm, bò sữa, mè (sẫm dần lên đầu), ba màu, mặt nạ (kiểu husky) */
  pattern?: 'brindle' | 'spots' | 'cow' | 'sesame' | 'tri' | 'mask'
  /** màu hoa văn */
  mark?: string
  collar: string
}

export const COATS: Coat[] = [
  { id: 'vang', name: 'Vàng', fur: '#e8a25a', shade: '#c97f3c', cream: '#fff3e0', brow: '#fff3e0', collar: '#e4483a' },
  { id: 'den', name: 'Mực', fur: '#3f3a42', shade: '#29252c', cream: '#e9c79c', brow: '#e9a86a', collar: '#2bb3a3' },
  { id: 'trang', name: 'Bông', fur: '#f8f2e8', shade: '#ddd0bf', cream: '#ffffff', brow: '#e8d6bf', collar: '#f2b632' },
  { id: 'nau', name: 'Nâu', fur: '#a8683a', shade: '#82502a', cream: '#f6dfc2', brow: '#f6dfc2', collar: '#3d8bd9' },
  { id: 'khoang', name: 'Khoang', fur: '#f8f2e8', shade: '#ddd0bf', cream: '#ffffff', brow: '#e8d6bf', patch: '#b8733e', collar: '#e4483a' },
  { id: 'xam', name: 'Tro', fur: '#a9a4a0', shade: '#85807b', cream: '#f1ece6', brow: '#f1ece6', collar: '#9b6bd6' },
  { id: 'ven', name: 'Vện', fur: '#c08a52', shade: '#9a6a3a', cream: '#f7e3c6', brow: '#f7e3c6', pattern: 'brindle', mark: '#4e3020', collar: '#2bb3a3' },
  { id: 'dom', name: 'Đốm', fur: '#fbf7f0', shade: '#e0d6c8', cream: '#ffffff', brow: '#e8dccb', pattern: 'spots', mark: '#2f2a2e', collar: '#e4483a' },
  { id: 'bosua', name: 'Bò Sữa', fur: '#fbf7f0', shade: '#ddd3c5', cream: '#ffffff', brow: '#e8dccb', pattern: 'cow', mark: '#3a3438', collar: '#f2b632' },
  { id: 'me', name: 'Mè', fur: '#d98a4a', shade: '#b56a33', cream: '#fff1df', brow: '#fff1df', pattern: 'sesame', mark: '#4a2c1c', collar: '#3d8bd9' },
  { id: 'bamau', name: 'Ba Màu', fur: '#34303a', shade: '#221f27', cream: '#ffffff', brow: '#df9a58', pattern: 'tri', mark: '#d08a4a', collar: '#e4483a' },
  { id: 'may', name: 'Mây', fur: '#7b8494', shade: '#5e6676', cream: '#ffffff', brow: '#ffffff', pattern: 'mask', collar: '#f2b632' },
  { id: 'kem', name: 'Kem', fur: '#f1d9ae', shade: '#d6b885', cream: '#fff8ea', brow: '#fff8ea', collar: '#9b6bd6' },
  { id: 'soco', name: 'Socola', fur: '#6e4532', shade: '#533323', cream: '#e8c4a2', brow: '#e8c4a2', collar: '#ff7aa2' },
]

const HEAD =
  'M52 104 C50 70 72 52 100 52 C128 52 150 70 148 104 C148 118 141 128 133 132 L137 139 L124 137 C116 142 108 145 100 145 C92 145 84 142 76 137 L63 139 L67 132 C59 128 52 118 52 104Z'
const EAR_L = 'M62 86 C56 62 58 42 64 30 C75 37 87 50 91 61Z'
const EAR_R = 'M138 86 C144 62 142 42 136 30 C125 37 113 50 109 61Z'
const BODY = 'M72 198 C66 170 76 146 100 146 C124 146 134 170 128 198Z'
const TAIL = 'M126 170 C160 168 168 128 147 121 C130 116 128 140 143 138'

function Leg({ x, coat }: { x: number; coat: Coat }) {
  return (
    <g>
      <path d={`M${x} 180 C${x} 171 ${x + 15} 171 ${x + 15} 180 V198 H${x}Z`} fill={coat.fur} stroke={OL} strokeWidth="3.2" strokeLinejoin="round" />
      <LegMarks coat={coat} x={x} />
      <ellipse cx={x + 7.5} cy={201} rx={9.5} ry={5.8} fill={coat.cream} stroke={OL} strokeWidth="3" />
      <path d={`M${x + 4.5} 199 v3.5 M${x + 10.5} 199 v3.5`} {...line} strokeWidth={1.8} />
    </g>
  )
}

/** hai tai; tuck = cụp ra hai bên dưới vành nón (xoay quanh gốc tai) */
function Ears({ coat, tuck }: { coat: Coat; tuck?: boolean }) {
  return (
    <>
      <g transform={tuck ? 'rotate(-62 80 80)' : undefined}>
        <g className="ear-l">
          <Part d={EAR_L} fill={earFill(coat, 'l')} shade="M50 70 L96 56 L96 100 L50 100Z" shadeFill={coat.shade}>
            <EarMarks coat={coat} side="l" />
            <path d="M67 76 C65 60 67 47 69 41 C77 48 83 56 85 62Z" fill="#f4b6a0" />
          </Part>
        </g>
      </g>
      <g transform={tuck ? 'rotate(62 120 80)' : undefined}>
        <g className="ear-r">
          <Part d={EAR_R} fill={earFill(coat, 'r')} shade="M150 70 L104 56 L104 100 L150 100Z" shadeFill={earFill(coat, 'r') === coat.fur ? coat.shade : '#24202a'}>
            <EarMarks coat={coat} side="r" />
            <path d="M133 76 C135 60 133 47 131 41 C123 48 117 56 115 62Z" fill="#f4b6a0" />
          </Part>
        </g>
      </g>
    </>
  )
}

function Eye({ x }: { x: number }) {
  return (
    <g>
      <ellipse cx={x} cy={100} rx={8} ry={9.5} fill={OL} />
      <ellipse cx={x} cy={102.5} rx={5.6} ry={6} fill="#7a4626" />
      <ellipse cx={x} cy={102} rx={3.2} ry={3.8} fill="#1e120c" />
      <circle cx={x + 3} cy={96} r={3} fill="#fff" />
      <circle cx={x - 3.2} cy={105} r={1.4} fill="#fff" />
    </g>
  )
}

export function ChoCo({ coat = COATS[0], shadow = true, outfit }: { coat?: Coat; shadow?: boolean; outfit?: Outfit }) {
  const ear = outfit?.head ? EAR_MODE[outfit.head] : undefined
  return (
    <>
      <CoatDefs coat={coat} />
      {shadow && <Shadow />}
      <g className="mv">
        {/* đuôi cuộn */}
        <g className="wag">
          <path d={TAIL} {...line} strokeWidth={19} />
          <path d={TAIL} stroke={coat.fur} strokeWidth={12} strokeLinecap="round" fill="none" />
          <path d="M136 122 C130 127 132 137 143 138" stroke={coat.cream} strokeWidth={12} strokeLinecap="round" fill="none" />
        </g>
        {/* chân sau */}
        <ellipse cx="76" cy="199" rx="12" ry="7" fill={coat.shade} stroke={OL} strokeWidth="3" />
        <ellipse cx="124" cy="199" rx="12" ry="7" fill={coat.shade} stroke={OL} strokeWidth="3" />
        {/* thân */}
        <Part d={BODY} fill={coat.fur} shade="M114 140 C132 152 140 180 132 206 L160 206 L160 140Z" shadeFill={coat.shade}>
          <BodyMarks coat={coat} />
          <path d="M86 150 Q100 166 114 150 Q119 176 100 190 Q81 176 86 150Z" fill={coat.cream} />
        </Part>
        <BodyBack id={outfit?.body} />
        <Leg x={81} coat={coat} />
        <Leg x={104} coat={coat} />
        <BodyFront id={outfit?.body} />
        {/* vòng cổ + thẻ tên */}
        <path d="M73 139 Q100 154 127 139 L127 147 Q100 162 73 147Z" fill={coat.collar} stroke={OL} strokeWidth="3" strokeLinejoin="round" />
        {!outfit?.neck && (
        <g className="tag">
          <circle cx="100" cy="161" r="6.5" fill="#f2c14e" stroke={OL} strokeWidth="2.6" />
          <circle cx="98" cy="159" r="1.8" fill="#fff" opacity=".8" />
        </g>
        )}
        <NeckWear id={outfit?.neck} />
        {/* tai */}
        <Ears coat={coat} tuck={ear === 'tuck'} />
        {/* đầu */}
        <Part d={HEAD} fill={coat.fur} shade="M30 118 C64 150 136 150 170 112 L170 170 L30 170Z" shadeFill={coat.shade}>
          {coat.patch && <path d="M58 76 C68 66 94 70 96 90 C98 106 84 113 72 109 C60 105 54 90 58 76Z" fill={coat.patch} />}
          <HeadMarks coat={coat} />
          <path d="M66 117 C70 102 88 100 100 106 C112 100 130 102 134 117 C138 133 120 148 100 148 C80 148 62 133 66 117Z" fill={coat.cream} />
          <ellipse cx="74" cy="66" rx="16" ry="7" fill="#fff" opacity=".22" transform="rotate(-20 74 66)" />
        </Part>
        <ellipse cx="82" cy="84" rx="5.5" ry="3.8" fill={coat.brow} />
        <ellipse cx="118" cy="84" rx="5.5" ry="3.8" fill={coat.brow} />
        <g className="blink">
          <Eye x={82} />
          <Eye x={118} />
        </g>
        <ellipse cx="72" cy="119" rx="6.5" ry="4.2" fill="#ff8f9c" opacity=".55" />
        <ellipse cx="128" cy="119" rx="6.5" ry="4.2" fill="#ff8f9c" opacity=".55" />
        {/* mũi + miệng + lưỡi */}
        <path d="M91 113 Q100 108 109 113 Q108 120 100 122.5 Q92 120 91 113Z" fill={OL} />
        <ellipse cx="96.5" cy="112.5" rx="3" ry="1.6" fill="#fff" opacity=".6" />
        <path d="M95 128.5 C95 138 105 138 105 128.5Z" fill="#ff7e8f" stroke={OL} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M100 129 v4" stroke="#d65a6c" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M100 122.5 V126 M100 126 Q94 132 88 127 M100 126 Q106 132 112 127" {...line} strokeWidth={2.6} />
        <FaceWear id={outfit?.face} />
        <HeadWear id={outfit?.head} />
        {/* mũ len, tai nghe: tai thò lên trên mũ */}
        {ear === 'over' && <Ears coat={coat} />}
      </g>
    </>
  )
}
