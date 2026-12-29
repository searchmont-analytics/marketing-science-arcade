import { useLayoutEffect, useRef, useState } from 'react'
import { Check, Eye, Flag, Footprints, ScanSearch } from 'lucide-react'
import { usd, type PlayProps } from '../engine/core'
import { allocate, detectiveResult, journeys, receipt, rules } from '../engine/attribution'
import { Go, Stage, Voice } from '../ui'
import { fx } from '../sound'

export default function Detective({ run, finish }: PlayProps) {
  const { level, seed } = run,
    { brief, events } = journeys[level]
  const { times, value, buyer } = receipt(level, seed)
  const [kept, setKept] = useState(events.map((_, i) => i))
  const [active, setActive] = useState(0),
    [seen, setSeen] = useState([0])
  const [flag, setFlag] = useState(-1),
    [rule, setRule] = useState(2)
  const weights = allocate(kept.length, rule),
    cents = allocate(kept.length, rule, value * 100)
  const audited = seen.length === events.length
  const currentEvent = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // Collapsing the previous clue can pull the next one above the viewport.
    if (seen.length > 1) currentEvent.current?.scrollIntoView({ block: 'nearest' })
  }, [active, seen.length])
  function inspect(i: number) {
    setActive(i)
    fx('reveal')
    if (!seen.includes(i)) setSeen([...seen, i])
  }
  return (
    <div className="enter">
      <Stage number={'FILE #' + buyer} title={'Follow the ' + usd(value) + ' order'}>
        <p>{brief}</p>
      </Stage>
      <div className="workspace investigator">
        <div className="panel">
          <div className="apart">
            <h3>
              <Footprints size={20} />
              Event trail
            </h3>
            <span className="eyebrow">
              {seen.length}/{events.length} seen
            </span>
          </div>
          <p>
            Open each event. Remove ineligible touches and flag the biggest blind spot in a claim that ads
            caused the sale.
          </p>
          <div className="timeline">
            {events.map(([name, clue], i) => (
              <div
                className={'event ' + (i === active ? 'active' : '')}
                key={name}
                ref={i === active ? currentEvent : null}
              >
                <button aria-expanded={active === i} onClick={() => inspect(i)}>
                  <b>{seen.includes(i) ? <Eye size={15} /> : i + 1}</b>
                  <span className={!kept.includes(i) ? 'strike' : ''}>{name}</span>
                  {i === flag && <Flag size={17} fill="currentColor" />}
                  <small>+{times[i]}h</small>
                </button>
                {active === i && (
                  <div className="clue enter">
                    <p>{clue}</p>
                    <div className="row wrap">
                      <button
                        className="mini"
                        aria-pressed={kept.includes(i)}
                        onClick={() =>
                          setKept(
                            kept.includes(i)
                              ? kept.filter((k) => k !== i)
                              : [...kept, i].sort((a, b) => a - b),
                          )
                        }
                      >
                        {kept.includes(i) ? 'Remove from credit' : 'Restore credit'}
                      </button>
                      <button
                        className="mini"
                        aria-pressed={flag === i}
                        onClick={() => setFlag(flag === i ? -1 : i)}
                      >
                        <Flag size={14} />
                        {flag === i ? 'Flagged' : 'Flag blind spot'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="stack">
          <div className="panel credit">
            <h3>
              <ScanSearch size={20} />
              Credit ledger
            </h3>
            <p>Switch rules to see where one conversion goes.</p>
            <div className="segmented">
              {rules.map((name, i) => (
                <button key={i} aria-pressed={rule === i} onClick={() => setRule(i)}>
                  {name}
                </button>
              ))}
            </div>
            {!kept.length ? (
              <p role="alert">Restore at least one touch to divide the order.</p>
            ) : (
              <div aria-live="polite">
                <div className="split-bar">
                  {kept.map((k, i) => (
                    <span key={k} className={'channel' + k} style={{ width: weights[i] + '%' }} />
                  ))}
                </div>
                {kept.map((k, i) => (
                  <div className={'credit-line channel' + k} key={k}>
                    <i />
                    {events[k][0]} <b>{weights[i]}%</b>
                    <span>${(cents[i] / 100).toFixed(2)}</span>
                  </div>
                ))}
                <div className="apart total">
                  <b>Total credit</b>
                  <b>100% · {usd(value)}</b>
                </div>
              </div>
            )}
            <p>
              {flag >= 0 ? (
                <>
                  <Flag size={14} /> {events[flag][0]} flagged
                </>
              ) : (
                'Flag one event to challenge the causal claim.'
              )}
            </p>
            <Go
              disabled={!kept.length || !audited || flag < 0}
              onClick={() => finish(detectiveResult(level, seed, kept, rule, flag))}
            >
              {!audited ? 'Inspect all events' : flag < 0 ? 'Find a blind spot' : 'File case report'}
            </Go>
          </div>
          <Voice index={1}>
            <Check size={15} /> The order value stays put. Credit describes the tracked path. Could this
            customer have bought anyway?
          </Voice>
        </div>
      </div>
    </div>
  )
}
