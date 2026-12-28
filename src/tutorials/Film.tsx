import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Captions, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import type { Slide } from './graphics'
import { narration } from './narration'

export type TourAudio = {
  voice: boolean | null
  captions: boolean
  setVoice: (enabled: boolean) => void
  setCaptions: (enabled: boolean) => void
  covered?: boolean
}

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
function subscribeMotion(listener: () => void) {
  reduced.addEventListener('change', listener)
  return () => reduced.removeEventListener('change', listener)
}
function subscribeVisibility(listener: () => void) {
  document.addEventListener('visibilitychange', listener)
  return () => document.removeEventListener('visibilitychange', listener)
}

type FilmProps = {
  slides: Slide[]
  index: number
  take: number
  all: boolean
  audio: TourAudio
  show: (index: number, all?: boolean) => void
  advance: () => void
}

export function speakerName(slide: Slide) {
  return narration[slide.voice].speaker === 1 ? 'Dr. Nova' : 'Glitch'
}

const demoSeconds = 4.1
const silentSeconds = 9.8
const gap = 0.55

// Keep one media element for the whole tour, including transitions on mobile.
// Only the film ticks. The notes, navigation, live round and scores stay independent.
export function Film({ slides, index, take, all, audio, show, advance }: FilmProps) {
  const slide = slides[index]
  const clip = narration[slide.voice]
  const { voice, captions, covered } = audio
  const still = useSyncExternalStore(subscribeMotion, () => reduced.matches)
  const hidden = useSyncExternalStore(subscribeVisibility, () => document.hidden)
  const media = useRef<HTMLAudioElement>(null)
  const [paused, pause] = useState(false)
  const [failed, fail] = useState(false)
  const [elapsed, tick] = useState(0)
  const clock = useRef(0)
  // Muting partway through a line keeps the diagram at its current position.
  const [keepTiming, setKeepTiming] = useState(false)
  const timed = !!voice || captions || keepTiming
  const duration = timed ? clip.duration : all ? silentSeconds : demoSeconds
  const done = elapsed >= duration
  const stopped = paused || hidden || covered

  useLayoutEffect(() => {
    const player = media.current!
    clock.current = 0
    tick(0)
    pause(false)
    fail(false)
    setKeepTiming(!!voice || captions)
    return () => {
      player.pause()
      if (player.hasAttribute('src')) {
        player.removeAttribute('src')
        player.load()
      }
    }
  }, [clip, take])

  // Preferences can also change from the profile over a paused round introduction.
  useLayoutEffect(() => {
    if (voice || captions) setKeepTiming(true)
  }, [voice, captions])

  useLayoutEffect(() => {
    const player = media.current!
    if (stopped || clock.current >= duration + (all ? gap : 0)) return
    let active = true
    let frame: number
    let last = performance.now()
    let stalled = 0
    let speaking = !!voice && !failed && !player.ended
    function fallback() {
      if (!active || !speaking) return
      speaking = false
      player.pause()
      fail(true)
    }
    if (speaking) {
      if (!player.hasAttribute('src')) player.src = clip.src
      player.addEventListener('error', fallback)
      player.play().catch(fallback)
    }
    function animate(now: number) {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000))
      last = now
      if (speaking && !player.ended) {
        // The sound is the clock. Buffering, pausing and resuming never run ahead of it.
        stalled = player.currentTime === clock.current ? stalled + dt : 0
        clock.current = player.currentTime
        if (stalled >= 4) fallback()
      } else {
        if (speaking) clock.current = Math.max(clock.current, duration)
        clock.current += dt
      }
      tick(Math.floor(clock.current * 30) / 30)
      if ((!speaking || player.ended) && clock.current >= duration + (all ? gap : 0)) {
        tick(duration)
        if (all) advance()
        return
      }
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => {
      active = false
      player.removeEventListener('error', fallback)
      cancelAnimationFrame(frame)
      player.pause()
    }
  }, [clip, take, duration, all, advance, stopped, voice, failed])

  function startAll() {
    if (voice === null) audio.setVoice(true)
    show(0, true)
  }
  function toggleVoice() {
    if (voice && !failed) audio.setVoice(false)
    else {
      audio.setVoice(true)
      show(index, all)
    }
  }
  function toggleCaptions() {
    audio.setCaptions(!captions)
    if (!captions && !voice && !timed) show(index, all)
  }
  const moving = timed
    ? (elapsed - clip.motionStart) / (clip.motionEnd - clip.motionStart)
    : elapsed / demoSeconds
  const position = still ? 1 : Math.max(0, Math.min(moving, 1))
  const diagram = useMemo(() => slide.visual(position), [position, slide])
  const cue = clip.captions.filter(([time]) => time <= elapsed).at(-1) ?? clip.captions[0]
  const MediaIcon = all && !paused ? Pause : Play
  const VoiceIcon = voice === false || failed ? VolumeX : Volume2
  const talking = voice && !failed && !stopped && !done && elapsed > 0
  const pauseText = paused ? 'Resume' : 'Pause'
  const voiceText = failed ? 'Retry voice' : voice ? 'Mute voice' : 'Listen'
  return (
    <div className="tour-film">
      <audio ref={media} preload="none" />
      <svg className="demo-screen" aria-hidden="true" focusable="false" viewBox="0 0 360 236">
        {diagram}
      </svg>
      {(captions || failed) && (
        <div className="tour-caption">
          <span>
            <b>{speakerName(slide)} · </b>
            {cue[1]}
          </span>
        </div>
      )}
      {failed && (
        <div role="status" className="tour-fallback">
          Voice unavailable. Showing captions.
        </div>
      )}
      <div className="tour-ticks" aria-hidden="true">
        {slides.map((s, i) => (
          <span key={s.title} className={i <= index ? 'filled' : ''}>
            {i === index && !still && (
              <i style={{ transform: 'scaleX(' + Math.max(0, 1 - elapsed / duration) + ')' }} />
            )}
          </span>
        ))}
      </div>
      <div className="tour-controls">
        <button
          className="watch"
          title={!all && voice !== false ? 'Play all with narration' : undefined}
          onClick={() => (all ? pause(!paused) : startAll())}
        >
          <MediaIcon size={15} fill="currentColor" />
          {all ? pauseText : 'Play all'}
        </button>
        <button
          className={talking ? 'listen talking' : 'listen'}
          aria-label={voiceText}
          title={voiceText + ' · ' + speakerName(slide)}
          onClick={toggleVoice}
        >
          {talking && !still ? (
            <span className="talk-wave" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          ) : (
            <VoiceIcon size={18} />
          )}
          {failed ? 'Retry' : voice ? 'Mute' : 'Listen'}
        </button>
        {!all && timed && !done && (
          <button aria-label={pauseText} title={pauseText} onClick={() => pause(!paused)}>
            {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
          </button>
        )}
        <button aria-pressed={captions} aria-label="Captions" title="Captions" onClick={toggleCaptions}>
          <Captions size={20} />
        </button>
        <button className="replay" aria-label="Replay step" title="Replay step" onClick={() => show(index)}>
          <RotateCcw size={17} />
        </button>
      </div>
    </div>
  )
}
