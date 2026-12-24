import type { ReactNode } from 'react'
import { OL, Part, line } from './parts'

/* Trang phục + phụ kiện vẽ chồng lên Chó Cỏ (khung 200×220, cùng toạ độ với ChoCo).
   Cùng phong cách với nhân vật: viền nâu đậm, đổ bóng hai tông bên phải, vệt sáng bên trái.
   Lớp vẽ: áo (thân) → chân → tay áo/ống quần → vòng cổ → đồ cổ → tai → đầu → đồ mặt → đồ đầu.

   Mốc giải phẫu: đầu x52–148 y52–145 · tai chóp (64,30)/(136,30), gốc tai y61–86
   · mắt (82,100)/(118,100) · mũi (100,113–122) · vòng cổ y139–162, thẻ tên (100,161)
   · thân x72–128 y146–198 · chân trước x81–96 / x104–119 từ y171 tới y198. */

const SW = 3.2
const S = { stroke: OL, strokeWidth: SW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
/** bóng phải cho đồ ở thân (cắt gọn trong món đồ) */
const SHADE_BODY = 'M112 130 C134 146 142 178 134 210 L170 210 L170 130Z'
/** vệt sáng nhỏ bên trái */
const Gloss = ({ x, y, rx = 6, ry = 2.6, r = -25, o = 0.45 }: { x: number; y: number; rx?: number; ry?: number; r?: number; o?: number }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={o} transform={`rotate(${r} ${x} ${y})`} />
)

/** tai: 'tuck' = vành nón rộng đè tai, tai cụp ra hai bên · 'over' = tai thò qua mũ (vẽ tai lên trên mũ) */
export type EarMode = 'tuck' | 'over'
export const EAR_MODE: Record<string, EarMode> = {
  nonla: 'tuck',
  phot: 'tuck',
  baohiem: 'tuck',
  mulen: 'over',
  tainghe: 'over',
}

/* =====================================================================
   ÁO — lớp sau (thân, vẽ trước chân) + lớp trước (tay áo / ống quần trùm chân)
   ===================================================================== */

const TORSO = 'M69 191 C63 168 73 144 100 144 C127 144 137 168 131 191 Q100 198 69 191Z'
const TORSO_LONG = 'M66 197 C59 170 71 143 100 143 C129 143 141 170 134 197 Q100 205 66 197Z'

/** ống tay trùm lên chân trước; x = mép trái chân (81 hoặc 104) */
function sleeve(x: number, bottom: number) {
  return `M${x - 1.5} ${bottom} V180 C${x - 1.5} 169.5 ${x + 16.5} 169.5 ${x + 16.5} 180 V${bottom} Q${x + 7.5} ${bottom + 3} ${x - 1.5} ${bottom}Z`
}

function Sleeves({ fill, shade, bottom, cuff, cuffFill, children }: { fill: string; shade: string; bottom: number; cuff?: number; cuffFill?: string; children?: (x: number) => ReactNode }) {
  return (
    <>
      {[81, 104].map((x) => (
        <Part key={x} d={sleeve(x, bottom)} fill={fill} shade={`M${x + 10} 165 L${x + 20} 165 L${x + 20} 205 L${x + 10} 205Z`} shadeFill={shade} sw={3}>
          <Gloss x={x + 4} y={177} rx={2.2} ry={4} r={0} o={0.35} />
          {cuff !== undefined && <rect x={x - 3} y={cuff} width={21} height={bottom - cuff + 4} fill={cuffFill ?? shade} />}
          {cuff !== undefined && <path d={`M${x - 2} ${cuff} Q${x + 7.5} ${cuff + 2.5} ${x + 17} ${cuff}`} {...line} strokeWidth={2.2} />}
          {children?.(x)}
        </Part>
      ))}
    </>
  )
}

export function BodyBack({ id }: { id?: string }) {
  switch (id) {
    case 'aothun':
      // áo thun vàng: gấu áo may viền, sao nhỏ in ngực phải
      return (
        <Part d={TORSO} fill="#f5bf3c" shade={SHADE_BODY} shadeFill="#d99a22">
          <path d="M66 184 Q100 191 134 184 L134 196 L66 196Z" fill="#e6a82c" />
          <path d="M70 185 Q100 192 130 185" stroke="#b97b16" strokeWidth={1.6} strokeDasharray="3 3" fill="none" />
          <path d="M113 158 L115.2 162.6 L120.2 163.1 L116.4 166.4 L117.6 171.3 L113 168.7 L108.4 171.3 L109.6 166.4 L105.8 163.1 L110.8 162.6Z" fill="#fff" stroke={OL} strokeWidth={1.6} strokeLinejoin="round" />
          <Gloss x={78} y={158} rx={7} ry={3} />
        </Part>
      )
    case 'yem':
      // quần yếm jean: yếm ngực + dây đeo + nút đồng; thân dưới là quần
      return (
        <g>
          <Part d={TORSO} fill="#4c8fd6" shade={SHADE_BODY} shadeFill="#346fb0">
            <path d="M68 176 Q100 183 132 176" stroke="#2c5f99" strokeWidth={2} fill="none" />
            <path d="M68 179 Q100 186 132 179" stroke="#9cc6ef" strokeWidth={1.4} strokeDasharray="3 2.5" fill="none" />
            <Gloss x={77} y={168} rx={6} ry={2.6} />
          </Part>
          <Part d="M84 150 L116 150 L117 176 Q100 179 83 176Z" fill="#4c8fd6" shade="M108 140 L125 140 L125 185 L108 185Z" shadeFill="#346fb0" sw={3}>
            <path d="M86.5 153 L113.5 153 L114.3 173.5 Q100 176 85.7 173.5Z" fill="none" stroke="#9cc6ef" strokeWidth={1.3} strokeDasharray="3 2.5" />
            <path d="M93 162 H107 V170 Q100 172 93 170Z" fill="#3d7cc0" stroke="#2c5f99" strokeWidth={1.6} />
          </Part>
          <path d="M86 151 L80 140 M114 151 L120 140" stroke={OL} strokeWidth={8.5} strokeLinecap="round" />
          <path d="M86 151 L80 140 M114 151 L120 140" stroke="#4c8fd6" strokeWidth={4.6} strokeLinecap="round" />
          {[86.5, 113.5].map((x) => (
            <g key={x}>
              <circle cx={x} cy={153.5} r={3.6} fill="#f2c14e" stroke={OL} strokeWidth={1.8} />
              <circle cx={x - 1} cy={152.4} r={1} fill="#fff" opacity=".8" />
            </g>
          ))}
        </g>
      )
    case 'aomua':
      // áo mưa vàng: mũ trùm hạ sau gáy, áo dài phủ hông, nẹp bấm, sọc phản quang
      return (
        <g>
          <Part d={TORSO_LONG} fill="#ffd23f" shade={SHADE_BODY} shadeFill="#e0a91c">
            <path d="M100 150 V202" stroke="#c98d14" strokeWidth={2.2} />
            {[176, 186].map((y) => (
              <circle key={y} cx={104.5} cy={y} r={2.2} fill="#fff6d6" stroke={OL} strokeWidth={1.3} />
            ))}
            <rect x={58} y={186} width={84} height={5.5} fill="#cfd6dc" />
            <rect x={58} y={187.4} width={84} height={1.6} fill="#fff" opacity=".85" />
            <Gloss x={74} y={162} rx={8} ry={3} o={0.55} />
          </Part>
          {/* cổ áo đứng hai bên vòng cổ */}
          <path d="M70 140 Q66 150 72 156 L82 150Z M130 140 Q134 150 128 156 L118 150Z" fill="#ffd23f" stroke={OL} strokeWidth={2.6} strokeLinejoin="round" />
        </g>
      )
    case 'aobaba':
      // áo bà ba nâu: cổ tròn, nẹp nút giữa, xẻ tà hai bên, vải lụa bóng nhẹ
      return (
        <Part d={TORSO_LONG} fill="#6b4334" shade={SHADE_BODY} shadeFill="#4e2f24">
          <path d="M66 182 L70 197 M134 182 L130 197" stroke="#3a2118" strokeWidth={2} />
          <path d="M100 150 V200" stroke="#3a2118" strokeWidth={2.4} />
          {[172, 182, 192].map((y) => (
            <circle key={y} cx={100} cy={y} r={2.3} fill="#f4dfb8" stroke="#3a2118" strokeWidth={1} />
          ))}
          <path d="M70 158 Q74 176 72 192" stroke="#a7786a" strokeWidth={3} strokeLinecap="round" opacity=".5" fill="none" />
        </Part>
      )
    case 'aolen':
      // áo len đỏ: dải hoa văn kiểu Bắc Âu, bo gấu dệt sọc dọc
      return (
        <Part d={TORSO} fill="#cc4b3c" shade={SHADE_BODY} shadeFill="#a4352a">
          <rect x={60} y={157} width={80} height={11} fill="#f3e6cf" />
          <path d="M60 162.5 L64 158.5 L68 162.5 L72 158.5 L76 162.5 L80 158.5 L84 162.5 L88 158.5 L92 162.5 L96 158.5 L100 162.5 L104 158.5 L108 162.5 L112 158.5 L116 162.5 L120 158.5 L124 162.5 L128 158.5 L132 162.5 L136 158.5 L140 162.5 M60 166 L64 162 L68 166 L72 162 L76 166 L80 162 L84 166 L88 162 L92 166 L96 162 L100 166 L104 162 L108 166 L112 162 L116 166 L120 162 L124 166 L128 162 L132 166 L136 162 L140 166" stroke="#cc4b3c" strokeWidth={1.6} fill="none" />
          <path d="M60 157 H140 M60 168 H140" stroke="#8f2e24" strokeWidth={1.4} />
          <path d="M64 184 Q100 192 136 184 L136 198 L64 198Z" fill="#b13d30" />
          {Array.from({ length: 19 }, (_, i) => 66 + i * 3.8).map((x) => (
            <path key={x} d={`M${x} ${185 + Math.abs(x - 100) * 0.04} v8`} stroke="#8f2e24" strokeWidth={1.2} />
          ))}
          {[[74, 176], [86, 178], [116, 178], [126, 176], [80, 150], [120, 150]].map(([x, y]) => (
            <path key={x * 1000 + y} d={`M${x - 2} ${y} l2 2 l2 -2`} stroke="#e9796a" strokeWidth={1.3} fill="none" strokeLinecap="round" />
          ))}
          <Gloss x={76} y={174} rx={6} ry={2.4} o={0.3} />
        </Part>
      )
  }
  return null
}

export function BodyFront({ id }: { id?: string }) {
  switch (id) {
    case 'aothun':
      return <Sleeves fill="#f5bf3c" shade="#d99a22" bottom={184} cuff={181} cuffFill="#e6a82c" />
    case 'yem':
      return <Sleeves fill="#4c8fd6" shade="#346fb0" bottom={193} cuff={187} cuffFill="#9cc6ef" />
    case 'aomua':
      return (
        <Sleeves fill="#ffd23f" shade="#e0a91c" bottom={195} cuff={186} cuffFill="#cfd6dc">
          {(x) => <rect x={x - 3} y={187.4} width={21} height={1.6} fill="#fff" opacity=".85" />}
        </Sleeves>
      )
    case 'aobaba':
      return <Sleeves fill="#6b4334" shade="#4e2f24" bottom={195} cuff={190} cuffFill="#5a382b" />
    case 'aolen':
      return (
        <Sleeves fill="#cc4b3c" shade="#a4352a" bottom={195} cuff={188} cuffFill="#b13d30">
          {(x) => (
            <>
              {[x + 2, x + 6, x + 10, x + 14].map((k) => (
                <path key={k} d={`M${k} 189 v6`} stroke="#8f2e24" strokeWidth={1.1} />
              ))}
              <rect x={x - 3} y={176} width={21} height={5} fill="#f3e6cf" />
              <path d={`M${x - 3} 178.5 l3 -2 l3 2 l3 -2 l3 2 l3 -2 l3 2 l3 -2`} stroke="#cc4b3c" strokeWidth={1.2} fill="none" />
            </>
          )}
        </Sleeves>
      )
  }
  return null
}

/* =====================================================================
   ĐỒ CỔ — vẽ đè lên vòng cổ + thẻ tên
   ===================================================================== */

const BAND = 'M70 137 Q100 155 130 137 L130 149 Q100 167 70 149Z'

export function NeckWear({ id }: { id?: string }) {
  switch (id) {
    case 'khanquang':
      // khăn quàng đỏ: vòng khăn, nút thắt giữa, hai đuôi tam giác có nếp gấp
      return (
        <g>
          <Part d={BAND} fill="#e4483a" shade="M112 130 L135 130 L135 170 L112 170Z" shadeFill="#bf3428" sw={3}>
            <path d="M74 143 Q100 158 126 143" stroke="#bf3428" strokeWidth={1.6} fill="none" />
            <Gloss x={82} y={144} rx={5} ry={1.8} r={20} o={0.4} />
          </Part>
          <Part d="M95 158 L82 186 L90 184 L94 190 L101 162Z" fill="#e4483a" shade="M92 150 L105 150 L105 195 L92 195Z" shadeFill="#bf3428" sw={2.8}>
            <path d="M93 168 L88 181" stroke="#bf3428" strokeWidth={1.4} />
          </Part>
          <Part d="M105 158 L118 186 L110 184 L106 190 L99 162Z" fill="#e4483a" shade="M106 150 L125 150 L125 195 L106 195Z" shadeFill="#bf3428" sw={2.8}>
            <path d="M107 168 L112 181" stroke="#9e2a20" strokeWidth={1.4} />
          </Part>
          <Part d="M92 152 Q100 148 108 152 Q111 160 100 164 Q89 160 92 152Z" fill="#d43d30" shade="M101 145 L112 145 L112 166 L101 166Z" shadeFill="#ad3024" sw={2.8}>
            <path d="M95 154 Q100 157 105 154" stroke="#9e2a20" strokeWidth={1.4} fill="none" />
          </Part>
        </g>
      )
    case 'nocovat':
      // nơ cổ đen: hai cánh có nếp gấp, nút giữa
      return (
        <g>
          <Part d="M100 157 C94 150 84 145 80 150 C77 155 77 163 80 168 C84 173 94 166 100 159Z" fill="#35303d" shade="M70 160 L100 160 L100 175 L70 175Z" shadeFill="#25212b" sw={3}>
            <path d="M86 153 Q90 158 86 164" stroke="#57505f" strokeWidth={1.4} fill="none" />
          </Part>
          <Part d="M100 157 C106 150 116 145 120 150 C123 155 123 163 120 168 C116 173 106 166 100 159Z" fill="#35303d" shade="M100 158 L130 158 L130 175 L100 175Z" shadeFill="#25212b" sw={3}>
            <path d="M114 153 Q110 158 114 164" stroke="#57505f" strokeWidth={1.4} fill="none" />
          </Part>
          <rect x={94.5} y={151.5} width={11} height={12} rx={3.5} fill="#4a4452" stroke={OL} strokeWidth={2.6} />
          <path d="M97 154 v7" stroke="#6b6476" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      )
    case 'chuong':
      // chuông đồng: dây ruy băng đỏ + chuông có khe, hòn bi, ánh kim
      return (
        <g>
          <path d="M100 152 V158" stroke={OL} strokeWidth={6} strokeLinecap="round" />
          <path d="M100 152 V158" stroke="#c9352a" strokeWidth={3} strokeLinecap="round" />
          <Part d="M87 177 C87 163 91 156 100 156 C109 156 113 163 113 177 Q100 181 87 177Z" fill="#f2c14e" shade="M104 150 L118 150 L118 185 L104 185Z" shadeFill="#d49a24" sw={2.8}>
            <path d="M88 170 Q100 174 112 170" stroke="#c98a1c" strokeWidth={1.8} fill="none" />
            <Gloss x={93} y={163} rx={2} ry={4.4} r={10} o={0.75} />
          </Part>
          <path d="M85 177.5 Q100 182 115 177.5" stroke={OL} strokeWidth={3.4} strokeLinecap="round" fill="none" />
          <path d="M93 175 H107" stroke={OL} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={100} cy={180.5} r={3} fill="#b07a1e" stroke={OL} strokeWidth={1.8} />
        </g>
      )
    case 'khanran':
      // khăn rằn Nam Bộ: ca rô đen trắng đều ô, thắt nút bên phải, một đuôi khăn rủ xuống vai phải
      return (
        <g>
          <defs>
            <pattern id="khanran-ca" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
              <rect width="7" height="7" fill="#f4efe4" />
              <rect width="3.5" height="3.5" fill="#2b2630" />
              <rect x="3.5" y="3.5" width="3.5" height="3.5" fill="#2b2630" />
              <rect x="3.5" width="3.5" height="3.5" fill="#8d8794" opacity=".35" />
            </pattern>
          </defs>
          <Part d={BAND} fill="url(#khanran-ca)" sw={3}>
            <path d="M112 130 L135 130 L135 170 L112 170Z" fill="#000" opacity=".18" />
          </Part>
          <Part d="M112 152 Q120 150 126 156 L131 182 Q125 184 121 180 L117 184 Q113 172 110 160Z" fill="url(#khanran-ca)" sw={2.8}>
            <path d="M122 150 L136 150 L136 190 L122 190Z" fill="#000" opacity=".2" />
          </Part>
          <path d="M119 183 l-1 4 M123 182 l0 4 M127 183 l1 4 M131 182 l1 4" stroke={OL} strokeWidth={1.4} strokeLinecap="round" />
          <Part d="M104 148 Q113 143 120 149 Q121 158 112 160 Q103 158 104 148Z" fill="url(#khanran-ca)" sw={2.8}>
            <ellipse cx={109} cy={150} rx={4} ry={2} fill="#fff" opacity=".35" />
          </Part>
        </g>
      )
    case 'daychuyen':
      // dây chuyền vàng: chuỗi hạt + mặt đá xanh có ánh
      return (
        <g>
          <path d="M74 146 Q100 178 126 146" stroke={OL} strokeWidth={4.6} fill="none" strokeLinecap="round" />
          <path d="M74 146 Q100 178 126 146" stroke="#f2c14e" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeDasharray="0.1 4.2" />
          <path d="M74 146 Q100 178 126 146" stroke="#e3a82b" strokeWidth={1.4} fill="none" />
          <Part d="M100 163 L109 172 L100 185 L91 172Z" fill="#5cc8f0" shade="M100 160 L112 160 L112 188 L100 188Z" shadeFill="#2f97c4" sw={2.6}>
            <path d="M91 172 H109 M100 163 L96 172 L100 185 M100 163 L104 172" stroke="#a7e6fb" strokeWidth={1.1} fill="none" />
          </Part>
          <path d="M98 165 L95 170" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" opacity=".9" />
          <circle cx={100} cy={162} r={2.4} fill="#f2c14e" stroke={OL} strokeWidth={1.4} />
        </g>
      )
  }
  return null
}

/* =====================================================================
   MẶT
   ===================================================================== */

export function FaceWear({ id }: { id?: string }) {
  switch (id) {
    case 'kinhtron':
      // kính gọng tròn mảnh màu đồng, tròng trong có ánh
      return (
        <g>
          {[82, 118].map((x) => (
            <g key={x}>
              <circle cx={x} cy={100} r={13.5} fill="#d9f1f7" fillOpacity=".22" />
              <path d={`M${x - 8} ${93} A10 10 0 0 1 ${x + 2} ${89}`} stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity=".85" />
              <circle cx={x} cy={100} r={13.5} fill="none" stroke={OL} strokeWidth={4.6} />
              <circle cx={x} cy={100} r={13.5} fill="none" stroke="#c48a3a" strokeWidth={2} />
            </g>
          ))}
          <path d="M95.5 97 Q100 93 104.5 97" stroke={OL} strokeWidth={3.6} fill="none" strokeLinecap="round" />
          <path d="M95.5 97 Q100 93 104.5 97" stroke="#c48a3a" strokeWidth={1.6} fill="none" strokeLinecap="round" />
          <path d="M68.5 97 L54 92 M131.5 97 L146 92" stroke={OL} strokeWidth={3.4} strokeLinecap="round" />
          <path d="M68.5 97 L54 92 M131.5 97 L146 92" stroke="#c48a3a" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      )
    case 'kinhram':
      // kính râm: tròng đen chuyển sắc, gọng dày, hai vệt sáng chéo
      return (
        <g>
          <defs>
            <linearGradient id="kr-lens" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#14111a" />
              <stop offset="1" stopColor="#4a4258" />
            </linearGradient>
          </defs>
          {[
            'M65 91.5 H97 V101 Q97 113.5 81 113.5 Q65 113.5 65 101Z',
            'M103 91.5 H135 V101 Q135 113.5 119 113.5 Q103 113.5 103 101Z',
          ].map((d, i) => (
            <g key={i}>
              <path d={d} fill="url(#kr-lens)" {...S} />
              <path d={`M${i ? 109 : 71} 106 L${i ? 117 : 79} 95`} stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity=".55" />
              <path d={`M${i ? 115 : 77} 107 L${i ? 120 : 82} 100`} stroke="#fff" strokeWidth={1.4} strokeLinecap="round" opacity=".4" />
            </g>
          ))}
          <path d="M63 91.5 H137" stroke={OL} strokeWidth={4.4} strokeLinecap="round" />
          <path d="M97 95 Q100 93 103 95" stroke={OL} strokeWidth={3} fill="none" />
          <path d="M64 93 L53 89 M136 93 L147 89" stroke={OL} strokeWidth={3.4} strokeLinecap="round" />
        </g>
      )
    case 'kinhtim':
      // kính trái tim hồng, tròng trong suốt có ánh
      return (
        <g>
          {[82, 118].map((x) => {
            const d = `M${x} 112 L${x - 13.5} 99 Q${x - 18} 87.5 ${x - 7.5} 86 Q${x - 2} 85.5 ${x} 91 Q${x + 2} 85.5 ${x + 7.5} 86 Q${x + 18} 87.5 ${x + 13.5} 99Z`
            return (
              <g key={x}>
                <path d={d} fill="#ff6f9c" fillOpacity=".78" stroke={OL} strokeWidth={4.2} strokeLinejoin="round" />
                <path d={d} fill="none" stroke="#ff4f86" strokeWidth={1.6} strokeLinejoin="round" />
                <path d={`M${x - 10} 92 Q${x - 9} 89 ${x - 6} 89`} stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity=".9" />
              </g>
            )
          })}
          <path d="M95 94 Q100 91 105 94" stroke={OL} strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M66 95 L54 91 M134 95 L146 91" stroke={OL} strokeWidth={3.2} strokeLinecap="round" />
        </g>
      )
    case 'khautrang':
      // khẩu trang y tế: hai nếp gấp, nẹp mũi, quai móc ra sau
      return (
        <g>
          <path d="M70 113 Q60 110 56 102 M130 113 Q140 110 144 102 M71 131 Q60 128 55 118 M129 131 Q140 128 145 118" stroke="#9fb8c0" strokeWidth={2.2} strokeLinecap="round" fill="none" />
          <Part d="M69 110 Q100 101 131 110 L129 132 Q100 147 71 132Z" fill="#d6eef4" shade="M112 100 L135 100 L135 150 L112 150Z" shadeFill="#b6dbe5" sw={3}>
            <path d="M70 118 Q100 111 130 118 M70 125 Q100 120 130 125" stroke="#94c3d1" strokeWidth={1.8} fill="none" />
            <path d="M90 107 Q100 104 110 107" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" />
            <Gloss x={80} y={114} rx={6} ry={2} r={-8} o={0.6} />
          </Part>
        </g>
      )
    case 'rau':
      // ria mép xoắn hai đầu, bóng sáp
      return (
        <g transform="translate(0 4.5)">
        <Part d="M100 121.5 C95 117 87 117 82 121 C78 124 72 124 70 119 C67 123 70 130 78 130 C86 130 93 126 100 125 C107 126 114 130 122 130 C130 130 133 123 130 119 C128 124 122 124 118 121 C113 117 105 117 100 121.5Z" fill="#3b2a22" shade="M100 125 L135 125 L135 135 L100 135Z" shadeFill="#24180f" sw={2.4}>
          <path d="M84 121.5 Q90 119.5 96 122" stroke="#7a5a48" strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <path d="M104 122 Q110 119.5 116 121.5" stroke="#6a4a3a" strokeWidth={1.4} strokeLinecap="round" fill="none" />
        </Part>
        </g>
      )
  }
  return null
}

/* =====================================================================
   ĐẦU — vẽ trên cùng
   ===================================================================== */

export function HeadWear({ id }: { id?: string }) {
  switch (id) {
    case 'nonla': {
      // nón lá: chóp nhọn, vòng nan, lá xếp lớp, quai lụa hồng vòng xuống cằm
      const CONE = 'M22 84 Q60 62 100 6 Q140 62 178 84 Q100 100 22 84Z'
      return (
        <g>
          <path d="M60 88 C56 110 64 136 88 148 M140 88 C144 110 136 136 112 148" stroke={OL} strokeWidth={4.6} fill="none" strokeLinecap="round" />
          <path d="M60 88 C56 110 64 136 88 148 M140 88 C144 110 136 136 112 148" stroke="#ff9ec0" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <Part d={CONE} fill="#f4e2ad" shade="M100 0 L190 0 L190 100 L100 100 Q118 50 100 0Z" shadeFill="#dcc283">
            {[22, 36, 50, 64].map((k, i) => (
              <path key={k} d={`M${100 - (k / 64) * 66} ${6 + k * 1.05} Q100 ${16 + k * 1.22} ${100 + (k / 64) * 66} ${6 + k * 1.05}`} stroke="#c9a65e" strokeWidth={1.5} fill="none" opacity={0.6 + i * 0.1} />
            ))}
            {[-52, -34, -17, 0, 17, 34, 52].map((dx) => (
              <path key={dx} d={`M100 8 L${100 + dx * 1.25} 94`} stroke="#d8bd7c" strokeWidth={1.1} opacity=".75" />
            ))}
            <path d="M70 32 Q60 52 42 72" stroke="#fffbe8" strokeWidth={5} strokeLinecap="round" opacity=".55" fill="none" />
            <path d="M24 84 Q100 98 176 84" stroke="#c9a65e" strokeWidth={4} fill="none" />
          </Part>
          <circle cx={100} cy={7} r={3.2} fill="#c9a65e" stroke={OL} strokeWidth={2} />
        </g>
      )
    }
    case 'luoitrai':
      // mũ lưỡi trai đỏ đội lệch: múi mũ, nút chóp, lưỡi trai, logo tròn
      return (
        <g>
          <Part d="M118 63 Q146 54 168 62 Q170 70 160 74 Q140 76 124 73Z" fill="#c9352a" shade="M118 68 L172 68 L172 80 L118 80Z" shadeFill="#a32a20" sw={3}>
            <path d="M124 66 Q145 60 164 64" stroke="#e86656" strokeWidth={1.8} fill="none" />
          </Part>
          <Part d="M64 72 Q60 34 100 31 Q138 33 138 70 Q100 62 64 72Z" fill="#e4483a" shade="M112 20 Q140 34 140 80 L150 80 L150 20Z" shadeFill="#c13628" sw={3.2}>
            <path d="M100 32 Q92 48 90 66 M100 32 Q110 48 114 64" stroke="#b02e22" strokeWidth={1.6} fill="none" />
            <path d="M64 70 Q100 60 138 68 L138 72 Q100 64 64 74Z" fill="#b02e22" />
            <Gloss x={78} y={46} rx={8} ry={3.4} r={-40} o={0.45} />
          </Part>
          <circle cx={100} cy={32} r={3.6} fill="#c13628" stroke={OL} strokeWidth={2.2} />
          <circle cx={84} cy={55} r={6.5} fill="#fff6e6" stroke={OL} strokeWidth={2} />
          <path d="M81 55 L84 58 L88 52" stroke="#e4483a" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )
    case 'no':
      // nơ hồng cài gốc tai phải: hai cánh có nếp, nút giữa, hai dải đuôi
      return (
        <g transform="translate(124 56) rotate(20)">
          <path d="M-3 4 L-9 18 L-4 16 L-2 20 L2 6Z M3 4 L10 17 L5 16 L3 20 L-1 6Z" fill="#ff86b6" {...S} strokeWidth={2.4} />
          <Part d="M0 0 C-6 -8 -20 -15 -24 -8 C-27 -2 -27 6 -22 10 C-17 14 -6 6 0 2Z" fill="#ff9ec7" shade="M-30 3 L0 3 L0 16 L-30 16Z" shadeFill="#f077a8" sw={2.8}>
            <path d="M-18 -6 Q-13 0 -18 6" stroke="#f06aa0" strokeWidth={1.5} fill="none" />
          </Part>
          <Part d="M0 0 C6 -8 20 -15 24 -8 C27 -2 27 6 22 10 C17 14 6 6 0 2Z" fill="#ff9ec7" shade="M0 3 L30 3 L30 16 L0 16Z" shadeFill="#f077a8" sw={2.8}>
            <path d="M18 -6 Q13 0 18 6" stroke="#f06aa0" strokeWidth={1.5} fill="none" />
          </Part>
          <ellipse cx={0} cy={1} rx={5.6} ry={6.4} fill="#ff7ab0" stroke={OL} strokeWidth={2.6} />
          <ellipse cx={-1.5} cy={-1.5} rx={1.6} ry={2.2} fill="#fff" opacity=".7" />
        </g>
      )
    case 'mulen':
      // mũ len xanh: thân mũ dệt sọc, bo vành gập, quả bông trên chóp; tai thò qua lỗ
      return (
        <g>
          <Part d="M56 82 Q52 28 100 25 Q148 28 144 82 Q100 72 56 82Z" fill="#3f86d4" shade="M116 15 Q150 34 146 90 L160 90 L160 15Z" shadeFill="#2c69ae">
            {[66, 76, 86, 96, 106, 116, 126, 136].map((x) => (
              <path key={x} d={`M${x} ${x < 100 ? 74 - (x - 56) * 0.15 : 72 + (x - 100) * 0.1} Q${x + (x - 100) * 0.08} 50 ${100 + (x - 100) * 0.4} 30`} stroke="#2c69ae" strokeWidth={1.4} fill="none" opacity=".75" />
            ))}
            <Gloss x={74} y={46} rx={9} ry={3.6} r={-45} o={0.4} />
          </Part>
          <Part d="M53 70 Q100 56 147 70 L148 86 Q100 74 52 86Z" fill="#f4efe4" shade="M118 60 L152 60 L152 90 L118 90Z" shadeFill="#d9d2c3" sw={3}>
            {Array.from({ length: 16 }, (_, i) => 56 + i * 6).map((x) => (
              <path key={x} d={`M${x} ${66 + Math.abs(x - 100) * 0.09} v14`} stroke="#d9d2c3" strokeWidth={1.4} />
            ))}
          </Part>
          <circle cx={100} cy={22} r={11} fill="#f4efe4" stroke={OL} strokeWidth={SW} />
          <path d="M94 16 Q97 13 101 14" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" fill="none" />
          <path d="M104 28 Q108 25 109 20" stroke="#d9d2c3" strokeWidth={2} strokeLinecap="round" fill="none" />
        </g>
      )
    case 'baohiem':
      // nón bảo hiểm nửa đầu: vỏ vàng bóng, viền đen, lưỡi ngắn, quai dọc má khoá dưới cằm
      return (
        <g>
          <path d="M57 88 C55 112 68 136 95 146 M143 88 C145 112 132 136 105 146" stroke={OL} strokeWidth={3.8} fill="none" strokeLinecap="round" />
          <path d="M57 88 C55 112 68 136 95 146 M143 88 C145 112 132 136 105 146" stroke="#4a4452" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <rect x={94} y={143} width={12} height={7} rx={2.5} fill="#2f2a33" stroke={OL} strokeWidth={1.8} />
          <rect x={97} y={145} width={6} height={3} rx={1} fill="#8d879a" />
          <Part d="M48 88 Q44 22 100 20 Q156 22 152 88 Q100 76 48 88Z" fill="#f5c63f" shade="M118 10 Q160 30 154 96 L170 96 L170 10Z" shadeFill="#d9a320">
            <path d="M100 21 V78" stroke="#d9a320" strokeWidth={5} />
            <path d="M100 21 V78" stroke="#ffe08a" strokeWidth={1.6} />
            <path d="M62 54 Q74 32 96 27" stroke="#fff8dc" strokeWidth={6} strokeLinecap="round" opacity=".6" fill="none" />
            <circle cx={128} cy={58} r={6} fill="#e4483a" stroke={OL} strokeWidth={1.6} />
          </Part>
          <path d="M46 88 Q100 75 154 88" stroke={OL} strokeWidth={8.5} fill="none" strokeLinecap="round" />
          <path d="M46 88 Q100 75 154 88" stroke="#3a3440" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M74 80 Q100 70 126 80 Q122 90 100 88 Q78 90 74 80Z" fill="#2f2a33" stroke={OL} strokeWidth={2.4} />
        </g>
      )
    case 'phot': {
      // mũ phớt nâu: vành rộng cong, chóp lõm giữa, dải ruy băng đen có lông chim
      const BRIM = 'M34 72 Q32 60 54 60 Q100 54 146 60 Q168 60 166 72 Q140 84 100 84 Q60 84 34 72Z'
      return (
        <g>
          <Part d={BRIM} fill="#7d5636" shade="M100 50 L175 50 L175 90 L100 90Z" shadeFill="#5f3f26" sw={3.2}>
            <path d="M42 70 Q100 80 158 70" stroke="#5f3f26" strokeWidth={1.6} fill="none" />
          </Part>
          <Part d="M66 66 Q63 34 78 26 Q90 22 100 30 Q110 22 122 26 Q137 34 134 66 Q100 74 66 66Z" fill="#8a6140" shade="M110 18 Q140 28 136 70 L150 70 L150 18Z" shadeFill="#6b4a2e" sw={3.2}>
            <path d="M88 30 Q100 42 112 30" stroke="#5f3f26" strokeWidth={2.2} fill="none" />
            <path d="M66 56 Q100 64 134 56 L134 66 Q100 74 66 66Z" fill="#2b2630" />
            <path d="M66 58 Q100 66 134 58" stroke="#4a4452" strokeWidth={1.2} fill="none" />
            <Gloss x={78} y={40} rx={7} ry={3} r={-60} o={0.35} />
          </Part>
          {/* lông chim cài ruy băng */}
          <Part d="M121 62 C116 50 120 34 134 26 C140 38 134 54 121 62Z" fill="#3fb5a3" shade="M128 20 L145 20 L145 62 L128 62Z" shadeFill="#2b8f81" sw={2.6}>
            <path d="M121 62 Q127 44 134 27" stroke="#1f6b61" strokeWidth={1.6} fill="none" />
            <path d="M124 52 l-4 -2 M126 45 l-4 -2 M129 38 l-4 -2 M126 50 l4 -3 M128 43 l4 -3" stroke="#a8e3da" strokeWidth={1.1} strokeLinecap="round" />
          </Part>
          <path d="M121 62 L119 67" stroke={OL} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      )
    }
    case 'tainghe':
      // tai nghe chụp: vòm kim loại có đệm, hai chụp tai hồng
      return (
        <g>
          <path d="M53 100 Q46 30 100 26 Q154 30 147 100" stroke={OL} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M53 100 Q46 30 100 26 Q154 30 147 100" stroke="#5d5866" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M60 60 Q70 36 96 30" stroke="#8d879a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <path d="M80 31 Q100 27 120 31" stroke={OL} strokeWidth={10} strokeLinecap="round" fill="none" />
          <path d="M80 31 Q100 27 120 31" stroke="#ff7aa8" strokeWidth={5.5} strokeLinecap="round" fill="none" />
          {[0, 1].map((r) => {
            const x = r ? 141 : 39
            return (
              <g key={r}>
                <rect x={x} y={86} width={20} height={36} rx={9} fill="#ff6f9c" stroke={OL} strokeWidth={SW} />
                <rect x={r ? x - 4 : x + 15} y={92} width={9} height={24} rx={4} fill="#3a3440" stroke={OL} strokeWidth={2.2} />
                <path d={`M${x + 5} 94 v12`} stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity=".6" />
                <circle cx={x + 10} cy={113} r={2.4} fill="#c94f7c" />
              </g>
            )
          })}
        </g>
      )
    case 'vonghoa':
      // vòng hoa đội đầu: cành lá xanh, hoa năm cánh xen nụ, nhuỵ vàng
      return (
        <g>
          <path d="M56 74 Q100 46 144 74" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M56 74 Q100 46 144 74" stroke="#5aa83a" strokeWidth={4.4} fill="none" strokeLinecap="round" />
          {[[66, 64, -30], [86, 55, -60], [114, 55, 60], [134, 64, 30], [100, 52, 0]].map(([x, y, a]) => (
            <path key={x} d="M0 0 Q6 -5 12 0 Q6 5 0 0Z" fill="#6cc04a" stroke={OL} strokeWidth={1.6} transform={`translate(${x} ${y}) rotate(${a})`} />
          ))}
          {([
            [58, 72, '#ff9ec7', 6.4],
            [74, 60, '#fff4d6', 5.6],
            [92, 54, '#ffb347', 6],
            [108, 54, '#ff9ec7', 6],
            [126, 60, '#fff4d6', 5.6],
            [142, 72, '#ffb347', 6.4],
          ] as [number, number, string, number][]).map(([x, y, c, r]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              {[0, 1, 2, 3, 4].map((k) => {
                const a = (k / 5) * Math.PI * 2 - Math.PI / 2
                const px = Math.cos(a) * r * 0.72
                const py = Math.sin(a) * r * 0.72
                return <ellipse key={k} cx={px} cy={py} rx={r * 0.62} ry={r * 0.5} transform={`rotate(${(a * 180) / Math.PI} ${px} ${py})`} fill={c} stroke={OL} strokeWidth={1.5} />
              })}
              <circle r={r * 0.42} fill="#f2b632" stroke={OL} strokeWidth={1.3} />
              <circle cx={-r * 0.15} cy={-r * 0.15} r={r * 0.14} fill="#fff" opacity=".8" />
            </g>
          ))}
          {[[66, 66], [100, 51], [118, 58]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={2.6} fill="#ff6f9c" stroke={OL} strokeWidth={1.2} />
          ))}
        </g>
      )
    case 'vuongmien':
      // vương miện giấy: giấy vàng gấp nếp, răng cưa, đá dán ba màu, lấp lánh
      return (
        <g>
          <Part d="M70 64 L68 32 L82 44 L90 22 L100 40 L110 22 L118 44 L132 32 L130 64 Q100 58 70 64Z" fill="#ffd25e" shade="M106 16 L140 16 L140 70 L106 70Z" shadeFill="#e9ad2e" sw={3}>
            <path d="M82 44 L84 61 M100 40 V58 M118 44 L116 61" stroke="#e0a028" strokeWidth={1.4} />
            <path d="M70 55 Q100 49 130 55" stroke="#e0a028" strokeWidth={1.6} fill="none" />
            <Gloss x={78} y={46} rx={2} ry={7} r={-5} o={0.6} />
          </Part>
          <circle cx={100} cy={52} r={4.2} fill="#e4483a" stroke={OL} strokeWidth={2} />
          <circle cx={84} cy={55} r={3.2} fill="#3d8bd9" stroke={OL} strokeWidth={1.8} />
          <circle cx={116} cy={55} r={3.2} fill="#5fbf6a" stroke={OL} strokeWidth={1.8} />
          {[[90, 22], [110, 22], [68, 32], [132, 32]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={2.4} fill="#fff6c9" stroke={OL} strokeWidth={1.4} />
          ))}
          <path d="M140 30 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2Z" fill="#fff" opacity=".9" />
        </g>
      )
  }
  return null
}
