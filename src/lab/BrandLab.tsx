import { Emblem, MoonHead, Wordmark } from '../art/Logo'

/* Trang soi + chụp nhận diện (chỉ lúc làm game): ?art=brand  ·  ?art=brand&only=og|icon|maskable|bare|word|stack */

export function OgImage() {
  return (
    <div
      id="og"
      style={{
        width: 1200,
        height: 630,
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(180deg,#2c1d48 0%,#5c2a4a 58%,#e86f36 100%)',
        fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
      }}
    >
      {[
        [90, 80, 5],
        [520, 60, 4],
        [1120, 90, 5],
        [1060, 40, 3],
        [610, 520, 3],
        [40, 300, 3],
      ].map(([x, y, r]) => (
        <span
          key={x}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: r * 2,
            height: r * 2,
            borderRadius: '50%',
            background: '#fff1c9',
            boxShadow: '0 0 8px #fff1c9',
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          left: -60,
          right: -60,
          bottom: -250,
          height: 380,
          borderRadius: '50%',
          background: '#24172e',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 50,
          top: 70,
          width: 470,
          height: 470,
        }}
      >
        <MoonHead />
      </div>
      <div style={{ position: 'absolute', left: 545, top: 120, width: 610 }}>
        <Wordmark />
        <p
          style={{
            margin: '22px 0 0',
            textAlign: 'center',
            color: '#ffe2c2',
            fontSize: 26,
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          Suy luận xã hội · 6–12 người · chơi trên web
        </p>
      </div>
    </div>
  )
}

export default function BrandLab() {
  const only = new URLSearchParams(location.search).get('only')
  const box = (w: number, el: JSX.Element, id: string, bg = 'transparent') => (
    <div
      id={id}
      style={{
        width: w,
        height: id === 'word' ? undefined : w,
        background: bg,
        lineHeight: 0,
      }}
    >
      {el}
    </div>
  )
  if (only === 'og') return <OgImage />
  if (only === 'icon') return box(512, <Emblem />, 'icon')
  if (only === 'maskable') return box(512, <Emblem variant="maskable" />, 'maskable')
  if (only === 'bare') return box(Number(new URLSearchParams(location.search).get('px') ?? 512), <Emblem variant="bare" />, 'bare')
  if (only === 'word') return box(1000, <Wordmark />, 'word')
  return (
    <div
      style={{
        padding: 24,
        display: 'grid',
        gap: 28,
        background: '#1b1524',
        minHeight: '100vh',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 24,
          alignItems: 'end',
          flexWrap: 'wrap',
        }}
      >
        {box(300, <Emblem />, 'a')}
        {box(300, <Emblem variant="maskable" />, 'b')}
        {box(160, <Emblem />, 'c')}
        {box(64, <Emblem />, 'd')}
        {[128, 48, 32, 16].map((s) => (
          <div key={s} style={{ display: 'grid', gap: 6 }}>
            {box(s, <Emblem variant="bare" />, 'e' + s, '#fff')}
            {box(s, <Emblem variant="bare" />, 'f' + s, '#202124')}
          </div>
        ))}
      </div>
      <div style={{ width: 760 }}>
        <Wordmark />
      </div>
      <div style={{ width: 360, background: '#fff3e0', padding: 16 }}>
        <Wordmark tagline={false} />
      </div>
      <div style={{ transform: 'scale(.5)', transformOrigin: 'top left' }}>
        <OgImage />
      </div>
    </div>
  )
}
