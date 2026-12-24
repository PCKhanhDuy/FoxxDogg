/* Xuất PNG, favicon.ico và ảnh chia sẻ từ các SVG mà tools/icons.tsx đã vẽ, bằng Chrome có sẵn trên máy.
   Chạy: node tools/icons-png.mjs <thư mục game>   (cần gói playwright-core) */
import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync } from 'node:fs'
const root = process.argv[2] || '.'
const exe = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const b = await chromium.launch({ executablePath: exe })
const page = await b.newPage()
const read = (f) => readFileSync(`${root}/public/${f}`, 'utf8')

async function shot(svgFile, out, w, h = w, clear = true) {
  const s = read(svgFile).replace('<svg ', `<svg width="${w}" height="${h}" `)
  await page.setViewportSize({ width: w, height: h })
  await page.setContent(`<html><body style="margin:0;background:transparent;line-height:0">${s}</body></html>`)
  const buf = await page.screenshot({ path: out ? `${root}/public/${out}` : undefined, omitBackground: clear })
  if (out) console.log(out)
  return buf
}

await shot('icons/icon.svg', 'icons/icon-192.png', 192)
await shot('icons/icon.svg', 'icons/icon-512.png', 512)
await shot('icons/icon-maskable.svg', 'icons/icon-maskable-512.png', 512, 512, false)
await shot('icons/icon-square.svg', 'icons/apple-touch-icon.png', 180, 180, false)
for (const s of [16, 32, 48]) await shot('icons/favicon.svg', `icons/favicon-${s}.png`, s)
await shot('brand/logo.svg', 'brand/logo.png', 1200, Math.round((1200 * 360) / 932))

// favicon.ico: gói 3 ảnh PNG 16/32/48 vào một file
const pngs = []
for (const s of [16, 32, 48]) pngs.push([s, await shot('icons/favicon.svg', null, s)])
const head = Buffer.alloc(6 + 16 * pngs.length)
head.writeUInt16LE(0, 0)
head.writeUInt16LE(1, 2)
head.writeUInt16LE(pngs.length, 4)
let off = head.length
pngs.forEach(([s, buf], i) => {
  const e = 6 + i * 16
  head.writeUInt8(s, e)
  head.writeUInt8(s, e + 1)
  head.writeUInt8(0, e + 2)
  head.writeUInt8(0, e + 3)
  head.writeUInt16LE(1, e + 4)
  head.writeUInt16LE(32, e + 6)
  head.writeUInt32LE(buf.length, e + 8)
  head.writeUInt32LE(off, e + 12)
  off += buf.length
})
writeFileSync(`${root}/public/favicon.ico`, Buffer.concat([head, ...pngs.map((p) => p[1])]))
console.log('favicon.ico')

// ảnh chia sẻ link 1200×630 (Facebook, Zalo, Messenger)
const font = readFileSync(`${root}/node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-700-normal.woff2`).toString('base64')
const fontL = readFileSync(`${root}/node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-700-normal.woff2`).toString('base64')
const stars = [[90, 80, 5], [520, 60, 4], [1120, 90, 5], [1060, 40, 3], [610, 520, 3], [40, 300, 3]]
  .map(([x, y, r]) => `<span style="position:absolute;left:${x}px;top:${y}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:#fff1c9;box-shadow:0 0 8px #fff1c9"></span>`)
  .join('')
await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(`<html><head><style>
@font-face{font-family:B;font-weight:700;src:url(data:font/woff2;base64,${fontL}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F}
@font-face{font-family:B;font-weight:700;src:url(data:font/woff2;base64,${font}) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+1EA0-1EF9,U+20AB}
svg{display:block;width:100%;height:auto}</style></head>
<body style="margin:0"><div style="width:1200px;height:630px;position:relative;overflow:hidden;background:linear-gradient(180deg,#2c1d48 0%,#5c2a4a 58%,#e86f36 100%);font-family:B">
${stars}<div style="position:absolute;left:-60px;right:-60px;bottom:-250px;height:380px;border-radius:50%;background:#24172e"></div>
<div style="position:absolute;left:50px;top:70px;width:470px">${read('brand/logo-trang.svg')}</div>
<div style="position:absolute;left:545px;top:120px;width:610px">${read('brand/logo.svg')}
<p style="margin:22px 0 0;text-align:center;color:#ffe2c2;font-size:26px;font-weight:700;white-space:nowrap">Suy luận xã hội · 6–12 người · chơi trên web</p></div>
</div></body></html>`)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: `${root}/public/brand/og-image.png` })
console.log('brand/og-image.png')
await b.close()
