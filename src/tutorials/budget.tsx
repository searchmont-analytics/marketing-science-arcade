import { Check, LockKeyhole, Search, Tv, X } from 'lucide-react'
import { compact, usd } from '../engine/core'
import { ledger, marginal, market, moveCash, profit, response, unit } from '../engine/budget'
import {
  Box,
  Pointer,
  ResultBar,
  Screen,
  Text,
  Track,
  gold,
  purple,
  mint,
  muted,
  tween,
  type Slide,
} from './graphics'

const m = market(0, 41239)
const initial = [56, 9, 12, 18, 5],
  pins = [2, 3, 4]
const demo = ledger(m, moveCash(initial, 1, 19, pins))
const search = m.curves[1]
const curveY = (s: number) => 155 - (94 * response(search, s)) / response(search, 50)
const curvePath = Array.from({ length: 51 }, (_, i) => [25 + i * 6.2, curveY(i)].join(',')).join(' ')

export const budgetSlides: Slide[] = [
  {
    voice: 'budget-1',
    title: 'Move $100k to Search',
    action:
      'Use the locks to pin Social, Email and Events. Drag Search from $90k to $190k. The mixer takes the extra $100k from TV.',
    lesson:
      'In this example, the next dollar buys more from Search than TV. Shifting the same budget raises modeled profit from $412k to $505k.',
    visual: (t) => {
      const mix = moveCash(initial, 1, 9 + Math.round(10 * tween(t, 0.22, 0.71)), pins)
      return (
        <Screen title="Channel mixer" tag="$1M TOTAL">
          {[Tv, Search].map((Icon, i) => {
            const y = 67 + i * 58,
              color = i ? purple : gold
            return (
              <g key={i}>
                <Icon x={19} y={y - 14} size={18} color={color} />
                <Text x={45} y={y} color={color}>
                  {i ? 'Search' : 'TV'} · {compact(mix[i] * unit)}
                </Text>
                <Text x={338} y={y} align="end" size={14}>
                  Next $1 → ${marginal(m.curves[i], mix[i]).toFixed(2)}
                </Text>
                <Track y={y + 18} value={mix[i] / 65} color={color} knob />
              </g>
            )
          })}
          <LockKeyhole x={20} y={159} size={15} color={muted} />
          <Text x={43} y={172} color={muted} size={14}>
            Social, Email and Events pinned
          </Text>
          <ResultBar label="Projected profit" value={compact(profit(m.curves, mix) * unit)} color={mint} />
          <Pointer t={t} x={24 + (312 * mix[1]) / 65} y={143} taps={[0.22, 0.71]} />
        </Screen>
      )
    },
  },
  {
    voice: 'budget-2',
    title: 'Spot diminishing returns',
    action:
      'Open Inspect response curves. As Search spending rises, the curve flattens. Try another channel and aim for the profit target before launching.',
    lesson:
      'The next $1 shows added contribution per dollar in the next spending block. More spend can raise sales while cutting profit.',
    visual: (t) => {
      const spend = 5 + Math.round(40 * tween(t, 0.12, 0.81))
      const x = 25 + 6.2 * spend,
        y = curveY(spend)
      return (
        <Screen title="Search response" tag="MODEL">
          {[65, 95, 125, 155].map((z) => (
            <line key={z} x1="25" x2="335" y1={z} y2={z} stroke="#fff2" />
          ))}
          <polygon points={'25,155 ' + curvePath + ' 335,155'} fill={purple} opacity=".1" />
          <polyline points={curvePath} fill="none" stroke={purple} strokeWidth="3.5" />
          <Text x={25} y={63} color={muted} size={14}>
            Added sales
          </Text>
          <line x1={x} x2={x} y1={y} y2={155} stroke={gold} strokeDasharray="4 3" strokeWidth="2" />
          <circle cx={x} cy={y} r="6.5" stroke="#fff" strokeWidth="2.5" fill={gold} />
          <Text x={180} y={173} align="middle" color={gold}>
            Spend {compact(spend * unit)}
          </Text>
          <ResultBar label="Next $1 contribution" value={'$' + marginal(search, spend).toFixed(2)} />
        </Screen>
      )
    },
  },
  {
    voice: 'budget-3',
    title: 'Remove this month’s ads',
    action:
      'After Launch campaign, tap the sales you would still expect without new ads. In this example, keep underlying demand, the calendar effect and carryover.',
    lesson:
      'That forecast is your counterfactual. Earlier ads can still affect sales. The gap to observed sales can also contain random noise.',
    visual: (t) => {
      const count = [0.19, 0.45, 0.71].filter((at) => t >= at).length
      return (
        <Screen title="Sales ledger" tag="NO NEW ADS">
          {demo.entries.slice(0, 4).map(([label, v], i) => {
            const y = 51 + 32 * i,
              checked = i < count
            return (
              <g key={label}>
                <Box x={19} y={y} w={23} h={23} r={6} lit={checked} color={mint} />
                {checked ? (
                  <Check x={21} y={y + 2} color={mint} size={19} />
                ) : i === 3 ? (
                  <X x={21} y={y + 2} color={muted} size={19} />
                ) : null}
                <Text x={52} y={y + 17} color={checked ? mint : muted} size={15}>
                  {label}
                </Text>
                <Text x={340} y={y + 17} size={14} align="end" mono color={checked ? mint : muted}>
                  {usd(v * unit)}
                </Text>
              </g>
            )
          })}
          <ResultBar
            label="Expected sales"
            value={usd(demo.entries.slice(0, count).reduce((s, e) => s + e[1], 0) * unit)}
          />
          <Pointer
            t={t}
            x={34}
            y={63 + 32 * (tween(t, 0.26, 0.42) + tween(t, 0.51, 0.69))}
            taps={[0.19, 0.45, 0.71]}
          />
        </Screen>
      )
    },
  },
]
