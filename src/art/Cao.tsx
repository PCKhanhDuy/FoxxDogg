import { OL, Part, Shadow, line } from './parts'

/* Cáo — tai cao chóp đen, má xù nhọn, mõm dài hơn, mắt hổ phách kẻ viền,
   vớ đen, đuôi bông to chóp trắng. Khung 200×220, mặt đất y≈206. */

const FUR = '#ea6a2c'
const SHADE = '#c24e1c'
const CREAM = '#fff4e6'
const DARK = '#2e1d1d'
const INNER = '#ffd2bd'

const HEAD =
  'M50 102 C50 72 72 55 100 55 C128 55 150 72 150 102 L167 117 L149 120 L153 129 L133 131 C125 141 112 147 100 147 C88 147 75 141 67 131 L47 129 L51 120 L33 117Z'
const EAR_L = 'M60 88 L50 20 L92 62Z'
const EAR_R = 'M140 88 L150 20 L108 62Z'
const BODY = 'M78 198 C72 170 82 147 100 147 C118 147 128 170 122 198Z'
const TAIL = 'M124 190 C172 198 196 150 180 110 C175 98 162 97 160 108 C169 140 154 168 122 170Z'

function Leg({ x }: { x: number }) {
  return (
    <Part d={`M${x} 180 C${x} 171 ${x + 14} 171 ${x + 14} 180 V198 a7 7 0 0 1 -14 0Z`} fill={FUR} sw={3.2}>
      <path d={`M${x - 2} 188 Q${x + 7} 184 ${x + 16} 188 V214 H${x - 2}Z`} fill={DARK} />
    </Part>
  )
}

export function Cao({ shadow = true }: { shadow?: boolean }) {
  return (
    <>
      {shadow && <Shadow />}
      <g className="mv">
        {/* đuôi bông */}
        <g className="wag wag--slow">
          <Part d={TAIL} fill={FUR} shade="M120 186 C160 190 186 160 184 120 L200 120 L200 210 L120 210Z" shadeFill={SHADE}>
            <path d="M150 96 C166 92 186 100 190 120 C184 126 176 128 168 124 C166 114 160 106 150 96Z" fill={CREAM} />
          </Part>
          <path d="M167 125 l4 -4 l2 5 l4 -4 l2 5" {...line} strokeWidth={2.2} />
        </g>
        {/* chân sau */}
        <ellipse cx="80" cy="199" rx="11" ry="6.5" fill={DARK} stroke={OL} strokeWidth="3" />
        <ellipse cx="120" cy="199" rx="11" ry="6.5" fill={DARK} stroke={OL} strokeWidth="3" />
        {/* thân + yếm lông xù */}
        <Part d={BODY} fill={FUR} shade="M112 140 C128 152 134 180 128 206 L150 206 L150 140Z" shadeFill={SHADE}>
          <path d="M84 148 L90 157 L94 150 L100 161 L106 150 L110 157 L116 148 Q121 177 100 193 Q79 177 84 148Z" fill={CREAM} />
        </Part>
        <Leg x={84} />
        <Leg x={102} />
        {/* tai */}
        <g className="ear-l">
          <Part d={EAR_L} fill={FUR} shade="M40 10 L62 10 L56 48 L40 48Z" shadeFill={DARK}>
            <path d="M62 78 L56 38 L82 63Z" fill={INNER} />
          </Part>
        </g>
        <g className="ear-r">
          <Part d={EAR_R} fill={FUR} shade="M160 10 L138 10 L144 48 L160 48Z" shadeFill={DARK}>
            <path d="M138 78 L144 38 L118 63Z" fill={INNER} />
          </Part>
        </g>
        {/* chỏm lông */}
        <path d="M90 60 L94 46 L99 57 L104 43 L109 59" fill={FUR} stroke={OL} strokeWidth="3" strokeLinejoin="round" />
        {/* đầu */}
        <Part d={HEAD} fill={FUR}>
          <path d="M20 117 C42 107 68 107 84 116 C92 112 98 116 100 123 C102 116 108 112 116 116 C132 107 158 107 180 117 L180 170 L20 170Z" fill={CREAM} />
          <path d="M20 132 C60 150 140 150 180 132 L180 170 L20 170Z" fill="#000" opacity=".07" />
          <ellipse cx="74" cy="70" rx="16" ry="7" fill="#fff" opacity=".2" transform="rotate(-20 74 70)" />
        </Part>
        {/* mắt hổ phách kẻ viền */}
        <g className="blink">
          <path d="M69 99 Q82 87 95 100 Q82 105 69 99Z" fill="#ffc93c" stroke={OL} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M131 99 Q118 87 105 100 Q118 105 131 99Z" fill="#ffc93c" stroke={OL} strokeWidth="2.4" strokeLinejoin="round" />
          <ellipse cx="83" cy="97.5" rx="2.3" ry="5.2" fill="#1e120c" />
          <ellipse cx="117" cy="97.5" rx="2.3" ry="5.2" fill="#1e120c" />
          <circle cx="86" cy="94" r="1.7" fill="#fff" />
          <circle cx="120" cy="94" r="1.7" fill="#fff" />
          <path d="M95 100 Q82 86 69 98 L61 93" {...line} strokeWidth={3.4} />
          <path d="M105 100 Q118 86 131 98 L139 93" {...line} strokeWidth={3.4} />
        </g>
        <path d="M70 84 L90 90 M130 84 L110 90" {...line} strokeWidth={3.6} />
        {/* mũi + nhếch mép */}
        <path d="M93.5 121 Q100 117.5 106.5 121 Q105.5 127.5 100 129 Q94.5 127.5 93.5 121Z" fill={OL} />
        <ellipse cx="98" cy="120.5" rx="2.4" ry="1.3" fill="#fff" opacity=".6" />
        <path d="M100 129 V132 M100 132 Q93 137 87 132 M100 132 Q111 140 119 128" {...line} strokeWidth={2.6} />
        <path d="M107.5 135.5 l1.5 4.5 l2.6 -5.2" fill="#fff" stroke={OL} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M54 112 l6 2 M146 112 l-6 2" {...line} strokeWidth={2} />
      </g>
    </>
  )
}
