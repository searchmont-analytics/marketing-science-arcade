import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Crown,
  Fingerprint,
  FlaskConical,
  Gamepad2,
  Gavel,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react'
import { games } from '../engine/core'
import { Avatar, Hint } from '../ui'
import { arcade } from './arcade'
import { budgetSlides } from './budget'
import { detectiveSlides } from './detective'
import { labSlides } from './lab'
import { courtSlides } from './court'
import { bossSlides } from './boss'
import type { Slide } from './graphics'

const decks = [budgetSlides, detectiveSlides, labSlides, courtSlides, bossSlides, arcade]
const overview = decks.length - 1
const icons = [BarChart3, Fingerprint, FlaskConical, Gavel, Crown, Gamepad2]
const shortNames = ['Budget', 'Detective', 'Lift Lab', 'Court', 'Final Boss', 'Arcade']
const overviewText = [
  'Pick any game or use Quick Play for a surprise. Try adjusting budgets, auditing journeys, running experiments and mapping evidence.',
  'Earn 70 points to clear a standard level and unlock that game’s bonus cases. Score 90 to clear a bonus. Your best score per level earns XP.',
  'Clear a standard level in each game to unlock the final battle. Score 80 to defeat Max. Replay the same simulation seed to compare strategies.',
  'Use Tab to move, Enter or Space to choose and arrow keys to adjust sliders. All data are simulated. Your progress saves in this browser.',
]
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
function subscribe(listener: () => void) {
  reduced.addEventListener('change', listener)
  return () => reduced.removeEventListener('change', listener)
}
type Mode = 'single' | 'playing' | 'paused'
const demoMs = 4100,
  slideMs = 9800

// Only the small illustrated screen re-renders as the clock ticks. No player inputs or scores are touched.
function Animation({ slide, mode, advance }: { slide: Slide; mode: Mode; advance: () => void }) {
  const still = useSyncExternalStore(subscribe, () => reduced.matches)
  const clock = useRef(0)
  const [elapsed, tick] = useState(0)
  useEffect(() => {
    const limit = mode === 'single' ? demoMs : slideMs
    if (mode === 'paused' || (still && mode === 'single') || clock.current >= limit) return
    let frame: number,
      last = performance.now()
    function animate(now: number) {
      if (!document.hidden) {
        // Background tabs suspend animation frames. Keep the current slide when the player returns.
        clock.current += Math.min(100, Math.max(0, now - last))
        if (!still && clock.current <= demoMs + 100) tick(clock.current)
      }
      last = now
      if (clock.current < limit) frame = requestAnimationFrame(animate)
      else if (mode === 'playing') advance()
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [advance, mode, still])
  return (
    <svg className="demo-screen" aria-hidden="true" focusable="false" viewBox="0 0 360 236">
      {slide.visual(still ? 1 : Math.min(elapsed / demoMs, 1))}
    </svg>
  )
}

function Deck({ game }: { game: number }) {
  const slides = decks[game]
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState<Mode>('single')
  const [take, repeat] = useState(0)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const slide = slides[index],
    last = index === slides.length - 1
  const advance = useCallback(() => {
    if (last) setMode('single')
    else setIndex((i) => i + 1)
  }, [last])
  function show(i: number, play = false) {
    setIndex(i)
    setMode(play ? 'playing' : 'single')
    repeat((r) => r + 1)
  }
  function move(direction: number) {
    show((index + direction + slides.length) % slides.length)
  }
  const Icon = icons[game]
  const playText = mode === 'single' ? 'Play all' : mode === 'paused' ? 'Resume' : 'Pause'
  const MediaIcon = mode === 'playing' ? Pause : Play
  return (
    <section
      className="tour-deck"
      aria-label="Visual walkthrough"
      aria-roledescription="slideshow"
      onTouchStart={(e) => {
        const touch = e.touches[0]
        swipe.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
      }}
      onTouchEnd={(e) => {
        const start = swipe.current
        swipe.current = null
        if (!start) return
        const touch = e.changedTouches[0]
        const dx = touch.clientX - start.x
        if (Math.abs(dx) > 52 && Math.abs(dx) > 2 * Math.abs(touch.clientY - start.y)) move(dx < 0 ? 1 : -1)
      }}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          move(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <div className="tour-film">
        <Animation key={index + '-' + take} slide={slide} mode={mode} advance={advance} />
        <div className="tour-controls">
          <button
            className="watch"
            onClick={() =>
              mode === 'single' ? show(0, true) : setMode(mode === 'playing' ? 'paused' : 'playing')
            }
          >
            <MediaIcon size={15} fill="currentColor" />
            {playText}
          </button>
          <span className="tour-ticks" aria-hidden="true">
            {slides.map((s, i) => (
              <span key={s.title} className={i <= index ? 'filled' : ''}>
                {mode !== 'single' && i === index && (
                  <i
                    key={take}
                    style={{
                      animationDuration: slideMs + 'ms',
                      animationPlayState: mode === 'paused' ? 'paused' : 'running',
                    }}
                  />
                )}
              </span>
            ))}
          </span>
          <button className="replay" aria-label="Replay step" title="Replay step" onClick={() => show(index)}>
            <RotateCcw size={17} />
          </button>
        </div>
      </div>
      <div className="tour-notes">
        <div aria-live="polite" aria-atomic="true">
          <div className="eyebrow">
            <Icon size={16} />
            {games[game]?.name ?? 'Arcade tour'} · Demo {index + 1}/{slides.length}
          </div>
          <h3>{slide.title}</h3>
          <p>{slide.action}</p>
          <div className="tour-tip">
            <Avatar index={game === overview ? 2 : 1} />
            <p>
              <b>{game === overview ? 'Glitch' : 'Dr. Nova'} · </b>
              {slide.lesson}
            </p>
          </div>
        </div>
        <div className="tour-nav">
          <button className="mini" aria-label="Previous step" onClick={() => move(-1)}>
            <ChevronLeft size={19} />
          </button>
          <div className="tour-dots">
            {slides.map((s, i) => (
              <button
                key={s.title}
                aria-current={i === index ? 'step' : undefined}
                aria-label={'Step ' + (i + 1) + '. ' + s.title}
                title={s.title}
                onClick={() => show(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button className="mini tour-next" onClick={() => move(1)}>
            {last ? 'First' : 'Next'}
            {last ? <RotateCcw size={16} /> : <ChevronRight size={18} />}
          </button>
        </div>
      </div>
    </section>
  )
}

function Tour({ game, children }: { game: number; children: ReactNode }) {
  return (
    <div className={'tour theme' + (game === overview ? 4 : game)}>
      <Deck key={game} game={game} />
      <div className="tour-actions">{children}</div>
      <Hint key={'text-' + game} title="Written instructions">
        {(games[game]?.tips ?? overviewText).map((tip, i) => (
          <p key={i}>
            <b>{i + 1}. </b>
            {tip}
          </p>
        ))}
      </Hint>
    </div>
  )
}

export function HowToPlay({ quick, choose }: { quick: () => void; choose: (game: number) => void }) {
  const [game, select] = useState(overview)
  return (
    <>
      <div className="tour-picker" role="group" aria-label="Choose a walkthrough">
        {[overview, 0, 1, 2, 3, 4].map((i) => {
          const Icon = icons[i],
            name = games[i]?.name ?? 'Arcade'
          return (
            <button
              key={i}
              aria-label={name}
              aria-pressed={game === i}
              className={'theme' + (i === overview ? 4 : i)}
              onClick={() => select(i)}
            >
              <Icon size={17} />
              <span>{name}</span>
              <span>{shortNames[i]}</span>
            </button>
          )
        })}
      </div>
      <Tour game={game}>
        {game !== overview && (
          <button className="link" onClick={() => select(overview)}>
            Arcade tour
          </button>
        )}
        {game === overview ? (
          <button className="primary" onClick={quick}>
            <Gamepad2 size={20} />
            Quick Play
          </button>
        ) : (
          <button className="primary" onClick={() => choose(game)}>
            {game === 4 ? 'View final boss' : 'Choose a level'}
            <ArrowRight size={18} />
          </button>
        )}
      </Tour>
    </>
  )
}
export function Tutorial({
  game,
  onStart,
  onSkip,
}: {
  game: number
  onStart: () => void
  onSkip?: () => void
}) {
  return (
    <div className={onSkip ? 'round-tour enter' : ''}>
      <Tour game={game}>
        {onSkip && (
          <button className="link" onClick={onSkip}>
            Skip future tutorials
          </button>
        )}
        <button className="primary" onClick={onStart}>
          {onSkip ? 'Start round' : 'Continue'}
          <ArrowRight size={18} />
        </button>
      </Tour>
    </div>
  )
}
