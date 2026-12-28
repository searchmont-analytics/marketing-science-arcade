import { Check, Users } from 'lucide-react'
import { pct, pp, shuffle } from '../engine/core'
import { defaultDesign, experiment } from '../engine/lab'
import {
  Box,
  Pointer,
  ResultBar,
  Screen,
  Text,
  Track,
  mint,
  muted,
  gold,
  purple,
  tween,
  type Slide,
} from './graphics'

// Two reproducible trials from The Noisy Launch. Extra orders always use a 10,000-person audience.
const seed = 41239
const small = experiment(defaultDesign(0), 0, seed)
const large = experiment({ ...defaultDesign(0), size: 10000 }, 0, seed)
const dots = shuffle(
  Array.from({ length: 100 }, (_, i) => i),
  seed,
)
const count = (n: number) => n.toLocaleString('en-US')

function interval(t: number, r: typeof large, n: number) {
  const x = (p: number) => 180 + p * 2900
  const scale = tween(t, 0.07, 0.45)
  const color = r.action === 0 ? gold : mint
  const i = r.action + 1
  return (
    <Screen title="95% interval" tag={count(n) + ' PEOPLE'}>
      <Text x={180} y={66} align="middle" color={color} size={15}>
        {pp(r.lo)} to {pp(r.hi)}
      </Text>
      <path d="M35 102H325" stroke="#484364" strokeWidth={2} />
      <path d="M180 77V123" stroke="#f9f7ff" strokeDasharray="3 2" strokeWidth={2} />
      <line
        x1={x(r.diff + (r.lo - r.diff) * scale)}
        x2={x(r.diff + (r.hi - r.diff) * scale)}
        y1={102}
        y2={102}
        stroke={color}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <circle cx={x(r.diff)} cy={102} r="7" fill="#171426" stroke="white" strokeWidth={3} />
      {[-5, 0, 5].map((a) => (
        <Text key={a} x={x(a / 100)} y={141} size={14} align="middle" color={muted}>
          {a > 0 ? '+' : ''}
          {a}
          {a !== 0 ? ' pp' : ''}
        </Text>
      ))}
      <Text x={180} y={168} align="middle" size={15}>
        Absolute lift {pp(r.diff)}
      </Text>
      {['Stop', 'Retest', 'Roll out'].map((label, j) => (
        <g key={label}>
          <Box x={16 + 111 * j} y={182} h={39} w={106} lit={t > 0.62 && j === i} color={color} />
          <Text x={69 + 111 * j} y={207} align="middle" color={t > 0.62 && j === i ? color : muted}>
            {label}
          </Text>
        </g>
      ))}
      <Pointer
        t={t}
        x={x(r.diff) + (68 + 111 * i - x(r.diff)) * tween(t, 0.36, 0.6)}
        y={103 + 93 * tween(t, 0.36, 0.6)}
        taps={[0.62]}
      />
    </Screen>
  )
}

export const labSlides: Slide[] = [
  {
    voice: 'lab-1',
    title: 'Build a fair comparison',
    action:
      'Set 10,000 participants, a 50% treatment share and seven days. Use random assignment. Check the field alert for leaks or missing sales before you run.',
    lesson:
      'Random assignment helps balance starting differences. With similar rates and costs, a roughly even split improves precision.',
    visual: (t) => {
      const share = 80 - 5 * Math.round(6 * tween(t, 0.22, 0.71))
      return (
        <Screen title="Assignment preview" tag="7 DAYS">
          <Users x={19} y={52} size={18} color={mint} />
          <Text x={44} y={66} color={mint} size={15}>
            {count(share * 100)} treatment
          </Text>
          <Text x={340} y={66} align="end" color={purple} size={15}>
            {count(10000 - share * 100)} control
          </Text>
          {dots.map((rank, i) => (
            <rect
              key={i}
              x={24 + 15.9 * (i % 20)}
              y={77 + 12 * Math.floor(i / 20)}
              width="10"
              height="9"
              rx={rank < share ? 2 : 5}
              fill={rank < share ? mint : purple}
            />
          ))}
          <Text x={21} y={156} size={15}>
            Treatment share
          </Text>
          <Text x={339} y={156} align="end" color={mint} mono>
            {share}%
          </Text>
          <Track y={173} value={(share - 10) / 80} knob />
          <Check x={20} y={193} size={19} color={mint} />
          <Text x={46} y={208} size={15}>
            Random assignment
          </Text>
          <Text x={339} y={208} color={mint} align="end" mono>
            ON
          </Text>
          <Pointer t={t} x={24 + (312 * (share - 10)) / 80} y={174} taps={[0.22, 0.71]} />
        </Screen>
      )
    },
  },
  {
    voice: 'lab-2',
    title: 'Turn lift into orders',
    action:
      'Subtract the control rate from the treatment rate. Set Extra orders to +240 for this example. Each percentage point means 100 orders per 10,000 people.',
    lesson:
      '12.24% minus 9.84% is +2.40 percentage points. Relative to the control rate, that same gap is +24.39%. Use the point difference for orders.',
    visual: (t) => {
      const orders = Math.round(((large.diff * 10000) / 5) * tween(t, 0.32, 0.77)) * 5
      return (
        <Screen title="Conversions" tag="7 DAYS">
          {['Treatment', 'Control'].map((label, i) => (
            <g key={label}>
              <Text x={18} y={69 + i * 31} color={i ? purple : mint}>
                {label}
              </Text>
              <Text x={199} y={69 + i * 31} size={14} color={muted} align="middle">
                {i ? large.c : large.t} / 5,000
              </Text>
              <Text x={340} y={69 + i * 31} mono align="end" color={i ? purple : mint}>
                {pct(i ? large.cr : large.tr)}
              </Text>
            </g>
          ))}
          <ResultBar label="Per 10,000 people" value={'+' + orders + ' orders'} />
          <Box y={114} h={34} lit />
          <Text x={30} y={137} size={15}>
            Absolute lift
          </Text>
          <Text x={330} y={137} color={mint} mono align="end">
            {pp(large.diff)}
          </Text>
          <Track y={167} value={(orders + 1000) / 2000} knob />
          <Pointer t={t} x={180 + orders * 0.156} y={167} taps={[0.32, 0.77]} />
        </Screen>
      )
    },
  },
  {
    voice: 'lab-3',
    title: 'Check the entire interval',
    action:
      'Look for the dashed zero line. In this clean experiment, the 95% interval sits above zero. Select Roll out, then seal the report.',
    lesson:
      'The dot is our estimate. The line shows its uncertainty. Clear harm calls for Stop. Even a positive result needs a cost check.',
    visual: (t) => interval(t, large, 10000),
  },
  {
    voice: 'lab-4',
    title: 'Know when to retest',
    action:
      'Now look at a smaller trial. The estimate is positive, but the interval includes zero. Select Retest. Fix any design issues before running a new test.',
    lesson:
      'The data still fit both a loss and a gain. A larger sample can improve precision, but it cannot correct biased assignment.',
    visual: (t) => interval(t, small, 2000),
  },
]
