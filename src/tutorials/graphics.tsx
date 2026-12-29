import { useId, type ReactNode } from 'react'
import type { narration } from './narration'
import { clamp } from '../engine/core'

export const accent = 'var(--accent)',
  gold = '#ffd350',
  mint = '#56efda',
  purple = '#c0a3ff',
  coral = '#ff8c89',
  blue = '#81beff',
  muted = '#c2bfdc',
  ink = '#110f22'
export type Slide = {
  voice: keyof typeof narration
  title: string
  action: string
  lesson: string
  visual: (time: number) => ReactNode
}

// All demos use the same normalized clock. At 1 each scene must tell the full story without motion.
export function tween(t: number, start = 0.18, end = 0.77) {
  const f = clamp((t - start) / (end - start))
  return f * f * (3 - 2 * f)
}

export function Text({
  x,
  y,
  size = 16,
  color = '#faf9ff',
  align = 'start',
  children,
  mono = false,
}: {
  x: number
  y: number
  size?: number
  color?: string
  align?: 'start' | 'middle' | 'end'
  children: ReactNode
  mono?: boolean
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={align}
      fontSize={size}
      fontWeight={mono ? 700 : 600}
      fontFamily={mono ? 'var(--mono)' : undefined}
      fill={color}
    >
      {children}
    </text>
  )
}
export function Box({
  x = 16,
  y,
  w = 328,
  h = 40,
  lit = false,
  color = accent,
  fill,
  r = 9,
}: {
  x?: number
  y: number
  w?: number
  h?: number
  lit?: boolean
  color?: string
  fill?: string
  r?: number
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        rx={r}
        width={w}
        height={h}
        fill={fill || '#201e39'}
        stroke={lit ? color : '#484363'}
        strokeWidth={lit ? 1.8 : 1.1}
      />
      {lit && <rect x={x} y={y} rx={r} width={w} height={h} fill={color} opacity=".1" />}
    </g>
  )
}
export function Screen({
  title,
  tag = 'DEMO',
  children,
}: {
  title: string
  tag?: string
  children: ReactNode
}) {
  return (
    <>
      <Text x={17} y={29} size={19}>
        {title}
      </Text>
      <Text x={342} y={28} size={13} color={accent} align="end" mono>
        {tag}
      </Text>
      <line x1="16" x2="344" y1="41" y2="41" stroke="#c5c0fb33" />
      {children}
    </>
  )
}
export function ResultBar({
  label,
  value,
  color = accent,
}: {
  label: string
  value: string
  color?: string
}) {
  return (
    <>
      <Box y={183} h={39} color={color} lit />
      <Text x={28} y={208} size={15}>
        {label}
      </Text>
      <Text x={333} y={209} align="end" color={color} mono size={17}>
        {value}
      </Text>
    </>
  )
}
export function Track({
  x = 24,
  y,
  width = 312,
  value,
  color = accent,
  knob = false,
}: {
  x?: number
  y: number
  width?: number
  value: number
  color?: string
  knob?: boolean
}) {
  const w = width * clamp(value)
  return (
    <g>
      <rect x={x} y={y - 5} width={width} height="10" rx="5" fill="#413d5c" />
      {w > 0 && <rect x={x} y={y - 5} width={w} height="10" rx="5" fill={color} />}
      {knob && <circle cx={x + w} cy={y} r="9" stroke={color} strokeWidth="4" fill="#fff" />}
    </g>
  )
}

// Keep artwork, frame and text in the same SVG coordinate system. WebKit
// can paint positioned HTML inside a foreignObject at the unscaled size.
function Sprite({
  sheet,
  index,
  x,
  y,
  width,
  height,
  border,
}: {
  sheet: 'games' | 'cast'
  index: number
  x: number
  y: number
  width: number
  height: number
  border: string
}) {
  const crop = useId()
  const game = sheet === 'games'
  // Match the 202% cover crop used in the lobby, excluding the center seam.
  const w = width * (game ? 2.02 : 3)
  const h = height * (game ? 2.02 : 1)
  const radius = game ? 5 : 7
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-2} y={-2} width={width + 4} height={height + 4} rx={radius + 2} fill={border} />
      <clipPath id={crop}>
        <rect width={width} height={height} rx={radius} />
      </clipPath>
      <image
        href={game ? './games.webp' : './cast.webp'}
        x={game ? -(index % 2) * (w - width) : -index * width}
        y={game && index >= 2 ? height - h : 0}
        width={w}
        height={h}
        preserveAspectRatio="none"
        clipPath={`url(#${crop})`}
      />
    </g>
  )
}

export function Face({ index, x, y, size }: { index: number; x: number; y: number; size: number }) {
  return <Sprite sheet="cast" index={index} x={x} y={y} width={size} height={size} border="#655788" />
}

export function Tile({
  game,
  x,
  y,
  width,
  selected = false,
}: {
  game: number
  x: number
  y: number
  width: number
  selected?: boolean
}) {
  return (
    <g className={'theme' + game}>
      <Sprite
        sheet="games"
        index={game}
        x={x}
        y={y}
        width={width}
        height={Math.round((width * 9) / 16)}
        border={selected ? accent : '#5b527a'}
      />
    </g>
  )
}

// The pointer follows the animated input. A short ring marks each tap.
export function Pointer({ t, x, y, taps = [0.42] }: { t: number; x: number; y: number; taps?: number[] }) {
  const fly = tween(t, 0, 0.17)
  const dist = Math.min(...taps.map((at) => Math.abs(t - at)))
  const pulse = clamp(dist * 10)
  return (
    <g opacity={fly * (1 - tween(t, 0.85, 0.98))}>
      {pulse < 1 && (
        <circle
          cx={x}
          cy={y}
          r={7 + 14 * pulse}
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          opacity={1 - pulse}
        />
      )}
      <g
        transform={
          'translate(' +
          (x + 18 - 18 * fly) +
          ',' +
          (y + 16 - 16 * fly) +
          ') scale(' +
          (0.78 + 0.22 * pulse) +
          ')'
        }
      >
        <path
          d="M0 0v27l7-6 6 12 6-3-6-12h10Z"
          fill="white"
          stroke="#100e1d"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M3 6v11l7-4Z" fill={gold} />
      </g>
    </g>
  )
}
