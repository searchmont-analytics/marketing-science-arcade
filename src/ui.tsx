import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Dices,
  LockKeyhole,
  RotateCcw,
  X,
  BookOpen,
  Trophy,
  Star,
  Lightbulb,
  Zap,
} from 'lucide-react'
import { games, goal, levelName, score, type Run, type Result } from './engine/core'
import { badges, type Progress } from './engine/progress'
import { fx } from './sound'

export const names = ['Max Sterling · CEO', 'Dr. Nova · Scientist', 'Glitch · Data gremlin']
export function Avatar({ index }: { index: number }) {
  return <span className={'avatar cast' + index} aria-hidden="true" />
}
export function Voice({ index, children }: { index: number; children: ReactNode }) {
  return (
    <div className="voice">
      <Avatar index={index} />
      <div>
        <strong>{names[index]}</strong>
        <p>{children}</p>
      </div>
    </div>
  )
}
export function Dialog({
  title,
  children,
  close,
  game = 4,
}: {
  title: string
  children: ReactNode
  close: () => void
  game?: number
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    document.body.classList.add('modal-open')
    return () => {
      node.close()
      document.body.classList.remove('modal-open')
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={'theme' + game}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-wrap">
        <div className="modal-top">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-btn" onClick={close} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Bar({ value, label }: { value: number; label?: string }) {
  return (
    <div
      className="meter"
      role="meter"
      aria-label={label || 'Progress'}
      aria-valuenow={Math.round(Math.min(100, Math.max(0, value)))}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <i style={{ width: Math.min(100, Math.max(0, value)) + '%' }} />
    </div>
  )
}
export function LaunchMeter({ value }: { value: number }) {
  return (
    <div className={'launch-meter ' + (value >= 100 ? 'boost' : '')}>
      <Bar label="Profit target" value={value} />
      <div className="rocket" aria-hidden="true" style={{ left: Math.max(2, Math.min(value, 98)) + '%' }}>
        <svg viewBox="0 0 30 19" width="41" shapeRendering="crispEdges">
          <path fill="#ff743d" d="M13 6H9V4H6V1h7v2h3v3zm0 7H9v2H6v3h7v-2h3v-3z" />
          <path fill="#fff9e4" d="M10 5h12v2h4v5h-4v2H10z" />
          <path fill="#ff5358" d="M22 5h2v2h3v1h2v3h-2v1h-3v2h-2z" />
          <path fill="#2761a0" d="M15 6h6v7h-6z" />
          <path fill="#63fff0" d="M16 7h4v4h-4z" />
          <path fill="#ff9d32" className="fire" d="M9 6H5v2H1v3h4v2h4z" />
        </svg>
      </div>
    </div>
  )
}
export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  change,
  unit,
}: {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  change: (v: number) => void
  unit?: string
}) {
  return (
    <input
      type="range"
      aria-label={label}
      aria-valuetext={unit}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      value={value}
      onChange={(e) => change(+e.target.value)}
      style={{ '--pos': (100 * (value - min)) / (max - min || 1) + '%' } as CSSProperties}
    />
  )
}
export function Switch({
  value,
  action,
  children,
}: {
  value: boolean
  action: () => void
  children: ReactNode
}) {
  return (
    <button className="switch" role="switch" aria-checked={value} onClick={action}>
      <span>{children}</span>
      <i />
    </button>
  )
}
export function Hint({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="hint">
      <summary>
        <Lightbulb size={17} />
        {title}
        <ChevronDown size={17} />
      </summary>
      <div>{children}</div>
    </details>
  )
}
export function Go({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <button
      className="primary go"
      disabled={disabled}
      onClick={() => {
        fx('stamp')
        onClick()
      }}
    >
      {children}
      <ArrowRight size={19} />
    </button>
  )
}
export function Stage({ number, title, children }: { number: string; title: string; children?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
  }, [number])
  return (
    <div className="stage">
      <span className="eyebrow">{number}</span>
      <h2 tabIndex={-1} ref={ref}>
        {title}
      </h2>
      {children}
    </div>
  )
}
export function Stats({ data }: { data: [string, string][] }) {
  return (
    <div className="stats">
      {data.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}
export function Tutorial({ run, onStart, onSkip }: { run: Run; onStart: () => void; onSkip: () => void }) {
  const game = games[run.game]
  return (
    <section className="tutorial panel enter">
      <div className="intro-art">
        {run.game === 4 ? <Avatar index={0} /> : <div className={'cover art' + run.game} />}
        <Voice index={[0, 2, 1, 0, 0][run.game]}>{game.intro}</Voice>
      </div>
      <div className="intro-steps">
        <span className="eyebrow">How to play</span>
        <h2>{game.levels[run.level]}</h2>
        {game.tips.map((tip, i) => (
          <p key={i}>
            <b>{i + 1}</b>
            {tip}
          </p>
        ))}
        <div className="row wrap">
          <button className="primary" onClick={onStart}>
            Start round <ArrowRight size={18} />
          </button>
          <button className="link" onClick={onSkip}>
            Skip future tutorials
          </button>
        </div>
      </div>
    </section>
  )
}
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 44 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 193) % 101) + '%',
            animationDelay: (i % 7) * 0.11 + 's',
            background: ['#ffd359', '#55f9ca', '#c17aff', '#ff6b9a'][i % 4],
          }}
        />
      ))}
    </div>
  )
}
export function Debrief({
  run,
  result,
  earned,
  awards,
  next,
  retry,
  exit,
  nextLabel,
}: {
  run: Run
  result: Result
  earned: number
  awards: string[]
  next: () => void
  retry: (same: boolean) => void
  exit: () => void
  nextLabel: string
}) {
  const points = score(result),
    won = points >= goal(run)
  return (
    <div className="debrief enter">
      {won && <Confetti />}
      <div className="summary panel">
        <span className="eyebrow">{levelName(run.game, run.level)}</span>
        <h2 aria-live="polite">
          {won ? (run.game === 4 ? 'CEO defeated!' : 'Level cleared!') : 'Try again!'}
        </h2>
        <div className="score-dial" style={{ '--score': points + '%' } as CSSProperties}>
          <div>
            <b>{points}</b>
            <small>of 100</small>
          </div>
        </div>
        <p className="row center">
          <Zap size={17} fill="currentColor" />+{earned} XP <span>· Target {goal(run)}</span>
        </p>
        {awards.map((name) => (
          <div key={name} className="award">
            <Trophy size={17} /> {name} unlocked
          </div>
        ))}
        {won && (
          <button className="primary" onClick={next}>
            {nextLabel}
            <ArrowRight size={17} />
          </button>
        )}
        <button className={won ? 'secondary' : 'primary'} onClick={() => retry(false)}>
          <Dices size={18} />
          New seed
        </button>
        <button className="secondary" onClick={() => retry(true)}>
          <RotateCcw size={17} />
          Replay seed {run.seed}
        </button>
        <button className="link" onClick={exit}>
          Return to arcade
        </button>
      </div>
      <div className="feedback">
        <Voice index={won ? (run.game === 4 ? 0 : 1) : 2}>
          {won
            ? run.game === 4
              ? 'Fine. I’ll take “obviously” out of the annual report. You’re our new Chief Science Officer.'
              : points === 100
                ? 'Flawless. Even Glitch couldn’t find a loophole.'
                : [
                    'Max asked for a bigger graph. You gave him a better reason to spend.',
                    'Case filed. The teams can stop fighting over that one receipt.',
                    'The lab survived! Now we can talk about what might work outside it.',
                    'Court adjourned. Max has agreed to stop calling every upward line a witness.',
                  ][run.game]
            : [
                'Try balancing the next-dollar returns. I’ve been hoarding budget in the wrong channels.',
                'Check who belongs on that timeline. I’ve seen cleaner receipts come out of a washing machine.',
                'A huge sample can still be a huge mess. Check your design and the interval.',
                'I object! Mostly because it’s fun to shout. Follow the arrows and check your ruling.',
                'Max is printing victory T-shirts. Rebuild your brief and check the downside.',
              ][run.game]}
        </Voice>
        {run.game === 4 && (
          <div className="panel last-hp">
            <div className="apart">
              <strong>CEO confidence left</strong>
              <b>{100 - points}%</b>
            </div>
            <Bar value={100 - points} label="Remaining CEO confidence" />
          </div>
        )}
        <Stats data={result.stats} />
        <div className="panel lesson">
          <h3>
            <BookOpen size={19} />
            What you learned
          </h3>
          <p>{result.lesson}</p>
          <h4>Simulated ground truth</h4>
          <p>{result.truth}</p>
        </div>
        <div className="panel breakdown">
          <h3>Score breakdown</h3>
          {result.parts.map((p) => (
            <div key={p.name}>
              <div className="apart">
                <strong>{p.name}</strong>
                <b>
                  {p.earned} / {p.max}
                </b>
              </div>
              <Bar value={(100 * p.earned) / p.max} label={p.name} />
              <p>{p.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
export function BadgeGrid({ progress }: { progress: Progress }) {
  return (
    <div className="badge-grid">
      {badges(progress).map(([name, desc, won], i) => {
        const Icon = won ? (i < 4 ? Check : i === 5 ? Star : Trophy) : LockKeyhole
        return (
          <div className={'badge ' + (won ? 'earned ' : '') + 'theme' + (i < 4 ? i : 4)} key={name}>
            <Icon size={22} />
            <div>
              <strong>{name}</strong>
              <small>{desc}</small>
            </div>
          </div>
        )
      })}
    </div>
  )
}
