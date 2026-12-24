import { DEFAULT_SETTINGS, clampSettings } from '../game/roles'
import type { Outfit, Settings } from '../game/types'
import { EMPTY_STATS, type Stats } from '../game/outfits'

/* Lưu hồ sơ người chơi + cài đặt phòng trên máy. */

export interface Profile {
  name: string
  coatIdx: number
  outfit: Outfit
  stats: Stats
}

const KEY_PROFILE = 'xcc.profile'
const KEY_SETTINGS = 'xcc.settings'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

export function loadProfile(): Profile {
  // lần đầu vào game: mặc sẵn chiếc khăn quàng đỏ trong tủ đồ ban đầu
  const p = read<Profile>(KEY_PROFILE, { name: '', coatIdx: 0, outfit: { neck: 'khanquang' }, stats: EMPTY_STATS })
  return { ...p, stats: { ...EMPTY_STATS, ...p.stats } }
}
export function saveProfile(p: Profile) {
  localStorage.setItem(KEY_PROFILE, JSON.stringify(p))
}
export function loadSettings(): Settings {
  return clampSettings(read<Settings>(KEY_SETTINGS, DEFAULT_SETTINGS))
}
export function saveSettings(s: Settings) {
  localStorage.setItem(KEY_SETTINGS, JSON.stringify(s))
}
