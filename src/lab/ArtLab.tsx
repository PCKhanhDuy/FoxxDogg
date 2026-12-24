import { useEffect, useRef, useState } from 'react'
import { ChoCo, COATS } from '../art/ChoCo'
import { ITEMS, SLOTS } from '../game/outfits'
import { MAP, MAPS, useMap } from '../game/map'
import { buildProps, renderHouse } from '../game/houseArt'
import { loadFonts } from '../ui/fonts'
import BrandLab from './BrandLab'

/* Trang soi hình khi vẽ (chỉ dùng lúc làm game): ?art=outfit | ?art=map&m=nha&x=..&y=..&s=.. */

function CoatSheet() {
  const Z = Number(new URLSearchParams(location.search).get('z') ?? 1)
  const outfit = { head: new URLSearchParams(location.search).get('head') ?? undefined }
  return (
    <div style={{ padding: 16, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      {COATS.map((c) => (
        <figure key={c.id} style={{ margin: 0, background: '#2a2133', borderRadius: 14, padding: 6, textAlign: 'center' }}>
          <svg viewBox="0 0 200 220" width={220 * Z} height={242 * Z}>
            <ChoCo coat={c} outfit={outfit.head ? outfit : undefined} />
          </svg>
          <figcaption style={{ color: '#eee', font: '600 14px system-ui' }}>{c.name}</figcaption>
        </figure>
      ))}
    </div>
  )
}

function OutfitSheet() {
  const Z = Number(new URLSearchParams(location.search).get("z") ?? 1)
  const coatIdx = Number(new URLSearchParams(location.search).get('coat') ?? 0)
  return (
    <div style={{ padding: 16, display: 'grid', gap: 18 }}>
      {SLOTS.map((s) => (
        <section key={s.id}>
          <h2 style={{ margin: '0 0 8px', color: '#ffd25e' }}>{s.name}</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {ITEMS.filter((i) => i.slot === s.id).map((i) => (
              <figure key={i.id} data-item={i.id} style={{ margin: 0, background: '#2a2133', borderRadius: 14, padding: 6, textAlign: 'center' }}>
                <svg viewBox="0 0 200 220" width={240 * Z} height={264 * Z}>
                  <ChoCo coat={COATS[coatIdx]} outfit={{ [s.id]: i.id }} />
                </svg>
                <figcaption style={{ color: '#eee', font: '600 14px system-ui' }}>{i.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function MapSheet() {
  const q = new URLSearchParams(location.search)
  const ref = useRef<HTMLCanvasElement>(null)
  const [info, setInfo] = useState('')
  useEffect(() => {
    void loadFonts().then(() => {
      useMap(q.get('m') ?? 'nha')
      const world = renderHouse()
      const props = buildProps()
      const s = Number(q.get('s') ?? 0.4)
      const x = Number(q.get('x') ?? 0)
      const y = Number(q.get('y') ?? 0)
      const c = ref.current!
      const fit = q.has('fit')
      c.width = fit ? Math.round(MAP.w * s) : innerWidth
      c.height = fit ? Math.round(MAP.h * s) : innerHeight
      const ctx = c.getContext('2d')!
      ctx.fillStyle = '#2a1d2c'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.setTransform(s, 0, 0, s, -x * s, -y * s)
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(world, 0, 0)
      for (const p of [...props].sort((a, b) => a.sortY - b.sortY)) ctx.drawImage(p.img, p.x, p.y)
      setInfo(fit ? ' ' : `${MAP.name} ${MAP.w}×${MAP.h}`)
    })
  }, [])
  return (
    <>
      <canvas ref={ref} style={{ display: 'block' }} />
      <div id="ready" style={{ position: 'fixed', left: 8, top: 8, color: '#fff', font: '12px system-ui' }}>
        {info}
      </div>
    </>
  )
}

export default function ArtLab() {
  const kind = new URLSearchParams(location.search).get('art')
  void MAPS
  return kind === 'brand' ? <BrandLab /> : kind === 'map' ? <MapSheet /> : kind === 'coats' ? <CoatSheet /> : <OutfitSheet />
}
