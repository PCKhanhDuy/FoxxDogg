import { useEffect, useState } from 'react'
import { BookOpen, Bot, Check, Globe, GraduationCap, Minus, Plus, ArrowLeft, Play, Shirt, Shuffle, Download, Settings as Gear, RefreshCw, WifiOff } from 'lucide-react'
import { ChoCo, COATS } from '../art/ChoCo'
import { Cao } from '../art/Cao'
import { Wordmark } from '../art/Logo'
import { ROLES, ROLE_ORDER, clampSettings, suggested } from '../game/roles'
import type { RoleId, Settings } from '../game/types'
import type { Profile } from './store'
import { HowTo } from './HowTo'
import { Wardrobe } from './Wardrobe'
import { MAPS, type MapDef } from '../game/map'
import { DeviceSheet, IosSteps, useInstallMode } from './DeviceSheet'
import { applyUpdate, hasUpdate, onUpdate, promptInstall } from './device'

const FLOOR_TINT: Record<string, string> = {
  wood: '#c99a64',
  woodDark: '#9a6a44',
  woodRed: '#a8574a',
  tile: '#e8e0d0',
  tileBlue: '#9fd0e0',
  checker: '#d9c7a8',
  carpet: '#9ad3e6',
  carpetBlue: '#8fa8c0',
  concrete: '#a9a4a0',
  grass: '#7cc04a',
  stone: '#c9b89a',
  terracotta: '#c8734e',
  dirt: '#b89a72',
}

/** ảnh bản đồ thu nhỏ (public/maps, chụp từ ?art=map&fit=1&s=0.2); thiếu ảnh thì vẽ sơ đồ ô phòng */
function MapThumb({ m }: { m: MapDef }) {
  const [broken, setBroken] = useState(false)
  if (!broken) return <img className="mapthumb" src={`/maps/${m.id}.jpg`} alt="" draggable={false} onError={() => setBroken(true)} />
  return (
    <svg viewBox={`0 0 ${m.w} ${m.h}`} className="mapthumb" aria-hidden>
      <rect width={m.w} height={m.h} rx="60" fill="#2a1d2c" />
      {m.rooms.map((r) => (
        <rect key={r.id} x={r.x} y={r.y} width={r.w} height={r.h} rx="24" fill={FLOOR_TINT[r.floor]} />
      ))}
      <circle cx={m.bell.x} cy={m.bell.y} r="70" fill="#ffd25e" stroke="#3a2418" strokeWidth="18" />
    </svg>
  )
}

export const GAME_TITLE = 'FoxxDogg'
export const VERSION = '0.7'

function Stepper({ label, value, min, max, step = 1, unit, onChange, hint }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; hint?: string; onChange: (v: number) => void }) {
  return (
    <div className="stepper">
      <div className="stepper__label">
        <span>{label}</span>
        {hint && <small>{hint}</small>}
      </div>
      <div className="stepper__ctl">
        <button aria-label="Bớt" disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>
          <Minus size={16} />
        </button>
        <output>
          {value}
          {unit && <small>{unit}</small>}
        </output>
        <button aria-label="Thêm" disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>
          <Plus size={16} />
        </button>
      </div>
    </div>
  )
}

const ROLE_CHOICES: ('random' | RoleId)[] = ['random', ...ROLE_ORDER]

export function Setup({ settings, onChange, onBack, onStart }: { settings: Settings; onChange: (s: Settings) => void; onBack: () => void; onStart: () => void }) {
  const set = (patch: Partial<Settings>) => onChange(clampSettings({ ...settings, ...patch }))
  const maxFox = Math.max(1, Math.floor((settings.players - 1) / 3))
  const maxNeutral = Math.max(0, Math.min(2, settings.players - settings.foxes * 2 - 2))
  return (
    <div className="sheet">
      <div className="sheet__card">
        <header className="sheet__head">
          <button className="icon-btn" onClick={onBack} aria-label="Quay lại">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2>Cài phòng</h2>
            <p>Chơi thử với máy — bot sẽ lấp đủ chỗ.</p>
          </div>
        </header>

        <div className="sheet__body">
          <section>
            <h3>Bản đồ</h3>
            <div className="mappick">
              {MAPS.map((m) => (
                <button key={m.id} className={settings.map === m.id ? 'is-on' : ''} onClick={() => set({ map: m.id })}>
                  <MapThumb m={m} />
                  <b>{m.name}</b>
                  <small>{m.desc}</small>
                </button>
              ))}
              <button className={`mappick__rand ${settings.map === 'random' ? 'is-on' : ''}`} onClick={() => set({ map: 'random' })}>
                <Shuffle size={26} />
                <b>Ngẫu nhiên</b>
                <small>Mỗi ván một nơi</small>
              </button>
            </div>
          </section>
          <section>
            <h3>Người chơi</h3>
            <Stepper
              label="Số người trong nhà"
              value={settings.players}
              min={6}
              max={12}
              onChange={(v) => set({ players: v, ...suggested(v) })}
            />
            <Stepper label="Số Cáo" value={settings.foxes} min={1} max={maxFox} onChange={(v) => set({ foxes: v })} hint="Phe xấu" />
            <Stepper label="Phe Lẻ" value={settings.neutrals} min={0} max={maxNeutral} onChange={(v) => set({ neutrals: v })} hint="Gà Mái · Mèo Mướp · Chồn · Quạ · Heo Ỉn" />
            <label className="toggle">
              <span>
                Vai đặc biệt
                <small>Chó và Cáo có chiêu riêng: bắt, soi, khoá cửa, tàng hình, gài bẫy…</small>
              </span>
              <input type="checkbox" checked={settings.specialRoles} onChange={(e) => set({ specialRoles: e.target.checked })} />
              <i aria-hidden />
            </label>
          </section>
          <section>
            <h3>Nhịp chơi</h3>
            <Stepper label="Việc mỗi người" value={settings.tasksPerPlayer} min={3} max={8} onChange={(v) => set({ tasksPerPlayer: v })} />
            <Stepper label="Hồi cắn" value={settings.killCooldown} min={15} max={45} step={5} unit="giây" onChange={(v) => set({ killCooldown: v })} />
            <Stepper label="Thời gian bàn" value={settings.discussTime} min={10} max={90} step={5} unit="giây" onChange={(v) => set({ discussTime: v })} />
            <Stepper label="Thời gian bỏ phiếu" value={settings.voteTime} min={10} max={60} step={5} unit="giây" onChange={(v) => set({ voteTime: v })} />
            <Stepper label="Lượt bấm chuông / người" value={settings.meetingsPerPlayer} min={0} max={3} onChange={(v) => set({ meetingsPerPlayer: v })} />
            <label className="toggle">
              <span>
                Lộ vai khi bị đuổi
                <small>Tắt để ván khó đoán hơn</small>
              </span>
              <input type="checkbox" checked={settings.revealOnEject} onChange={(e) => set({ revealOnEject: e.target.checked })} />
              <i aria-hidden />
            </label>
          </section>
          <section>
            <h3>Thử vai</h3>
            <div className="seg">
              {ROLE_CHOICES.map((r) => (
                <button key={r} className={settings.myRole === r ? 'is-on' : ''} onClick={() => set({ myRole: r })}>
                  {r === 'random' ? 'Ngẫu nhiên' : ROLES[r].name}
                </button>
              ))}
            </div>
          </section>
        </div>

        <footer className="sheet__foot">
          <button className="btn btn--primary btn--lg" onClick={onStart}>
            <Play size={20} /> Vào nhà
          </button>
        </footer>
      </div>
    </div>
  )
}

export function Home({ profile, onProfile, onSetup, onTutorial }: { profile: Profile; onProfile: (p: Profile) => void; onSetup: () => void; onTutorial: () => void }) {
  const [howto, setHowto] = useState(false)
  const [closet, setCloset] = useState(false)
  const [devSheet, setDevSheet] = useState(false)
  const [iosHelp, setIosHelp] = useState(false)
  const install = useInstallMode()
  const [update, setUpdate] = useState(hasUpdate)
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(navigator.onLine)
    window.addEventListener('online', on)
    window.addEventListener('offline', on)
    const off = onUpdate(() => setUpdate(true))
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', on)
      off()
    }
  }, [])
  const coat = COATS[profile.coatIdx] ?? COATS[0]
  return (
    <div className="home">
      <div className="home__sky" aria-hidden>
        <i className="moon" />
        <i className="hill hill--a" />
        <i className="hill hill--b" />
      </div>

      {(update || !online) && (
        <div className="home__notes">
          {update && (
            <button className="note-chip note-chip--new" onClick={applyUpdate}>
              <RefreshCw size={15} /> Có bản mới · bấm để tải lại
            </button>
          )}
          {!online && (
            <span className="note-chip">
              <WifiOff size={15} /> Đang mất mạng · vẫn chơi với máy được
            </span>
          )}
        </div>
      )}

      <header className="brand">
        <span className="brand__badge">Bản {VERSION}</span>
        <h1 className="brand__title">
          <Wordmark className="brand__logo" title={GAME_TITLE} />
        </h1>
        <p className="brand__sub">Suy luận xã hội · 6–12 người</p>
      </header>

      <div className="home__stage" aria-hidden>
        <svg className="svgc home__fox" viewBox="0 0 200 220">
          <Cao />
        </svg>
        <svg className="svgc home__dog" viewBox="0 0 200 220">
          <ChoCo coat={coat} outfit={profile.outfit} />
        </svg>
      </div>

      <div className="home__card">
        <label className="field">
          <span>Tên của bạn</span>
          <input
            value={profile.name}
            maxLength={12}
            placeholder="Ví dụ: Bé Na"
            onChange={(e) => onProfile({ ...profile, name: e.target.value })}
          />
        </label>
        <div className="field">
          <span>Màu lông</span>
          <div className="coats-pick">
            {COATS.map((c, i) => (
              <button key={c.id} className={i === profile.coatIdx ? 'is-on' : ''} onClick={() => onProfile({ ...profile, coatIdx: i })} aria-label={c.name}>
                <svg viewBox="30 20 140 150">
                  <ChoCo coat={c} shadow={false} outfit={profile.outfit} />
                </svg>
                <small>{c.name}</small>
                {i === profile.coatIdx && (
                  <b className="coats-pick__check">
                    <Check size={12} strokeWidth={3} />
                  </b>
                )}
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn--primary btn--lg" onClick={onSetup}>
          <Bot size={20} /> Chơi với máy
        </button>
        <div className="home__row">
          <button className="btn btn--ghost" onClick={onTutorial}>
            <GraduationCap size={18} /> Tập chơi
          </button>
          <button className="btn btn--ghost" onClick={() => setCloset(true)}>
            <Shirt size={18} /> Tủ đồ
          </button>
          <button className="btn btn--ghost" onClick={() => setHowto(true)}>
            <BookOpen size={18} /> Cách chơi
          </button>
          <button className="btn btn--ghost" onClick={() => setDevSheet(true)}>
            <Gear size={18} /> Cài đặt
          </button>
        </div>
        {install && (
          <button className="btn btn--ghost btn--install" onClick={() => (install === 'prompt' ? void promptInstall() : setIosHelp(true))}>
            <Download size={18} /> Cài FoxxDogg vào máy
          </button>
        )}
        <p className="home__soon">
          <Globe size={14} /> Chơi online với bạn bè <span className="soon">Sắp có</span>
        </p>
      </div>

      {devSheet && <DeviceSheet onClose={() => setDevSheet(false)} />}
      {iosHelp && (
        <div className="sheet" onClick={() => setIosHelp(false)}>
          <div className="sheet__card" onClick={(e) => e.stopPropagation()}>
            <header className="sheet__head">
              <div>
                <h2>Thêm vào màn hình chính</h2>
                <p>iPhone, iPad cài qua Safari</p>
              </div>
            </header>
            <div className="sheet__body">
              <IosSteps />
              <button className="btn btn--primary" onClick={() => setIosHelp(false)}>
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}

      {howto && <HowTo onClose={() => setHowto(false)} />}
      {closet && <Wardrobe profile={profile} onProfile={onProfile} onClose={() => setCloset(false)} />}
    </div>
  )
}
