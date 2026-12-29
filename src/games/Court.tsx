import { useState } from 'react'
import { ArrowRight, Files, Gavel, Network, X } from 'lucide-react'
import { shuffle, type PlayProps } from '../engine/core'
import { courtResult, trial, verdicts } from '../engine/court'
import { Go, Stage, Voice } from '../ui'
import { fx } from '../sound'

export default function Court({ run, finish }: PlayProps) {
  const t = trial(run.level, run.seed)
  const locations = shuffle(
    [
      [24, 77],
      [76, 77],
      [50, 20],
    ],
    run.seed,
  )
  const [open, setOpen] = useState<number[]>([])
  const [from, setFrom] = useState<number>()
  const [links, setLinks] = useState<string[]>([])
  const [verdict, stamp] = useState(-1),
    [order, request] = useState(-1)
  const [ruling, setRuling] = useState(false)
  function connect(to: number) {
    if (from === undefined) {
      setFrom(to)
      return
    }
    const key = String(from) + to
    if (from !== to && !links.includes(key)) {
      setLinks([...links.filter((k) => k !== String(to) + from), key])
      fx('stamp')
    }
    setFrom(undefined)
  }
  return (
    <div className="enter">
      <Stage number={ruling ? '02 / 02' : '01 / 02'} title="Claim on trial">
        <p>“{t.claim}”</p>
      </Stage>
      <div className="workspace">
        <div className="panel">
          <h3>
            <Files size={19} />
            Exhibits · {open.length}/3
          </h3>
          <div className="exhibits">
            {t.evidence.map((clue, i) =>
              open.includes(i) ? (
                <div className="reveal enter" key={i}>
                  <span className="eyebrow">Exhibit {'ABC'[i]}</span>
                  {clue}
                </div>
              ) : (
                <button
                  key={i}
                  onClick={() => {
                    fx('reveal')
                    setOpen([...open, i])
                  }}
                >
                  Unseal exhibit {'ABC'[i]}
                  <Files size={17} />
                </button>
              ),
            )}
          </div>
          {ruling ? (
            <>
              <h4>Your theory</h4>
              {links.map((l) => (
                <p key={l}>
                  {t.nodes[+l[0]]} → {t.nodes[+l[1]]}
                </p>
              ))}
              <button className="mini" onClick={() => setRuling(false)}>
                Edit evidence map
              </button>
            </>
          ) : (
            <Voice index={1}>
              Map two supported arrows. Don’t add a link just because the CEO says it’s there.
            </Voice>
          )}
        </div>
        {!ruling ? (
          <div className="panel">
            <h3>
              <Network size={19} />
              Evidence map
            </h3>
            <p aria-live="polite">
              {from === undefined
                ? 'Tap a cause, then its effect. Select a link below to erase it.'
                : 'What does ' + t.nodes[from].toLowerCase() + ' affect? Tap it again to cancel.'}
            </p>
            <div className="graph">
              <svg aria-hidden="true">
                <defs>
                  <marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
                    <path d="M0 0L6 3L0 6Z" fill="currentColor" />
                  </marker>
                </defs>
                {links.map((key) => {
                  const [x, y] = locations[+key[0]],
                    [u, v] = locations[+key[1]]
                  const stop = y === v ? 0.4 : 0.265
                  return (
                    <line
                      key={key}
                      x1={x + '%'}
                      y1={y + '%'}
                      x2={u + (x - u) * stop + '%'}
                      y2={v + (y - v) * stop + '%'}
                      pathLength={100}
                      stroke="currentColor"
                      strokeWidth="3"
                      markerEnd="url(#tip)"
                    />
                  )
                })}
              </svg>
              {t.nodes.map((n, i) => (
                <button
                  key={i}
                  style={{ left: locations[i][0] + '%', top: locations[i][1] + '%' }}
                  aria-pressed={from === i}
                  onClick={() => connect(i)}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="link-list">
              {links.map((l) => (
                <button key={l} onClick={() => setLinks(links.filter((k) => k !== l))}>
                  <span>{t.nodes[+l[0]]}</span>
                  <ArrowRight size={15} />
                  <span>{t.nodes[+l[1]]}</span>
                  <X size={16} />
                </button>
              ))}
            </div>
            <Go
              disabled={open.length < 3 || links.length < 1}
              onClick={() => {
                setRuling(true)
                window.scrollTo(0, 0)
              }}
            >
              {open.length < 3 ? 'Unseal all exhibits' : 'Prepare ruling'}
            </Go>
          </div>
        ) : (
          <div className="panel enter">
            <h3>
              <Gavel size={19} />
              Stamp your verdict
            </h3>
            <div className="choices stamps">
              {verdicts.map((v, i) => (
                <button
                  key={i}
                  aria-pressed={i === verdict}
                  onClick={() => {
                    fx('stamp')
                    stamp(i)
                  }}
                >
                  <b>{v}</b>
                  <small>
                    {
                      [
                        'Credible under stated assumptions',
                        'Evidence doesn’t settle this effect',
                        'A specific bias distorts the comparison',
                      ][i]
                    }
                  </small>
                </button>
              ))}
            </div>
            <h4>Order stronger evidence</h4>
            <div className="choices">
              {t.orders.map((v, i) => (
                <button key={i} aria-pressed={i === order} onClick={() => request(i)}>
                  {v}
                </button>
              ))}
            </div>
            <Go
              disabled={order < 0 || verdict < 0}
              onClick={() => finish(courtResult(t, links, verdict, order))}
            >
              Deliver verdict
            </Go>
          </div>
        )}
      </div>
    </div>
  )
}
