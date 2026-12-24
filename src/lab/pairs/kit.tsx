import type { ComponentType } from 'react'

/* Bộ nét chung: sticker tròn trịa, viền nâu đậm, mắt to có đốm sáng. */

export const OL = '#2b1d1a'
export const SW = 3.5
export const PINK = '#ff8fa3'

export interface Side {
  name: string
  note: string
  Comp: ComponentType
}

export interface Pair {
  id: string
  world: string
  hook: string
  good: Side
  evil: Side
  neutral: string
  map: string
  meeting: string
  tell: string
  bg: string
}

export function Shadow({ rx = 34, cy = 164 }: { rx?: number; cy?: number }) {
  return <ellipse className="shadow" cx="80" cy={cy} rx={rx} ry="6" fill="#000" opacity=".2" />
}

export function Eye({ x, y, r = 7, look = 0 }: { x: number; y: number; r?: number; look?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={OL} strokeWidth="3" />
      <circle cx={x + look} cy={y + r * 0.12} r={r * 0.52} fill={OL} />
      <circle cx={x + look + r * 0.2} cy={y - r * 0.12} r={r * 0.18} fill="#fff" />
    </g>
  )
}

export function Cheeks({ y, dx, cx = 80, r = 5 }: { y: number; dx: number; cx?: number; r?: number }) {
  return (
    <>
      <ellipse cx={cx - dx} cy={y} rx={r} ry={r * 0.7} fill={PINK} opacity=".7" />
      <ellipse cx={cx + dx} cy={y} rx={r} ry={r * 0.7} fill={PINK} opacity=".7" />
    </>
  )
}

export function Shine({ cx, cy, rx = 8, ry = 4, rot = -25 }: { cx: number; cy: number; rx?: number; ry?: number; rot?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity=".42" transform={`rotate(${rot} ${cx} ${cy})`} />
}

/** Nét tay chân: viền đậm + ruột màu */
export function Limb({ d, color, w = 11 }: { d: string; color: string; w?: number }) {
  return (
    <>
      <path d={d} stroke={OL} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={color} strokeWidth={w - 5.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  )
}

export const stroke = { stroke: OL, strokeWidth: SW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
