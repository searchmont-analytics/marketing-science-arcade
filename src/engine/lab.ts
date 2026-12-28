import { clamp, launch, part, pct, pp, random, shuffle, type Result } from './core'

export type Design = { size: number; days: number; share: number; randomized: boolean; protected: boolean }
export const setups = [
  {
    alert: 'Ticket sales peak on day 7. The team wants to stop after the first weekend.',
    base: launch.baseline_conversion_probability!,
    effect: launch.true_treatment_lift_pp!,
    switch: 'Account-only codes',
    problem: 'none',
  },
  {
    alert:
      'Offer links can be forwarded. About 35% of controls could get the deal. Account-only codes stop sharing.',
    base: 0.08,
    effect: 0.024,
    switch: 'Account-only codes',
    problem: 'spillover',
  },
  {
    alert:
      'Sales wants to send the offer to VIPs first. They buy more even without a discount. Check assignment.',
    base: 0.13,
    effect: 0.005,
    switch: 'Account-only codes',
    problem: 'targeting',
  },
  {
    alert:
      'A broken tag drops half of control purchases. Use server receipts to recover them. Also check assignment.',
    base: 0.1,
    effect: -0.02,
    switch: 'Use server receipts',
    problem: 'attrition',
  },
]
export const defaultDesign = (level: number): Design => ({
  size: launch.suggested_total_sample!,
  days: 7,
  share: [50, 65, 80, 60][level],
  randomized: level < 2,
  protected: false,
})
export function lift(t: number, nt: number, c: number, nc: number) {
  if (nt <= 0 || nc <= 0) throw RangeError('Both arms need participants')
  const tr = t / nt,
    cr = c / nc,
    diff = tr - cr
  const se = Math.sqrt((tr * (1 - tr)) / nt + (cr * (1 - cr)) / nc)
  return {
    tr,
    cr,
    diff,
    relative: cr ? diff / cr : null,
    lo: diff - 1.96 * se,
    hi: diff + 1.96 * se,
    weak: Math.min(t, nt - t, c, nc - c) < 10,
  }
}
export function plan(d: Design, level: number) {
  const nt = Math.round((d.size * d.share) / 100),
    nc = d.size - nt
  const leak = !d.protected && level === 1
  const broken = !d.protected && level === 3
  const mde = 2.8 * Math.sqrt(0.11 * 0.89 * (1 / nt + 1 / nc))
  const risk = !d.randomized
    ? 'VIP selection changes baseline demand.'
    : leak
      ? 'Shared codes contaminate controls.'
      : broken
        ? 'Control purchases go missing.'
        : d.days < 7
          ? 'Too early for a full week of purchases.'
          : ''
  return { nt, nc, mde, risk, leak, broken }
}
export function experiment(d: Design, level: number, seed: number) {
  const design = plan(d, level),
    { nt, nc, leak, broken } = design
  const { effect, base } = setups[level]
  const rng = random(seed)
  const ids = Array.from({ length: d.size }, (_, i) => i)
  // The first customers in the database are the most engaged.
  const order = d.randomized ? shuffle(ids, seed ^ 0x5f19) : ids
  const fraction = Math.min(1, d.days / 7) ** 1.4
  let t = 0,
    c = 0
  for (let k = 0; k < d.size; k++) {
    const treated = k < nt
    const personal = base + 0.06 * (0.5 - order[k] / (d.size - 1))
    const exposed = treated || (leak && rng() < 0.35)
    const converted = rng() < (personal + (exposed ? effect : 0)) * fraction
    if (treated) t += Number(converted)
    else c += Number(converted && (!broken || rng() > 0.5))
  }
  const stats = lift(t, nt, c, nc)
  const action = design.risk || stats.weak ? 0 : stats.lo > 0 ? 1 : stats.hi < 0 ? -1 : 0
  return { ...design, ...stats, action, t, c, effect, base, fraction }
}
export function labResult(
  d: Design,
  level: number,
  seed: number,
  projection: number,
  action: number,
): Result {
  const x = experiment(d, level, seed)
  const error = Math.abs(projection - x.diff * 10000)
  const call = x.risk
    ? 'Repair the design and rerun. ' + x.risk
    : x.weak
      ? 'Rerun with more data. The normal approximation is weak.'
      : x.action === 1
        ? 'The interval is above zero. Advance to a monitored rollout, subject to costs.'
        : x.action === -1
          ? 'The interval is below zero. Stop this version.'
          : 'The interval includes zero. An inconclusive result can hide an effect in either direction. Retest with a fresh sample.'
  const precision = clamp(0.02 / x.mde)
  return {
    parts: [
      part(
        'Test integrity',
        x.risk ? 0 : 35,
        35,
        x.risk || 'Random assignment, complete tracking and a full conversion window protect the comparison.',
      ),
      part(
        'Precision',
        15 * precision * (d.size > 12000 ? 0.8 : 1),
        15,
        'The 80% power target is 2 pp. Your approximate detectable effect is ' +
          pp(x.mde) +
          '. A balanced split helps. More than 12,000 people incurs a recruitment penalty.',
      ),
      part(
        'Point estimate',
        16 * clamp(1 - Math.max(0, error - 6) / 100),
        16,
        'The observed difference corresponds to ' +
          Math.round(x.diff * 10000) +
          ' extra orders per 10,000. It is only a causal projection with a sound design and similar audience.',
      ),
      part('Release call', action === x.action ? 34 : 0, 34, call),
    ],
    stats: [
      ['Absolute lift', pp(x.diff)],
      ['Relative lift', x.relative === null ? 'Undefined' : pct(x.relative, true)],
      ['95% interval', pp(x.lo) + ' to ' + pp(x.hi)],
    ],
    truth:
      'Unexposed 7-day conversion was ' +
      pct(x.base) +
      '. Full exposure changed it by ' +
      pp(x.effect) +
      ' in the population.' +
      (x.leak
        ? ' Spillover diluted the assignment effect.'
        : x.broken
          ? ' Lost receipts inflated the apparent benefit.'
          : ''),
    lesson:
      (level === 0 ? launch.lesson + ' ' : '') +
      'A well-run randomized comparison estimates what changes under assignment. A narrow interval cannot fix bias. This test measures orders, not profit.',
  }
}
