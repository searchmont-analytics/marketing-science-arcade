import { useRef, useState } from 'react'
import { ArrowUp, BriefcaseBusiness, Crown, FileText, ShieldAlert } from 'lucide-react'
import {
  bossResult,
  bossUnit,
  designs,
  exhibits,
  forecast,
  policies,
  slots,
  stances,
  type Board,
} from '../engine/boss'
import { compact, games, shuffle, type PlayProps } from '../engine/core'
import { Bar, Go, Slider, Stage, Voice } from '../ui'
import { Mixer } from './Budget'

export default function Boss({ run, finish }: PlayProps) {
  const [b, set] = useState<Board>({
    files: [-1, -1, -1],
    design: -1,
    share: 15,
    mix: [10, 60, 12, 8, 10],
    stance: -1,
    policy: -1,
  })
  const [round, setRound] = useState(0),
    [active, select] = useState(0),
    [stress, test] = useState(0)
  const [tested, track] = useState(false)
  const brief = useRef<HTMLDivElement>(null)
  const f = forecast(run.seed, b.mix, stress)
  const result = bossResult(run.seed, b)
  const hp = 100 - result.parts.slice(0, round).reduce((s, p) => s + p.earned, 0)
  const damage = result.parts[round - 1]?.earned
  function change(update: Partial<Board>) {
    set({ ...b, ...update })
  }
  function advance() {
    if (round < 3) {
      setRound(round + 1)
      window.scrollTo(0, 0)
    } else finish(result)
  }
  function file(i: number) {
    const files = b.files.map((v, k) => (k === active ? i : v === i ? -1 : v))
    change({ files })
    const next = files.indexOf(-1)
    if (next !== -1) select(next)
  }
  return (
    <div className="enter">
      <div className="boss-meter">
        <div className="apart">
          <b>
            <Crown size={20} /> CEO confidence
          </b>
          <strong aria-live="polite">
            {round > 0 && (
              <span key={round} className="damage">
                {damage ? '−' + damage + ' HP' : 'Blocked!'}
              </span>
            )}
            {hp}%
          </strong>
        </div>
        <Bar value={hp} label="CEO confidence" />
      </div>
      <Voice index={0}>
        {
          [
            games[4].intro,
            damage === 30
              ? 'Fine, you found the missing comparison. Can we just use VIPs for the test? They always say yes.'
              : 'The VIPs always say yes. Let’s just compare them to everybody else.',
            damage === 25
              ? 'Random assignment? You’re taking all the fun out of cherry-picking. Give search 64% of the budget. It got 64% of the credit!'
              : 'Search got 64% of the credit. Why not give them 64% of next year’s budget?',
            damage > 15
              ? 'You even modeled the downside? My board slides only have arrows pointing up. What do I tell them?'
              : 'Last chance. What exactly am I telling the board?',
          ][round]
        }
      </Voice>
      {round === 0 && (
        <>
          <Stage number="01 / 04" title="Build the evidence brief">
            <p>
              Pick a slot, then tap an exhibit to file it. Match all three jobs to the strongest evidence.
            </p>
          </Stage>
          <div className="workspace">
            <div className="panel" ref={brief}>
              <h3>
                <BriefcaseBusiness size={19} />
                Board brief
              </h3>
              <div className="choices files">
                {slots.map((s, i) => (
                  <button key={i} aria-pressed={active === i} onClick={() => select(i)}>
                    <small>{s}</small>
                    {exhibits[b.files[i]]?.[0] || 'Choose an exhibit'}
                  </button>
                ))}
              </div>
              <Go disabled={b.files.includes(-1)} onClick={advance}>
                Submit evidence
              </Go>
            </div>
            <div className="panel">
              <h3>
                <FileText size={19} />
                Exhibits
              </h3>
              <div className="filing-slot">
                <div aria-live="polite" aria-atomic="true">
                  <small>Active slot · {b.files.filter((v) => v !== -1).length}/3 filed</small>
                  <strong>{slots[active]}</strong>
                </div>
                <button
                  className="mini"
                  aria-label="Review board brief"
                  onClick={() => {
                    brief.current?.scrollIntoView({ block: 'start' })
                    brief.current
                      ?.querySelector<HTMLButtonElement>('[aria-pressed=true]')
                      ?.focus({ preventScroll: true })
                  }}
                >
                  <ArrowUp size={15} /> Brief
                </button>
              </div>
              <div className="choices files exhibits-list">
                {shuffle(
                  exhibits.map((_, i) => i),
                  run.seed,
                ).map((i) => (
                  <button key={i} aria-pressed={b.files.includes(i)} onClick={() => file(i)}>
                    {exhibits[i][0]}
                    <small>{exhibits[i][1]}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
      {round === 1 && (
        <div className="enter">
          <Stage number="02 / 04" title="Design a counterfactual">
            <p>Pick an assignment strategy and reserve enough controls for precision.</p>
          </Stage>
          <div className="workspace">
            <div className="panel">
              <h3>Test plan</h3>
              <div className="choices">
                {designs.map((v, i) => (
                  <button key={i} aria-pressed={b.design === i} onClick={() => change({ design: i })}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div className="panel experiment">
              <h3>Comparison share · {b.share}%</h3>
              <Slider
                label="Comparison share"
                min={5}
                max={50}
                step={5}
                value={b.share}
                change={(share) => change({ share })}
              />
              <div className="split-bar">
                <span className="channel0" style={{ width: b.share + '%' }} />
                <span className="channel1" style={{ width: 100 - b.share + '%' }} />
              </div>
              <p>
                {[
                  'Use unique account offers with no sharing. Compare all assigned customers.',
                  'Randomize many separate regions within matched blocks. Analyze region-level outcomes and watch for spillovers.',
                  'VIPs spent more before the campaign.',
                  'The peak season begins on launch day.',
                ][b.design] || 'Set a strategy to inspect its assumptions.'}
              </p>
              <p>
                {b.share < 25
                  ? 'Small comparison arm. Precision is at risk.'
                  : 'Larger comparison arm. Check power against your target lift before launch.'}
              </p>
              <Go disabled={b.design < 0} onClick={advance}>
                Lock test plan
              </Go>
            </div>
          </div>
        </div>
      )}
      {round === 2 && (
        <div className="enter">
          <Stage number="03 / 04" title="Reallocate $10 million">
            <p>Tune for profit, then drag the stress slider down to −25% to see a downside scenario.</p>
          </Stage>
          <div className="workspace">
            <Mixer mix={b.mix} curves={f.curves} mult={bossUnit} setMix={(mix) => change({ mix })} />
            <div className="panel forecast">
              <span className="eyebrow">Modeled incremental profit</span>
              <strong>{compact(f.expected)}</strong>
              <p>Target {compact(f.best * 0.9)} · 45% margin</p>
              <Bar value={(100 * f.expected) / (f.best * 0.9)} label="Profit target" />
              <h3>
                <ShieldAlert size={19} />
                Stress response by {stress}%
              </h3>
              <Slider
                label="Stress response"
                min={-25}
                max={25}
                step={5}
                value={stress}
                change={(v) => {
                  test(v)
                  if (v === -25) track(true)
                }}
              />
              <p>
                Under this assumption, profit becomes <b>{compact(f.stressed)}</b>. The model may miss
                confounding or changes in the market.
              </p>
              <Go disabled={!tested} onClick={advance}>
                Commit proposed mix
              </Go>
            </div>
          </div>
        </div>
      )}
      {round === 3 && (
        <div className="enter">
          <Stage number="04 / 04" title="Deliver the board recommendation">
            <p>
              Separate last year’s claim from next year’s plan. Bring confidence in the CEO’s claim to 20% or
              less.
            </p>
          </Stage>
          <div className="workspace">
            <div className="panel">
              <h3>Growth statement</h3>
              <div className="choices">
                {stances.map((s, i) => (
                  <button key={i} aria-pressed={b.stance === i} onClick={() => change({ stance: i })}>
                    {s}
                  </button>
                ))}
              </div>
              <h4>Spending decision</h4>
              <div className="choices">
                {policies.map((s, i) => (
                  <button key={i} aria-pressed={b.policy === i} onClick={() => change({ policy: i })}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="panel">
              <h3>
                <BriefcaseBusiness size={20} />
                Board minutes
              </h3>
              <p>
                {[
                  'Our advertising caused all 20% growth.',
                  'Sales grew 20%. The share caused by marketing is uncertain without the counterfactual.',
                  'Our marketing had no effect.',
                ][b.stance] || 'Set your growth statement.'}
              </p>
              <p>
                Under our response assumptions the proposed mix projects {compact(f.expected)} incremental
                profit. With 25% weaker response that becomes{' '}
                {compact(forecast(run.seed, b.mix, -25).stressed)}.
              </p>
              <p>
                {policies[b.policy]}
                {b.policy === 1
                  ? ' using ' + designs[b.design].toLowerCase() + ' with ' + b.share + '% comparison share.'
                  : ''}
              </p>
              <Go disabled={b.policy < 0 || b.stance < 0} onClick={advance}>
                Face the CEO
              </Go>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
