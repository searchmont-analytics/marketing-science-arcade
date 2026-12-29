import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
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
import { Film, speakerName, type TourAudio } from './Film'
import { narration } from './narration'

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
function Deck({ game, audio }: { game: number; audio: TourAudio }) {
  const slides = decks[game]
  const [index, setIndex] = useState(0)
  const [all, playAll] = useState(false)
  const [take, repeat] = useState(0)
  const deck = useRef<HTMLElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const slide = slides[index],
    last = index === slides.length - 1
  const advance = useCallback(() => {
    if (last) playAll(false)
    else setIndex((i) => i + 1)
  }, [last])
  function show(i: number, play = false) {
    setIndex(i)
    playAll(play)
    repeat((r) => r + 1)
  }
  // Reveal the player on entry and on manual navigation. Auto-play should
  // leave someone reading the notes or transcript in place.
  useLayoutEffect(() => {
    function reveal() {
      const node = deck.current
      if (!node) return
      const dialog = node.closest('dialog')
      const bounds = dialog?.getBoundingClientRect()
      const heading = dialog?.querySelector('.modal-top')
      const top =
        heading && getComputedStyle(heading).position === 'sticky'
          ? heading.getBoundingClientRect().bottom
          : (bounds?.top ?? 0)
      const film = node.querySelector('.tour-film')!
      const nav = node.querySelector('.tour-nav')!
      const end = Math.max(
        film.getBoundingClientRect().bottom,
        getComputedStyle(nav).order === '-1' ? nav.getBoundingClientRect().bottom : 0,
      )
      const offset = node.getBoundingClientRect().top - top - 8
      const overflow = end + 8 - (bounds?.bottom ?? window.innerHeight)
      if (offset >= 0 && overflow <= 0) return
      if (dialog) dialog.scrollTop += offset
      else window.scrollBy(0, Math.min(offset, Math.max(0, overflow)))
    }
    // Wait for showModal() or the round's initial scroll reset on mount.
    if (take) return reveal()
    const frame = requestAnimationFrame(reveal)
    return () => cancelAnimationFrame(frame)
  }, [take, audio.captions])
  function move(direction: number) {
    show((index + direction + slides.length) % slides.length)
  }
  const Icon = icons[game]
  return (
    <section
      ref={deck}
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
      <Film slides={slides} index={index} take={take} all={all} audio={audio} show={show} advance={advance} />
      <div className="tour-notes">
        <div aria-live="polite" aria-atomic="true">
          <div className="eyebrow">
            <Icon size={16} />
            {games[game]?.name ?? 'Arcade tour'} · Demo {index + 1}/{slides.length}
          </div>
          <h3>{slide.title}</h3>
          <p>{slide.action}</p>
          <div className="tour-tip">
            <Avatar index={narration[slide.voice].speaker} />
            <p>
              <b>{speakerName(slide)} · </b>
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

function Tour({ game, audio, children }: { game: number; audio: TourAudio; children: ReactNode }) {
  return (
    <div className={'tour theme' + (game === overview ? 4 : game)}>
      <Deck key={game} game={game} audio={audio} />
      <div className="tour-actions">{children}</div>
      <Hint key={'text-' + game} title="Written instructions">
        {(games[game]?.tips ?? overviewText).map((tip, i) => (
          <p key={i}>
            <b>{i + 1}. </b>
            {tip}
          </p>
        ))}
        <details className="tour-transcript">
          <summary>Voice transcript</summary>
          {decks[game].map((slide, i) => (
            <p key={slide.voice}>
              <b>
                {i + 1}. {speakerName(slide)} ·{' '}
              </b>
              {narration[slide.voice].captions.map(([, line]) => line).join(' ')}
            </p>
          ))}
        </details>
      </Hint>
    </div>
  )
}

export function HowToPlay({
  quick,
  choose,
  audio,
}: {
  audio: TourAudio
  quick: () => void
  choose: (game: number) => void
}) {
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
      <Tour game={game} audio={audio}>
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
  audio,
  onStart,
  onSkip,
}: {
  game: number
  audio: TourAudio
  onStart: () => void
  onSkip?: () => void
}) {
  const tour = (
    <Tour game={game} audio={audio}>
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
  )
  return onSkip ? <div className="round-tour enter">{tour}</div> : tour
}
