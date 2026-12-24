/* Phông Be Vietnam Pro nằm sẵn trong game (không tải từ Google) để chơi được khi mất mạng.
   Chỉ lấy hai bộ chữ Latin + tiếng Việt, mỗi bộ 4 độ đậm. */
import l400 from '@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-400-normal.woff2'
import l600 from '@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-600-normal.woff2'
import l700 from '@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-700-normal.woff2'
import l800 from '@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff2'
import v400 from '@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-400-normal.woff2'
import v600 from '@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-600-normal.woff2'
import v700 from '@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-700-normal.woff2'
import v800 from '@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff2'

const LATIN =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
const VIET = 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB'

const FILES: [string, string, string][] = [
  [l400, '400', LATIN],
  [l600, '600', LATIN],
  [l700, '700', LATIN],
  [l800, '800', LATIN],
  [v400, '400', VIET],
  [v600, '600', VIET],
  [v700, '700', VIET],
  [v800, '800', VIET],
]

let ready: Promise<unknown> | null = null

/** nạp phông một lần; vẽ bản đồ (canvas) phải chờ xong mới đúng chữ */
export function loadFonts() {
  if (ready) return ready
  if (typeof FontFace === 'undefined') return (ready = Promise.resolve())
  const faces = FILES.map(([url, weight, range]) => {
    const f = new FontFace('Be Vietnam Pro', `url(${url}) format('woff2')`, { weight, unicodeRange: range, display: 'swap' })
    document.fonts.add(f)
    return f.load().catch(() => null)
  })
  ready = Promise.all(faces)
  return ready
}
