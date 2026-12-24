import { useId, type ReactNode } from 'react'

export const OL = '#3a2418'
export const SW = 3.4

/** Một khối có đổ bóng: tô nền, vẽ bóng/chi tiết bị cắt gọn trong khối, rồi viền lên trên cùng */
export function Part({
  d,
  fill,
  shade,
  shadeFill,
  children,
  sw = SW,
  className,
}: {
  d: string
  fill: string
  shade?: string
  shadeFill?: string
  children?: ReactNode
  sw?: number
  className?: string
}) {
  const id = 'c' + useId().replace(/:/g, '')
  return (
    <g className={className}>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id})`}>
        {shade && <path d={shade} fill={shadeFill} />}
        {children}
      </g>
      <path d={d} fill="none" stroke={OL} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  )
}

export function Shadow({ rx = 46 }: { rx?: number }) {
  return <ellipse cx="100" cy="206" rx={rx} ry="7" fill="#000" opacity=".18" />
}

export const line = {
  stroke: OL,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
}
