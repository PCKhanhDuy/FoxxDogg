import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

/** các file trong public/ cũng cần cất sẵn để chơi khi mất mạng */
function publicFiles(dir: string, root = dir): string[] {
  const out: string[] = []
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    // brand/: logo + ảnh chia sẻ để dùng bên ngoài, không cần cất sẵn trong máy
    if (statSync(p).isDirectory()) {
      if (f !== 'brand') out.push(...publicFiles(p, root))
    } else if (!/^(_headers|_redirects|sw\.js)$/.test(f)) out.push('/' + relative(root, p).replace(/\\/g, '/'))
  }
  return out
}

/**
 * Sinh sw.js lúc build: danh sách mọi file của bản này + mã phiên bản.
 * - index.html: hỏi mạng trước (để thấy bản mới), mất mạng thì lấy bản cất sẵn.
 * - file có mã băm trong tên (assets/*): lấy bản cất sẵn, không cần hỏi lại.
 * - Bản mới cài xong thì chờ, game hiện nút "Tải lại" rồi mới đổi, không tự giật trang giữa ván.
 */
function serviceWorker(): Plugin {
  return {
    name: 'foxxdogg-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle)
        .filter((f) => !f.endsWith('.map') && !f.endsWith('.woff'))
        .map((f) => '/' + f)
      const all = ['/', ...files.filter((f) => f !== '/index.html'), ...publicFiles('public')]
      const version = createHash('sha1').update(all.join('|')).digest('hex').slice(0, 10)
      const code = `/* FoxxDogg service worker · bản ${version} (tự sinh lúc build, đừng sửa tay) */
const CACHE = 'foxxdogg-${version}'
const FILES = ${JSON.stringify(all)}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('foxxdogg-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (e) => {
  if (e.data === 'skip-waiting') self.skipWaiting()
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (req.mode === 'navigate') {
    // trang chính: có mạng thì lấy mới (chờ tối đa 4 giây), không thì bản đã cất
    e.respondWith(
      (async () => {
        const cache = await caches.open(CACHE)
        try {
          const net = await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(rej, 4000))])
          if (net.ok) return net
          throw new Error('bad')
        } catch {
          return (await cache.match('/')) || Response.error()
        }
      })(),
    )
    return
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: url.pathname.startsWith('/assets/') }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && url.pathname.startsWith('/assets/')) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        }),
    ),
  )
})
`
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: code })
    },
  }
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  server: { port: 5180 },
})
