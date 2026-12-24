import { useState } from 'react'
import { Footprints, PersonStanding, Shield, Skull, Palette } from 'lucide-react'
import { ChoCo, COATS } from '../art/ChoCo'
import { Cao } from '../art/Cao'
import './chocao.css'

export default function ChoCaoLab() {
  const [walking, setWalking] = useState(new URLSearchParams(location.search).has('walk'))

  return (
    <div className={`cc ${walking ? 'is-walking' : ''}`}>
      <header className="cc__top">
        <div>
          <p className="cc__eyebrow">Đã chọn · Xóm Gà · bản vẽ lại</p>
          <h1 className="cc__title">Chó Cỏ &amp; Cáo</h1>
          <p className="cc__sub">
            Chó Cỏ giữ xóm. Cáo nhuộm lông trà trộn vào, đêm đêm rình chuồng gà. Vào ván ai trông cũng là chó — Cáo chỉ lộ nguyên hình khi ra tay hoặc bị loại.
          </p>
        </div>
        <button className={`tbtn ${walking ? 'is-on' : ''}`} onClick={() => setWalking((v) => !v)}>
          {walking ? <Footprints size={18} /> : <PersonStanding size={18} />}
          {walking ? 'Đang đi' : 'Đứng yên'}
        </button>
      </header>

      <section className="hero">
        <div className="hero__sky" aria-hidden />
        <figure className="hero__char">
          <svg viewBox="0 0 200 220" role="img" aria-label="Chó Cỏ">
            <ChoCo />
          </svg>
          <figcaption className="tagline tagline--good">
            <span className="chip">
              <Shield size={12} strokeWidth={2.6} /> Phe tốt
            </span>
            <strong>Chó Cỏ</strong>
            <small>Tai vểnh, đuôi cuộn, mõm sáng, vòng cổ có thẻ tên</small>
          </figcaption>
        </figure>
        <figure className="hero__char" style={{ ['--d' as string]: '-0.7s' }}>
          <svg viewBox="0 0 200 220" role="img" aria-label="Cáo">
            <Cao />
          </svg>
          <figcaption className="tagline tagline--evil">
            <span className="chip">
              <Skull size={12} strokeWidth={2.6} /> Phe xấu
            </span>
            <strong>Cáo</strong>
            <small>Tai chóp đen, má xù, mắt kẻ viền, vớ đen, đuôi bông</small>
          </figcaption>
        </figure>
      </section>

      <section className="coats">
        <h2 className="cc__h2">
          <Palette size={18} /> Màu lông Chó Cỏ
        </h2>
        <p className="cc__note">Người chơi chọn màu lông + vòng cổ. Mỗi phòng 6–12 người, sau này thêm mũ, khăn, kính để không ai trùng.</p>
        <div className="coats__grid">
          {COATS.map((c, i) => (
            <figure key={c.id} className="coat" style={{ ['--d' as string]: `${i * -0.31}s` }}>
              <svg viewBox="0 0 200 220" role="img" aria-label={`Chó Cỏ ${c.name}`}>
                <ChoCo coat={c} />
              </svg>
              <figcaption>{c.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  )
}
