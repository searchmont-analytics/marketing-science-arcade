import { describe, expect, it } from 'vitest'
import { games, random, score, sum } from '../src/engine/core'
import {
  budgetResult,
  equal,
  incremental,
  ledger,
  marginal,
  market,
  moveCash,
  optimum,
  profit,
  response,
} from '../src/engine/budget'
import { allocate, detectiveResult, journeys, receipt } from '../src/engine/attribution'
import { defaultDesign, experiment, labResult, lift, plan } from '../src/engine/lab'
import { courtResult, trial } from '../src/engine/court'
import { bossResult, forecast } from '../src/engine/boss'
import {
  badges,
  canPlay,
  cleared,
  emptyProgress,
  loadProgress,
  rank,
  saveRun,
  xp,
} from '../src/engine/progress'

const seed = 41239
describe('Seeded data', () => {
  it('repeats streams exactly, including a seed of zero', () => {
    const a = random(0),
      b = random(0),
      c = random(100)
    for (let k = 0; k < 500; k++) {
      const draw = a()
      expect(draw).toBe(b())
      expect(draw).not.toBe(c())
    }
    expect(receipt(2, seed)).toEqual(receipt(2, seed))
    expect(trial(1, 4)).toEqual(trial(1, 4))
  })
})
describe('Media mix', () => {
  it('conserves 100 whole blocks and never moves pinned channels', () => {
    const rng = random(14)
    let mix = equal
    for (let i = 0; i < 500; i++) {
      const index = Math.floor(rng() * 5),
        pins = i % 2 ? [0, 3] : [2]
      const next = moveCash(mix, index, rng() * 160 - 20, pins)
      expect(sum(next)).toBe(100)
      expect(next.every((v) => v >= 0 && Number.isInteger(v))).toBe(true)
      pins.forEach((p) => expect(next[p]).toBe(mix[p]))
      mix = next
    }
    expect(moveCash(equal, 4, 100, [0, 1, 2, 3])).toEqual(equal)
  })
  it('carries past effects into both outcomes, and has diminishing marginal returns', () => {
    const m = market(2, seed)
    expect(m.residual).toBeGreaterThan(0)
    expect(incremental(m.curves, [0, 0, 0, 0, 0])).toBe(0)
    for (const c of m.curves) {
      expect(marginal(c, 5)).toBeGreaterThan(marginal(c, 6))
      expect(response(c, 5)).toBeLessThan(response({ ...c, carry: 0 }, 5))
    }
    const x = ledger(m, equal)
    expect(x.observed).toBeCloseTo(x.expected + x.actual + m.noise)
    expect(sum(x.entries.map((e) => e[1]))).toBeCloseTo(x.observed)
  })
  it.each([0, 1, 2, 3])(
    'has attainable profit and a meaningful penalty for bad decisions in level %i',
    (level) => {
      for (let k = 0; k < 10; k++) {
        const m = market(level, seed + k),
          mix = optimum(m.curves, true)
        expect(profit(m.curves, mix, true)).toBeGreaterThanOrEqual(profit(m.curves, equal, true))
        const entries = ledger(m, mix).entries
        const picked = entries.flatMap((e, i) => (e[2] ? [i] : []))
        expect(score(budgetResult(level, m, mix, picked))).toBe(100)
        expect(score(budgetResult(level, m, [0, 0, 0, 100, 0], []))).toBeLessThan(70)
      }
    },
  )
})
describe('Attribution', () => {
  it('conserves percentage points and cents under all rules', () => {
    for (let n = 1; n <= 40; n++)
      for (let r = 0; r < 4; r++)
        for (const total of [100, 19999]) {
          const shares = allocate(n, r, total)
          expect(sum(shares)).toBe(total)
          expect(shares.every((x) => x >= 0)).toBe(true)
        }
    expect(allocate(4, 0)).toEqual([100, 0, 0, 0])
    expect(allocate(4, 1)).toEqual([0, 0, 0, 100])
    expect(allocate(3, 2)).toEqual([34, 33, 33])
    expect(allocate(2, 3)).toEqual([50, 50])
    expect(allocate(4, 3)).toEqual([40, 10, 10, 40])
    expect(allocate(0, 1)).toEqual([])
  })
  it('ties success to audit, brief and blind spot', () => {
    journeys.forEach((j, l) => {
      const kept = j.events.flatMap((e, i) => (e[2] ? [i] : []))
      expect(
        score(
          detectiveResult(
            l,
            seed,
            kept,
            j.rule,
            j.events.findIndex((e) => e[3]),
          ),
        ),
      ).toBe(100)
      expect(score(detectiveResult(l, seed, [0], (j.rule + 1) % 4, -1))).toBeLessThan(70)
    })
  })
})
describe('Incrementality', () => {
  it('separates percentage points, relative change, and interval uncertainty', () => {
    const r = lift(120, 1000, 100, 1000)
    expect(r.diff).toBeCloseTo(0.02)
    expect(r.relative).toBeCloseTo(0.2)
    const width = 1.96 * Math.sqrt((0.12 * 0.88) / 1000 + (0.1 * 0.9) / 1000)
    expect(r.lo).toBeCloseTo(0.02 - width)
    expect(r.hi).toBeCloseTo(0.02 + width)
    expect(r.lo).toBeLessThan(0)
    expect(lift(1, 20, 0, 20).relative).toBeNull()
    expect(lift(1, 20, 0, 20).weak).toBe(true)
    expect(() => lift(0, 0, 1, 10)).toThrow()
  })
  it('replays samples and produces inconclusive results despite real lift', () => {
    const d = defaultDesign(0)
    const samples = Array.from({ length: 30 }, (_, i) => experiment(d, 0, i))
    expect(samples.some((x) => x.lo <= 0 && x.hi >= 0 && x.effect > 0 && x.action === 0)).toBe(true)
    expect(experiment(d, 0, 2)).toEqual(samples[2])
    expect(samples[1].t).not.toEqual(samples[2].t)
    expect(plan(d, 0).mde).toBeLessThan(plan({ ...d, share: 85 }, 0).mde)
  })
  it.each([0, 1, 2, 3])('scores interpretation and design separately for test %i', (l) => {
    const d = { ...defaultDesign(l), size: 10000, share: 50, randomized: true, protected: true }
    const r = experiment(d, l, seed)
    expect(r.risk).toBe('')
    expect(score(labResult(d, l, seed, Math.round(r.diff * 10000), r.action))).toBe(100)
    const invalid = { ...d, randomized: false }
    expect(experiment(invalid, l, seed).action).toBe(0)
    expect(score(labResult(invalid, l, seed, 0, 1))).toBeLessThan(70)
    if (l > 0) expect(plan(defaultDesign(l), l).risk).not.toBe('')
  })
})
describe('Causal evidence', () => {
  it.each([0, 1, 2, 3, 4])(
    'penalizes over-linking and rewards evidence-based verdicts for case %i',
    (level) => {
      const t = trial(level, seed)
      expect(score(courtResult(t, t.links, t.verdict, t.best))).toBe(100)
      expect(score(courtResult(t, [...t.links, '02'], t.verdict, t.best))).toBeLessThan(100)
      expect(score(courtResult(t, [], (t.verdict + 1) % 3, t.best))).toBeLessThan(70)
    },
  )
  it('allows a defensible observational causal inference', () => {
    expect(trial(2, 22).verdict).toBe(0)
  })
})
describe('Progression and boss', () => {
  it('keeps older saves quiet until asked and preserves independent narration settings', () => {
    const original = loadProgress(JSON.stringify({ version: 1, records: {}, sound: true, skip: false }))
    expect(original).toEqual({ ...emptyProgress(), sound: true })
    const preferences = { ...original, sound: false, narration: true, captions: true }
    expect(loadProgress(JSON.stringify(preferences))).toEqual(preferences)
    expect(loadProgress(JSON.stringify({ ...preferences, narration: false })).narration).toBe(false)
  })

  it('requires four distinct games, prevents farming and rejects broken saves', () => {
    let p = emptyProgress()
    const run = { level: 0, game: 0, seed }
    expect(canPlay(p, 0, 2)).toBe(true)
    expect(canPlay(p, 0, 3)).toBe(false)
    p = saveRun(p, run, 69)
    expect(cleared(p, 0, 0)).toBe(false)
    for (let game = 0; game < 4; game++) {
      expect(canPlay(p, 4, 0)).toBe(false)
      p = saveRun(p, { ...run, game }, 70)
      expect(canPlay(p, game, 3)).toBe(true)
    }
    expect(canPlay(p, 4, 0)).toBe(true)
    p = saveRun(p, run, 20)
    expect(xp(p)).toBe(280)
    expect(loadProgress(JSON.stringify(p))).toEqual(p)
    expect(() => loadProgress('{bad')).toThrow()
    p = saveRun(p, { ...run, game: 4 }, 80)
    expect(badges(p)[4][2]).toBe(true)
    expect(rank(p)).toBe('Chief Science Officer')
    expect(games.map((g) => g.levels.length)).toEqual([4, 4, 4, 5, 1])
  })
  it('accepts multiple study designs and punishes unsupported certainty', () => {
    const f = forecast(seed, equal, -25)
    expect(f.stressed).toBeLessThan(f.expected)
    const b = { files: [0, 1, 2], design: 0, share: 40, mix: optimum(f.curves), stance: 1, policy: 1 }
    expect(score(bossResult(seed, b))).toBe(100)
    expect(score(bossResult(seed, { ...b, design: 1 }))).toBe(100)
    expect(score(bossResult(seed, { ...b, stance: 0, policy: 0 }))).toBeLessThan(80)
  })
})
