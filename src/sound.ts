// Short synthesized interface effects. The audio context is only opened by a user gesture.
let ctx: AudioContext | undefined
let enabled = false
export function setAudio(value: boolean) {
  enabled = value
}
export function fx(kind: 'tap' | 'stamp' | 'win' | 'lose' | 'reveal' = 'tap') {
  if (!enabled || !window.AudioContext) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const [from, to, duration] = {
      tap: [510, 710, 0.055],
      stamp: [160, 46, 0.17],
      win: [450, 1540, 0.34],
      lose: [290, 70, 0.33],
      reveal: [280, 850, 0.15],
    }[kind]
    const tone = ctx.createOscillator(),
      gain = ctx.createGain(),
      now = ctx.currentTime
    tone.type = kind === 'stamp' ? 'triangle' : 'square'
    tone.frequency.setValueAtTime(from, now)
    tone.frequency.exponentialRampToValueAtTime(to, now + duration)
    gain.gain.setValueAtTime(0.04, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    tone.connect(gain).connect(ctx.destination)
    tone.start()
    tone.stop(now + duration)
  } catch {
    /* Gameplay also works with audio blocked. */
  }
}
