import { useState } from 'react'
import { Footprints, PersonStanding, Shield, Skull, Shuffle, Map, Megaphone, Search } from 'lucide-react'
import { pairsA } from './pairs/pairsA'
import { pairsB } from './pairs/pairsB'
import type { Pair } from './pairs/kit'
import './pairs.css'

const PAIRS: Pair[] = [...pairsA, ...pairsB]

function PairCard({ p, i }: { p: Pair; i: number }) {
  return (
    <section className="pair" style={{ animationDelay: `${i * 70}ms` }}>
      <div className="pair__stage" style={{ background: p.bg }}>
        <span className="pair__world">
          <b>{String(i + 1).padStart(2, '0')}</b> {p.world}
        </span>
        <figure className="pair__char" style={{ ['--d' as string]: '0s' }}>
          <svg viewBox="0 0 160 180" role="img" aria-label={p.good.name}>
            <p.good.Comp />
          </svg>
        </figure>
        <span className="pair__vs">VS</span>
        <figure className="pair__char" style={{ ['--d' as string]: '-0.6s' }}>
          <svg viewBox="0 0 160 180" role="img" aria-label={p.evil.name}>
            <p.evil.Comp />
          </svg>
        </figure>
      </div>

      <div className="pair__names">
        <div className="side side--good">
          <span className="chip">
            <Shield size={12} strokeWidth={2.6} /> Phe tốt
          </span>
          <strong>{p.good.name}</strong>
          <small>{p.good.note}</small>
        </div>
        <div className="side side--evil">
          <span className="chip">
            <Skull size={12} strokeWidth={2.6} /> Phe xấu
          </span>
          <strong>{p.evil.name}</strong>
          <small>{p.evil.note}</small>
        </div>
      </div>

      <p className="pair__hook">{p.hook}</p>

      <ul className="pair__facts">
        <li>
          <Shuffle size={15} />
          <span>
            <b>Trung lập:</b> {p.neutral}
          </span>
        </li>
        <li>
          <Map size={15} />
          <span>
            <b>Bản đồ:</b> {p.map}
          </span>
        </li>
        <li>
          <Megaphone size={15} />
          <span>
            <b>Họp:</b> {p.meeting}
          </span>
        </li>
        <li>
          <Search size={15} />
          <span>
            <b>Manh mối:</b> {p.tell}
          </span>
        </li>
      </ul>
    </section>
  )
}

export default function PairLab() {
  const [walking, setWalking] = useState(new URLSearchParams(location.search).has('walk'))
  return (
    <div className={`plab ${walking ? 'is-walking' : ''}`}>
      <header className="plab__top">
        <div>
          <p className="plab__eyebrow">Phòng vẽ nhân vật · vòng 2</p>
          <h1 className="plab__title">Hai loài, một ao</h1>
          <p className="plab__sub">
            Mỗi thế giới là một cặp loài trông na ná nhau: một bên là dân lành, một bên trà trộn. Vào ván thì phe xấu khoác y hệt phe tốt — chỉ lộ nguyên hình khi ra tay hoặc bị loại.
          </p>
        </div>
        <button className={`tbtn ${walking ? 'is-on' : ''}`} onClick={() => setWalking((v) => !v)}>
          {walking ? <Footprints size={18} /> : <PersonStanding size={18} />}
          {walking ? 'Đang đi' : 'Đứng yên'}
        </button>
      </header>
      <main className="plab__grid">
        {PAIRS.map((p, i) => (
          <PairCard key={p.id} p={p} i={i} />
        ))}
      </main>
    </div>
  )
}
