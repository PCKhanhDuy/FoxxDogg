/* Mọi thứ dính tới máy người chơi: cài như app, xoay ngang, toàn màn hình, độ nét, rung. */

export type Quality = 'auto' | 'high' | 'saver'
export type Orient = 'land' | 'free'

export interface DevicePrefs {
  /** độ nét khi vẽ: tự động hạ khi máy giật, đẹp nhất, hoặc tiết kiệm pin (30 khung/giây) */
  quality: Quality
  /** điện thoại: xoay ngang khi vào ván hay để tự do */
  orient: Orient
  vibrate: boolean
  fps: boolean
}

const KEY = 'xcc.device'
const DEFAULT: DevicePrefs = { quality: 'auto', orient: 'land', vibrate: true, fps: false }

export function loadDevice(): DevicePrefs {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...DEFAULT, ...JSON.parse(raw) } : { ...DEFAULT }
  } catch {
    return { ...DEFAULT }
  }
}
export function saveDevice(p: DevicePrefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* hết chỗ lưu thì thôi */
  }
  for (const f of listeners) f(p)
}
const listeners = new Set<(p: DevicePrefs) => void>()
export function onDevice(f: (p: DevicePrefs) => void) {
  listeners.add(f)
  return () => {
    listeners.delete(f)
  }
}

/* ---------- nhận biết máy ---------- */

const mm = (q: string) => typeof window !== 'undefined' && window.matchMedia(q).matches
export const isTouch = mm('(pointer: coarse)')
/** điện thoại / máy tính bảng: màn cảm ứng và cạnh ngắn dưới 820px */
export const isPhone = isTouch && typeof screen !== 'undefined' && Math.min(screen.width, screen.height) < 820
export const isIOS =
  typeof navigator !== 'undefined' &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
export const isStandalone = () => mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || (navigator as { standalone?: boolean }).standalone === true
export const isPortrait = () => window.innerHeight > window.innerWidth

/* ---------- rung ---------- */

export function buzz(ms: number | number[]) {
  if (!loadDevice().vibrate) return
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* máy không rung được thì thôi */
  }
}

/* ---------- toàn màn hình + khoá xoay ngang ---------- */

type OrientationLock = { lock?: (o: string) => Promise<void>; unlock?: () => void }

/** gọi ngay trong lúc bấm nút (trình duyệt chỉ cho toàn màn hình khi người chơi vừa chạm) */
export function enterPlayMode() {
  const prefs = loadDevice()
  if (!isPhone || prefs.orient !== 'land') return
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void }
  const lock = () => {
    const o = screen.orientation as unknown as OrientationLock | undefined
    o?.lock?.('landscape').catch(() => {
      /* iPhone không cho khoá: game tự hiện lời nhắc xoay máy */
    })
  }
  try {
    if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(lock, lock)
    else lock()
  } catch {
    lock()
  }
}

export function exitPlayMode() {
  try {
    const o = screen.orientation as unknown as OrientationLock | undefined
    o?.unlock?.()
  } catch {
    /* không khoá thì thôi */
  }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
}

export function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  else document.documentElement.requestFullscreen?.().catch(() => {})
}
export const canFullscreen = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen

/* ---------- cài ra màn hình chính ---------- */

interface InstallEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
let deferred: InstallEvent | null = null
const installSubs = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallEvent
    installSubs.forEach((f) => f())
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    installSubs.forEach((f) => f())
  })
}
export function onInstallChange(f: () => void) {
  installSubs.add(f)
  return () => {
    installSubs.delete(f)
  }
}
/** 'prompt': Chrome/Android có nút cài; 'ios': phải cài tay qua nút Chia sẻ; null: đã cài hoặc máy không hỗ trợ */
export function installMode(): 'prompt' | 'ios' | null {
  if (isStandalone()) return null
  if (deferred) return 'prompt'
  if (isIOS) return 'ios'
  return null
}
export async function promptInstall() {
  if (!deferred) return false
  await deferred.prompt()
  const r = await deferred.userChoice
  deferred = null
  installSubs.forEach((f) => f())
  return r.outcome === 'accepted'
}

/* ---------- bản mới ---------- */

let waiting: ServiceWorker | null = null
const updateSubs = new Set<() => void>()
export const hasUpdate = () => !!waiting
export function onUpdate(f: () => void) {
  updateSubs.add(f)
  return () => {
    updateSubs.delete(f)
  }
}
let wantReload = false
export function applyUpdate() {
  if (!waiting) return location.reload()
  wantReload = true
  waiting.postMessage('skip-waiting')
}

/** đăng ký service worker: lần đầu tải xong là lần sau mở không cần mạng vẫn chơi với máy được */
export function registerSW() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  let reloading = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // lần đầu cài thì không tải lại (tránh cắt ngang ván vừa vào); chỉ tải lại khi người chơi bấm "Có bản mới"
    if (reloading || !wantReload) return
    reloading = true
    location.reload()
  })
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        const found = (w: ServiceWorker | null) => {
          if (!w) return
          const check = () => {
            // có bản cũ đang chạy thì mới báo "có bản mới", lần đầu cài thì im lặng
            if (w.state === 'installed' && navigator.serviceWorker.controller) {
              waiting = w
              updateSubs.forEach((f) => f())
            }
          }
          check()
          w.addEventListener('statechange', check)
        }
        found(reg.waiting)
        reg.addEventListener('updatefound', () => found(reg.installing))
        // mở app lâu thì cứ mỗi giờ hỏi xem có bản mới không
        setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000)
      })
      .catch(() => {})
  })
}
