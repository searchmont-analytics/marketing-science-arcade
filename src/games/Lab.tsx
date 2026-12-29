import { useState } from 'react'
import { AlertTriangle, FlaskConical, Radar, Users } from 'lucide-react'
import { pct, pp, shuffle, type PlayProps } from '../engine/core'
import { defaultDesign, experiment, labResult, plan, setups, type Design } from '../engine/lab'
import { Go, Slider, Stage, Stats, Switch, Voice } from '../ui'

const fmt = (n: number) => n.toLocaleString('en-US')
function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="apart">
      <b>{label}</b>
      <strong>{value}</strong>
    </div>
  )
}
export default function Lab({ run, finish }: PlayProps) {
  const { level, seed } = run,
    setup = setups[level]
  const [d, set] = useState<Design>(() => defaultDesign(level))
  const [result, setResult] = useState<ReturnType<typeof experiment>>()
  const [estimate, setEstimate] = useState(0)
  const [lever, setLever] = useState<number | null>(null)
  const { nt, nc, mde } = plan(d, level)
  const audience = Array.from({ length: 100 }, (_, i) => i)
  const patch = (change: Partial<Design>) => set({ ...d, ...change })
  if (!result)
    return (
      <div className="enter">
        <Stage number="01 / 02" title="Build your holdout">
          <p>
            Detect a 2 percentage point change in 7-day conversions. Aim for 80% power without recruiting more
            than 12,000 customers.
          </p>
        </Stage>
        <div className="workspace lab-setup">
          <div className="panel experiment">
            <h3>
              <FlaskConical size={19} />
              Test controls
            </h3>
            <Readout label="Participants" value={fmt(d.size)} />
            <Slider
              label="Participants"
              value={d.size}
              min={200}
              max={16000}
              step={200}
              change={(size) => patch({ size })}
            />
            <Readout label="Treatment share" value={d.share + '%'} />
            <Slider
              label="Treatment share"
              value={d.share}
              min={10}
              max={90}
              step={5}
              change={(share) => patch({ share })}
            />
            <Readout label="Measurement window" value={d.days + ' days'} />
            <Slider
              label="Measurement window"
              value={d.days}
              min={1}
              max={7}
              change={(days) => patch({ days })}
            />
            <Switch value={d.randomized} action={() => patch({ randomized: !d.randomized })}>
              Random assignment
            </Switch>
            <small>
              {d.randomized
                ? 'Shuffle all customers before splitting.'
                : 'Treat VIPs first. Keep everyone else as controls.'}
            </small>
            {(level === 1 || level === 3) && (
              <Switch value={d.protected} action={() => patch({ protected: !d.protected })}>
                {setup.switch}
              </Switch>
            )}
          </div>
          <div className="stack">
            <Voice index={level === 0 ? 1 : 2}>{setup.alert}</Voice>
            <div className="panel">
              <h3>
                <Users size={19} />
                Assignment preview
              </h3>
              <div className="people" aria-hidden="true">
                {(d.randomized ? shuffle(audience, seed) : audience).map((i) => (
                  <i key={i} className={i < d.share ? 'treated' : ''} />
                ))}
              </div>
              <div className="apart">
                <b className="treat">{fmt(nt)} treatment</b>
                <b className="control">{fmt(nc)} control</b>
              </div>
              <div className="apart power">
                <small>Approx. minimum detectable lift</small>
                <strong>{pp(mde)}</strong>
              </div>
              <p className={mde > 0.02 ? 'warning' : 'good'}>
                {mde > 0.02
                  ? 'Low power for a 2 pp change. Increase the sample or balance the groups.'
                  : 'Power target met under planning assumptions.'}
              </p>
              {d.size > 12000 && <p className="warning">Over the recruitment budget.</p>}
              <Go
                onClick={() => {
                  setResult(experiment(d, level, seed))
                  window.scrollTo(0, 0)
                }}
              >
                Run experiment
              </Go>
            </div>
          </div>
        </div>
      </div>
    )
  const r = result
  const range = Math.max(0.04, Math.ceil(100 * Math.max(Math.abs(r.lo), Math.abs(r.hi))) / 100)
  const pos = (delta: number) => 50 + (50 * delta) / range + '%'
  const max = Math.max(800, Math.ceil(Math.abs(r.diff) * 10) * 1000)
  return (
    <div className="enter">
      <Stage number="02 / 02" title="Read the signal">
        <p>
          Compare conversion rates per assigned customer. Use the interval and design audit to decide what
          ships.
        </p>
      </Stage>
      <Stats
        data={[
          ['Treatment\n' + fmt(r.t) + ' / ' + fmt(nt), pct(r.tr)],
          ['Control\n' + fmt(r.c) + ' / ' + fmt(nc), pct(r.cr)],
          ['Relative lift', r.relative === null ? 'Undefined' : pct(r.relative, true)],
        ]}
      />
      <div className="workspace">
        <div className="panel">
          <h3>
            <Radar size={19} />
            Absolute lift {pp(r.diff)}
          </h3>
          <div className="interval">
            <div className="axis">
              <i style={{ left: pos(r.lo), right: pos(-r.hi) }} />
              <b style={{ left: pos(r.diff) }} />
            </div>
            <div className="apart">
              <small>{pp(-range)}</small>
              <b>0</b>
              <small>{pp(range)}</small>
            </div>
          </div>
          <Readout label="95% interval" value={pp(r.lo) + ' to ' + pp(r.hi)} />
          <p>
            Normal approximation for the rate difference. Zero inside the interval means the data are
            compatible with no effect.
          </p>
          {r.weak && (
            <p className="warning">
              Fewer than 10 successes or failures in an arm. The approximation is unreliable.
            </p>
          )}
          {r.mde > 0.02 && <p className="warning">Low planned power for the target effect.</p>}
          <Voice index={1}>
            {r.risk ? (
              <>
                <AlertTriangle size={16} /> {r.risk} The interval doesn’t account for this problem.
              </>
            ) : (
              'Clean design. Advance only if the entire reliable interval is above zero. Stop for clear harm. Otherwise, plan a fresh test.'
            )}
          </Voice>
        </div>
        <div className="panel experiment">
          <h3>Calibrate the order counter</h3>
          <p>
            Translate the observed gap into extra orders per 10,000 customers at the same rates. One
            percentage point is 100 orders.
          </p>
          <Readout label="Extra orders" value={(estimate > 0 ? '+' : '') + estimate} />
          <Slider label="Extra orders" value={estimate} min={-max} max={max} step={5} change={setEstimate} />
          <div className="apart">
            <small>−{max}</small>
            <small>+{max}</small>
          </div>
          <h4>Release lever</h4>
          <div className="segmented triple">
            {['Stop', 'Retest', 'Roll out'].map((n, i) => (
              <button key={i} aria-pressed={lever === i - 1} onClick={() => setLever(i - 1)}>
                {n}
              </button>
            ))}
          </div>
          <p>
            {lever === null
              ? 'Set a release decision to finish.'
              : lever === 0
                ? 'Repair any issues and run an independent test.'
                : lever === 1
                  ? 'Proceed to a monitored rollout, pending costs.'
                  : 'Retire the campaign due to clear harm.'}
          </p>
          <Go disabled={lever === null} onClick={() => finish(labResult(d, level, seed, estimate, lever!))}>
            Seal lab report
          </Go>
        </div>
      </div>
    </div>
  )
}
