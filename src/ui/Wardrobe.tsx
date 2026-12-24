import { useState } from 'react'
import { Ban, Check, Lock, Shuffle, X } from 'lucide-react'
import { ChoCo, COATS } from '../art/ChoCo'
import { ITEMS, SLOTS, isUnlocked, type Slot } from '../game/outfits'
import type { Profile } from './store'

/* Tủ đồ: mặc thử từng món, món chưa mở thì hiện cách mở. */

export function Wardrobe({ profile, onProfile, onClose }: { profile: Profile; onProfile: (p: Profile) => void; onClose: () => void }) {
  const [slot, setSlot] = useState<Slot>('head')
  const coat = COATS[profile.coatIdx] ?? COATS[0]
  const items = ITEMS.filter((i) => i.slot === slot)
  const owned = ITEMS.filter((i) => isUnlocked(i, profile.stats)).length
  const wear = (id?: string) => onProfile({ ...profile, outfit: { ...profile.outfit, [slot]: id } })
  const shuffle = () => {
    const o: Profile['outfit'] = {}
    for (const s of SLOTS) {
      const pool = ITEMS.filter((i) => i.slot === s.id && isUnlocked(i, profile.stats))
      if (pool.length && Math.random() < 0.75) o[s.id] = pool[Math.floor(Math.random() * pool.length)].id
    }
    onProfile({ ...profile, outfit: o })
  }
  return (
    <div className="sheet" onClick={onClose}>
      <div className="sheet__card wardrobe" onClick={(e) => e.stopPropagation()}>
        <header className="sheet__head">
          <div>
            <h2>Tủ đồ</h2>
            <p>
              Đã có {owned}/{ITEMS.length} món · chơi thêm để mở khoá
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </header>
        <div className="wardrobe__body">
          <div className="wardrobe__stage">
            <svg viewBox="0 0 200 220" className="svgc wardrobe__dog">
              <ChoCo coat={coat} outfit={profile.outfit} />
            </svg>
            <button className="btn btn--ghost" onClick={shuffle}>
              <Shuffle size={16} /> Phối ngẫu nhiên
            </button>
          </div>
          <div className="wardrobe__pick">
            <div className="wardrobe__tabs" role="tablist">
              {SLOTS.map((s) => (
                <button key={s.id} className={slot === s.id ? 'is-on' : ''} onClick={() => setSlot(s.id)}>
                  {s.name}
                </button>
              ))}
            </div>
            <div className="wardrobe__grid">
              <button className={`witem ${!profile.outfit[slot] ? 'is-on' : ''}`} onClick={() => wear(undefined)}>
                <span className="witem__none">
                  <Ban size={28} />
                </span>
                <b>Bỏ trống</b>
              </button>
              {items.map((it) => {
                const ok = isUnlocked(it, profile.stats)
                const on = profile.outfit[slot] === it.id
                return (
                  <button key={it.id} className={`witem ${on ? 'is-on' : ''} ${ok ? '' : 'is-locked'}`} disabled={!ok} onClick={() => wear(it.id)} title={ok ? it.name : it.need?.text}>
                    <svg viewBox={slot === 'body' || slot === 'neck' ? '40 110 120 100' : '20 0 160 150'} className="witem__art">
                      <ChoCo coat={coat} shadow={false} outfit={{ [slot]: it.id }} />
                    </svg>
                    <b>{it.name}</b>
                    {!ok && (
                      <small>
                        <Lock size={11} /> {it.need?.text} ({profile.stats[it.need!.stat]}/{it.need!.n})
                      </small>
                    )}
                    {on && (
                      <i className="witem__check">
                        <Check size={12} strokeWidth={3} />
                      </i>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
