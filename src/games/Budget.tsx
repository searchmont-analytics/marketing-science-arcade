import { useState } from 'react'
import {
  Check,
  LockKeyhole,
  LockKeyholeOpen,
  Mail,
  Megaphone,
  MessagesSquare,
  Search,
  Tv,
  TrendingUp,
} from 'lucide-react'
import { compact, shuffle, sum, usd, type PlayProps } from '../engine/core'
import {
  budgetResult,
  channels,
  equal,
  incremental,
  ledger,
  marginal,
  market,
  moveCash,
  optimum,
  profit,
  response,
  unit,
  type Curve,
} from '../engine/budget'
import { Bar, Go, Hint, LaunchMeter, Slider, Stage, Stats, Voice } from '../ui'

const channelIcons = [Tv, Search, MessagesSquare, Mail, Megaphone]
const story = [
  'Holiday tickets are flying off the shelves. Max wants to credit every sale to his new campaign.',
  'A discount cinema just opened next door. Sales are under pressure and search ads have lost some punch.',
  'Last month’s TV blitz still fills seats. The next TV dollar may be less exciting.',
  'Glitch spent last month’s budget on email and search. Your turn to clean up the carryover.',
]
function Curves({ mix, curves }: { mix: number[]; curves: Curve[] }) {
  const y = (n: number) => 121 - n * 0.7
  return (
    <div className="curves">
      <svg
        viewBox="0 0 324 144"
        role="img"
        aria-label="Modeled revenue per channel. The dots show incremental revenue at the current spend."
      >
        {[0, 50, 100, 150].map((a) => (
          <g key={a}>
            <line x1="43" x2="311" y1={y(a)} y2={y(a)} stroke="#ffffff25" />
            <text x="1" y={y(a) + 4}>
              {compact(a * unit)}
            </text>
          </g>
        ))}
        {curves.map((c, i) => (
          <g key={i} className={'channel' + i} stroke="var(--chan)">
            <polyline
              fill="none"
              strokeWidth="2"
              points={Array.from({ length: 101 }, (_, x) => 43 + 2.68 * x + ',' + y(response(c, x))).join(
                ' ',
              )}
            />
            <circle
              cx={43 + 2.68 * mix[i]}
              cy={y(response(c, mix[i]))}
              r="4"
              fill="#171427"
              strokeWidth="2.5"
            />
          </g>
        ))}
        <text x="43" y="140">
          $0
        </text>
        <text x="145" y="140">
          Spend
        </text>
        <text x="281" y="140">
          $1M
        </text>
      </svg>
      <p>Dots show modeled incremental sales at your spend. Flatter lines mean lower marginal returns.</p>
      {curves.map((c, i) => (
        <p className={'channel' + i} key={i}>
          <b style={{ color: 'var(--chan)' }}>{channels[i]}</b> · Ceiling {compact(c.alpha * unit)} · Scale{' '}
          {compact(c.scale * unit)} · Prior spend {compact(c.prior * unit)} × {Math.round(c.decay * 100)}%
          carryover.
        </p>
      ))}
      <p>
        The next-dollar shorthand uses the next {usd(unit)} block. The target is 90% of the modeled optimum.
        Scoring uses simulated profit, so leave room for model error.
      </p>
    </div>
  )
}
export function Mixer({
  mix,
  setMix,
  curves,
  mult = unit,
}: {
  mix: number[]
  setMix: (v: number[]) => void
  curves: Curve[]
  mult?: number
}) {
  const [pins, setPins] = useState<number[]>([])
  const value = profit(curves, mix),
    target = profit(curves, optimum(curves)) * 0.9
  return (
    <div className="panel mixer">
      <div className="apart wrap">
        <h3>Channel mixer</h3>
        <button
          className="mini"
          onClick={() => {
            setMix(equal)
            setPins([])
          }}
        >
          Equal split
        </button>
      </div>
      <p>Drag a slider to move cash. Pin a channel to keep its share.</p>
      <div className="mobile-profit">
        <div className="apart">
          <b>Profit {compact(value * mult)}</b>
          <small>Goal {compact(target * mult)}</small>
        </div>
        <Bar value={(100 * value) / target} label="Projected profit" />
      </div>
      <div className="mixer-bars">
        {curves.map((c, i) => {
          const Icon = channelIcons[i],
            pinned = pins.includes(i),
            IconPin = pinned ? LockKeyhole : LockKeyholeOpen
          const headroom = 100 - sum(pins.filter((j) => j !== i).map((j) => mix[j]))
          return (
            <div key={i} className={'channel channel' + i}>
              <div className="apart">
                <b>
                  <Icon size={18} />
                  {channels[i]}
                </b>
                <strong>{usd(mix[i] * mult)}</strong>
              </div>
              <div className="row">
                <Slider
                  label={channels[i] + ' budget'}
                  unit={usd(mix[i] * mult)}
                  max={headroom || 100}
                  value={mix[i]}
                  disabled={pinned || pins.length === 4 || !headroom}
                  change={(amount) => setMix(moveCash(mix, i, amount, pins))}
                />
                <button
                  className="icon-btn pin"
                  aria-label={'Pin ' + channels[i]}
                  aria-pressed={pinned}
                  disabled={!pinned && pins.length >= 4}
                  onClick={() => setPins(pinned ? pins.filter((j) => j !== i) : [...pins, i])}
                >
                  <IconPin size={16} />
                </button>
              </div>
              <small>Next $1 → ${marginal(c, mix[i]).toFixed(2)} contribution</small>
            </div>
          )
        })}
      </div>
      <div className="apart">
        <b>{compact(sum(mix) * mult)} allocated</b>
        <small>{usd((100 - sum(mix)) * mult)} remaining</small>
      </div>
    </div>
  )
}
export default function Budget({ run, finish }: PlayProps) {
  const { level, seed } = run
  const m = market(level, seed)
  const [mix, setMix] = useState([56, 9, 12, 18, 5])
  const [live, setLive] = useState(false)
  const [picked, setPicked] = useState<number[]>([])
  const { entries, observed, estimate } = ledger(m, mix)
  const target = profit(m.curves, optimum(m.curves)) * 0.9
  const current = profit(m.curves, mix)
  const forecast = sum(picked.map((i) => entries[i][1]))
  if (!live)
    return (
      <div className="enter">
        <Stage number="01 / 02" title="Make the next dollar count">
          <p>{story[level]}</p>
        </Stage>
        <div className="workspace">
          <Mixer mix={mix} setMix={setMix} curves={m.curves} />
          <div className="stack">
            <div className="panel forecast">
              <span className="eyebrow">
                <TrendingUp size={17} /> Projected incremental profit
              </span>
              <strong aria-live="polite">{usd(current * unit)}</strong>
              <LaunchMeter value={(100 * current) / target} />
              <div className="apart">
                <small>Target {usd(target * unit)}</small>
                <b>{current >= target ? 'On target!' : 'Keep tuning'}</b>
              </div>
              <div className="split-bar">
                {mix.map((x, i) => (
                  <span key={i} className={'channel' + i} style={{ width: x + '%' }} />
                ))}
              </div>
              <div className="apart">
                <small>Modeled incremental sales</small>
                <b>{compact(incremental(m.curves, mix) * unit)}</b>
              </div>
              <div className="apart">
                <small>Contribution margin</small>
                <b>45%</b>
              </div>
              <Go
                onClick={() => {
                  setLive(true)
                  window.scrollTo(0, 0)
                }}
              >
                Launch campaign
              </Go>
            </div>
            <Voice index={1}>
              Shift cash from the lowest contribution toward the highest. As a channel fills up, the next
              dollar buys less.
            </Voice>
            <Hint title="Inspect response curves">
              <Curves mix={mix} curves={m.curves} />
            </Hint>
          </div>
        </div>
      </div>
    )
  return (
    <div className="enter">
      <Stage number="02 / 02" title="Rebuild the no-campaign forecast" />
      <Stats
        data={[
          ['Observed sales', usd(observed * unit)],
          ['Model estimate from new ads', usd(estimate * unit)],
          ['Media spend', '$1,000,000'],
        ]}
      />
      <div className="workspace">
        <div className="panel">
          <h3>Sales ledger</h3>
          <p>
            Tap every component you’d keep in an expected sales forecast if this month’s ad spend were zero.
          </p>
          <div className="choices">
            {shuffle(
              entries.map((_, i) => i),
              seed,
            ).map((i) => (
              <button
                aria-pressed={picked.includes(i)}
                key={i}
                onClick={() => setPicked(picked.includes(i) ? picked.filter((v) => v !== i) : [...picked, i])}
              >
                <span>{entries[i][0]}</span>
                <strong>{usd(entries[i][1] * unit)}</strong>
                {picked.includes(i) && <Check size={17} />}
              </button>
            ))}
          </div>
        </div>
        <div className="stack">
          <div className="panel forecast">
            <span className="eyebrow">Your expected sales without new ads</span>
            <strong>{usd(forecast * unit)}</strong>
            <Bar value={(100 * forecast) / observed} label="Forecast relative to observed sales" />
            <div className="apart">
              <small>Observed minus your forecast</small>
              <b>{usd((observed - forecast) * unit)}</b>
            </div>
            <p>This gap includes noise. It may differ from the model’s incremental estimate.</p>
            <Go disabled={!picked.length} onClick={() => finish(budgetResult(level, m, mix, picked))}>
              Send forecast
            </Go>
          </div>
          <Voice index={2}>
            I added a little random noise to the box office. Good luck predicting that in advance!
          </Voice>
        </div>
      </div>
    </div>
  )
}
