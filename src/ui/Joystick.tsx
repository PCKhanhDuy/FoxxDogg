import { useRef, useState, type MutableRefObject } from 'react'
import type { Input } from '../game/types'

/* Cần điều khiển ảo cho màn cảm ứng: chạm đâu ở nửa trái màn hình thì cần hiện ra ở đó. */

const R = 56

export function Joystick({ input }: { input: MutableRefObject<Input> }) {
  const [knob, setKnob] = useState<{ ox: number; oy: number; dx: number; dy: number } | null>(null)
  const pid = useRef<number | null>(null)

  const update = (ox: number, oy: number, x: number, y: number) => {
    let dx = x - ox
    let dy = y - oy
    const d = Math.hypot(dx, dy)
    if (d > R) {
      dx = (dx / d) * R
      dy = (dy / d) * R
    }
    input.current.mx = dx / R
    input.current.my = dy / R
    setKnob({ ox, oy, dx, dy })
  }

  const end = () => {
    pid.current = null
    input.current.mx = 0
    input.current.my = 0
    setKnob(null)
  }

  return (
    <div
      className="joy"
      onPointerDown={(e) => {
        if (pid.current !== null) return
        pid.current = e.pointerId
        ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
        update(e.clientX, e.clientY, e.clientX, e.clientY)
      }}
      onPointerMove={(e) => {
        if (e.pointerId !== pid.current || !knob) return
        update(knob.ox, knob.oy, e.clientX, e.clientY)
      }}
      onPointerUp={(e) => e.pointerId === pid.current && end()}
      onPointerCancel={(e) => e.pointerId === pid.current && end()}
    >
      {knob ? (
        <div className="joy__base" style={{ left: knob.ox, top: knob.oy }}>
          <div className="joy__knob" style={{ transform: `translate(${knob.dx}px, ${knob.dy}px)` }} />
        </div>
      ) : (
        <div className="joy__hint">
          <div className="joy__ghost" />
        </div>
      )}
    </div>
  )
}
