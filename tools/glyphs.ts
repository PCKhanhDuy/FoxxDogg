/* Đổi chữ của logo thành nét vẽ (path), để logo không phụ thuộc phông chữ trên máy.
   Chạy: npx tsx --tsconfig tools/tsconfig.json tools/glyphs.ts  → src/art/logoGlyphs.ts */
import { readFileSync, writeFileSync } from 'node:fs'
import opentype from 'opentype.js'

function load(file: string) {
  const b = readFileSync(file)
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
}

interface G {
  ch: string
  d: string
  x: number
  /** khung bao chữ */
  x1: number
  y1: number
  x2: number
  y2: number
}

function glyphs(font: opentype.Font, text: string, size: number, tracking = 0) {
  const out: G[] = []
  let shift = 0
  font.forEachGlyph(text, 0, 0, size, { kerning: true }, (glyph, gx, gy) => {
    const ch = text[out.length]
    const p = glyph.getPath(gx + shift, gy, size)
    const bb = p.getBoundingBox()
    out.push({
      ch,
      d: p.toPathData(1),
      x: Math.round((gx + shift) * 10) / 10,
      x1: bb.x1,
      y1: bb.y1,
      x2: bb.x2,
      y2: bb.y2,
    })
    shift += tracking
  })
  const r = (n: number) => Math.round(n * 10) / 10
  return out.map((g) => ({
    ...g,
    x1: r(g.x1),
    y1: r(g.y1),
    x2: r(g.x2),
    y2: r(g.y2),
  }))
}

const lilita = load('node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff')
const viet = load('node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff')

const word = glyphs(lilita, 'FoxxDogg', 200, 4)
const tag = glyphs(viet, 'AI LÀ CÁO?', 40, 3)

writeFileSync(
  'src/art/logoGlyphs.ts',
  `/* Tự sinh bởi tools/glyphs.ts — đừng sửa tay. Chữ "FoxxDogg" (Lilita One) và "AI LÀ CÁO?" (Be Vietnam Pro 800), gốc toạ độ ở đường chân chữ. */
export interface Glyph { ch: string; d: string; x: number; x1: number; y1: number; x2: number; y2: number }
export const WORD: Glyph[] = ${JSON.stringify(word)}
export const TAG: Glyph[] = ${JSON.stringify(tag)}
`,
)
console.log('FoxxDogg', word.map((g) => `${g.ch}:${g.x1}..${g.x2} y${g.y1}..${g.y2}`).join(' '))
console.log('tag', tag.at(-1)!.x2)
