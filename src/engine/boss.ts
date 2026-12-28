import { growth, part, compact, random, clamp, sum, type Result } from './core'
import { market, incremental, optimum, profit, margin } from './budget'

export const exhibits = [
  ['Sales tape', 'Sales rose from $50M to $60M. No comparable market went dark.'],
  ['Journey log', 'Last touch assigns 64% of tracked orders to search. Offline visits are missing.'],
  ['MMM forecast', 'Aggregate response curves adjust for calendar and rivals. No holdout calibration yet.'],
  ['CEO memo', '“Our new logo practically prints money. Call all $10M growth incremental.”'],
  ['Channel invoices', 'Total media spend was $10M. Search and social each claimed the same customers.'],
  ['Fan poll', '93% of newsletter openers say they remember the campaign.'],
]
export const slots = [
  'Growth missing a counterfactual',
  'Descriptive conversion credit',
  'Conditional budget planning',
]
export const designs = [
  'Random customer holdout',
  'Random matched regions',
  'VIPs vs everyone else',
  'Before vs after only',
]
export const stances = [
  'Credit all 20% to marketing',
  'Report growth, leave cause open',
  'Declare zero marketing impact',
]
export const policies = [
  'Commit every dollar now',
  'Stage spend and validate',
  'Cancel all marketing forever',
]
export type Board = {
  files: number[]
  design: number
  share: number
  mix: number[]
  stance: number
  policy: number
}
export const bossUnit = growth.marketing_spend! / 100
export function forecast(seed: number, mix: number[], stress: number) {
  const curves = market(2, seed).curves
  const estimated = incremental(curves, mix)
  const expected = profit(curves, mix) * bossUnit
  return {
    curves,
    expected,
    stressed: (estimated * margin * (1 + stress / 100) - sum(mix)) * bossUnit,
    best: profit(curves, optimum(curves)) * bossUnit,
  }
}
export function bossResult(seed: number, b: Board): Result {
  const { expected, best, stressed } = forecast(seed, b.mix, -25)
  const fit = b.files.filter((x, i) => x === i).length
  const credible = b.design === 0 || b.design === 1
  const fraction = clamp(1 - (best - expected) / 3e6)
  const lift = 3 + Math.floor(random(seed)() * 6)
  return {
    parts: [
      part(
        'Evidence desk',
        fit * 10,
        30,
        'Sales lack the no-campaign comparison. The journey log describes credit. MMM estimates aggregate response under assumptions.',
      ),
      part(
        'Identification',
        credible ? (b.share >= 25 ? 25 : 18) : 0,
        25,
        'Random customer holdouts work for addressable ads with no leakage. Randomize enough matched regions for broad media. A tiny holdout loses precision. Neither recovers last year’s missing counterfactual.',
      ),
      part(
        'Economics',
        20 * fraction,
        20,
        'Best modeled contribution less spend is ' +
          compact(best) +
          '. Under a 25% response haircut your mix yields ' +
          compact(stressed) +
          '. This is a sensitivity check, not a confidence interval.',
      ),
      part(
        'Board statement',
        (b.stance === 1 ? 21 : 0) + (b.policy === 1 ? 4 : 0),
        25,
        'Report the observed +20% without claiming an identified share. Phase the next investment, predefine success, and use the test to calibrate the model.',
      ),
    ],
    stats: [
      ['Observed growth', '+20%'],
      ['Projected profit', compact(expected)],
      ['Stress case', compact(stressed)],
    ],
    truth:
      'In this fictional year, sales without ads would have been $' +
      (60 - lift) +
      'M. Marketing added $' +
      lift +
      'M in sales. A 45% margin leaves ' +
      compact((lift * 0.45 - 10) * 1e6) +
      ' after spend. Those numbers were hidden from the board.',
    lesson:
      growth.lesson +
      ' Defend the distinction between what happened, what might have happened anyway and what to fund next.',
  }
}
