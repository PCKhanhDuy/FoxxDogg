/* Xuất bộ nhận diện FoxxDogg ra file SVG (vẽ trong src/art/Logo.tsx).
   Chạy: npx tsx --tsconfig tools/tsconfig.json tools/icons.tsx
   rồi:  node tools/icons-png.mjs .   → PNG, favicon.ico, ảnh chia sẻ */
import { renderToStaticMarkup } from 'react-dom/server'
import { mkdirSync, writeFileSync } from 'node:fs'
import type { ReactElement } from 'react'
import { Emblem, MoonHead, Wordmark } from '../src/art/Logo'

const svg = (el: ReactElement) => renderToStaticMarkup(el)
mkdirSync('public/icons', { recursive: true })
mkdirSync('public/brand', { recursive: true })

const out: [string, ReactElement][] = [
  ['public/icons/icon.svg', <Emblem />],
  ['public/icons/icon-square.svg', <Emblem variant="square" />],
  ['public/icons/icon-maskable.svg', <Emblem variant="maskable" />],
  ['public/icons/favicon.svg', <Emblem variant="bare" />],
  ['public/brand/logo.svg', <Wordmark />],
  ['public/brand/logo-chu.svg', <Wordmark tagline={false} />],
  ['public/brand/logo-trang.svg', <MoonHead />],
]
for (const [f, el] of out) {
  writeFileSync(f, svg(el))
  console.log(f)
}
