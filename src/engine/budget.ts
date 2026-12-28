import { clamp, compact, holiday, part, random, sum, usd, type Result } from './core'

export const channels = holiday.channels!
export const budget = holiday.budget!
export const unit = budget / 100
export const margin = 0.45
export type Curve = {
  alpha: number
  scale: number
  carry: number
  truth: number
  prior: number
  decay: number
}
export const equal = [20, 20, 20, 20, 20]
// Integer units conserve the entire budget. When a slider increases, only unpinned lines pay for it.
export function moveCash(values: number[], index: number, desired: number, pins: number[] = []) {
  const target = [...values]
  const free = values.map((_, i) => i).filter((i) => i !== index && !pins.includes(i))
  if (pins.includes(index) || !free.length) return target
  const pool = sum(free.map((i) => values[i])) + values[index]
  const wanted = clamp(Math.round(desired), pool)
  const diff = wanted - values[index]
  target[index] = wanted
  let remaining = Math.abs(diff)
  while (remaining > 0) {
    for (const i of free) {
      if (remaining && (diff < 0 || target[i] > 0)) {
        target[i] -= Math.sign(diff)
        remaining--
      }
    }
  }
  return target
}
export function market(level: number, seed: number) {
  const rng = random(seed)
  const ceiling = [180, 117, 130, 61, 99]
  const scale = [35, 13, 24, 6, 24]
  const prior = [
    [5, 2, 3, 1, 1],
    [35, 6, 12, 3, 5],
    [78, 8, 10, 1, 3],
    [4, 32, 22, 39, 3],
  ][level]
  const curves: Curve[] = ceiling.map((a, i) => {
    const decay = [0.55, 0.1, 0.28, 0.15, 0.35][i]
    const carry = prior[i] * decay
    const alpha = a * (0.85 + 0.3 * rng()) * (level === 1 && i === 1 ? 0.68 : 1)
    return {
      alpha,
      scale: scale[i],
      prior: prior[i],
      carry,
      decay,
      truth: alpha * (1 + (rng() - 0.5) * (0.08 + level * 0.055)),
    }
  })
  const baseline = 410 + Math.floor(100 * rng())
  const seasonal = [147, 22, 57, 38][level] + Math.floor(rng() * 25)
  const competitor = [0, -105, -22, -40][level]
  const noise = (rng() + rng() + rng() - 1.5) * [18, 23, 28, 30][level]
  const residual = sum(curves.map((c) => c.alpha * (1 - Math.exp(-c.carry / c.scale))))
  return { curves, baseline, seasonal, competitor, noise, residual }
}
export function response(c: Curve, amount: number, truth = false) {
  return (truth ? c.truth : c.alpha) * Math.exp(-c.carry / c.scale) * (1 - Math.exp(-amount / c.scale))
}
export const incremental = (curves: Curve[], mix: number[], truth = false) =>
  sum(curves.map((c, i) => response(c, mix[i], truth)))
export const marginal = (c: Curve, spend: number, truth = false) =>
  margin * (response(c, spend + 1, truth) - response(c, spend, truth))
export const profit = (curves: Curve[], mix: number[], truth = false) =>
  margin * incremental(curves, mix, truth) - sum(mix)
// Separable concave response => the 100 largest feasible discrete marginal gains form an optimum.
export function optimum(curves: Curve[], truth = false) {
  const mix = curves.map(() => 0)
  for (let u = 0; u < 100; u++) {
    const gains = curves.map((c, i) => marginal(c, mix[i], truth))
    mix[gains.indexOf(Math.max(...gains))]++
  }
  return mix
}
export function ledger(m: ReturnType<typeof market>, mix: number[]) {
  const estimate = incremental(m.curves, mix)
  const actual = incremental(m.curves, mix, true)
  const expected = m.baseline + m.seasonal + m.competitor + m.residual
  const observed = expected + actual + m.noise
  const entries: [string, number, boolean][] = [
    ['Underlying demand', m.baseline, true],
    ['Calendar effect', m.seasonal, true],
    ['Prior ads still active', m.residual, true],
    ['Current media estimate', estimate, false],
    ['Unexplained residual', observed - expected - estimate, false],
  ]
  if (m.competitor) entries.push(['Competitor shock', m.competitor, true])
  return { entries, observed, expected, estimate, actual }
}
export function budgetResult(
  level: number,
  m: ReturnType<typeof market>,
  mix: number[],
  picked: number[],
): Result {
  const { entries, observed, expected, actual, estimate } = ledger(m, mix)
  const optimumProfit = profit(m.curves, optimum(m.curves, true), true)
  const actualProfit = profit(m.curves, mix, true)
  const correct = entries.every((e, i) => picked.includes(i) === e[2])
  const mistakes = entries.filter((e, i) => picked.includes(i) !== e[2]).length
  const value = clamp(1 - (optimumProfit - actualProfit) / Math.max(18, Math.abs(optimumProfit) * 0.65))
  return {
    parts: [
      part(
        'Incremental profit',
        60 * value,
        60,
        'Your simulated profit was ' +
          usd(actualProfit * unit) +
          '. Best feasible profit was ' +
          usd(optimumProfit * unit) +
          '. Shift dollars toward channels with higher marginal returns.',
      ),
      part(
        'No-campaign forecast',
        correct ? 40 : Math.max(0, 28 - 10 * mistakes),
        40,
        'Keep ' +
          entries
            .filter((e) => e[2])
            .map((e) => e[0].toLowerCase())
            .join(', ') +
          '. That gives ' +
          usd(expected * unit) +
          ' expected sales. Exclude new media and the unpredictable residual.',
      ),
    ],
    stats: [
      ['Observed sales', compact(observed * unit)],
      ['MMM incremental sales', compact(estimate * unit)],
      ['Modeled profit', compact(profit(m.curves, mix) * unit)],
    ],
    truth:
      'New spend added ' +
      usd(actual * unit) +
      ' in sales. The same world without this campaign would have sold ' +
      usd((observed - actual) * unit) +
      ' including noise. Your model could only estimate it.',
    lesson:
      [
        holiday.lesson,
        'A competitor can lower overall sales even when new ads work.',
        'Past ads still drive demand. A saturated channel may add very little on its next dollar.',
        'Carryover belongs on both sides of the comparison.',
      ][level] + ' MMM estimates depend on credible controls and calibration.',
  }
}
