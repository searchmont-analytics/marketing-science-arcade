import { lastClick, part, random, sum, usd, type Result } from './core'

export const rules = ['First touch', 'Last touch', 'Linear', 'Position-based']
export type Touch = [title: string, clue: string, eligible: boolean, blind?: boolean]
export const journeys: { brief: string; rule: number; events: Touch[]; lesson: string }[] = [
  {
    brief:
      'Pay the entire order to the last tracked marketing touch before purchase. Direct navigation is not a campaign.',
    rule: 1,
    events: [
      ['Social impression', 'Paid placement on the first day. The impression was logged.', true],
      ['Video view', 'A trailer played on the customer’s linked account.', true],
      ['Search click', 'A paid result led to a show page.', true],
      ['Email click', 'Our newsletter linked to the ticket page.', true],
      [
        'Direct visit',
        'Typed URL, then checkout. A survey mentions an untracked street poster before the first impression.',
        false,
        true,
      ],
    ],
    lesson:
      lastClick.lesson +
      ' The poster is missing from the digital path. Exclude direct navigation for this brief.',
  },
  {
    brief: 'Reward the first linked campaign that introduced this buyer. Only verified matches are allowed.',
    rule: 0,
    events: [
      [
        'Radio spot',
        'A device in the city heard this ad. No account link survived the privacy filter. It could be someone else.',
        false,
        true,
      ],
      ['Video view', 'Signed-in trailer play. The account matches checkout.', true],
      ['Social click', 'Promoted post click, verified on the same account.', true],
      ['Email click', 'A verified click six minutes before purchase.', true],
      ['Receipt', 'Triggered by the purchase, a minute after checkout.', false],
    ],
    lesson:
      'The earliest visible event may be late in the true journey. Missing identity limits what even a carefully audited ledger can describe.',
  },
  {
    brief:
      'Give equal credit to every verified campaign interaction before the order. Exclude customer history and service messages.',
    rule: 2,
    events: [
      [
        'Account history',
        'This season-ticket holder buys every month and gets targeted because of that history.',
        false,
        true,
      ],
      ['Email click', 'An early access marketing email linked to the event.', true],
      ['Service alert', 'A password reset, unrelated to any promotion.', false],
      ['Search click', 'A paid ad sent the buyer to our ticket page.', true],
      ['App promotion', 'The signed-in buyer tapped the campaign banner.', true],
    ],
    lesson:
      'Frequent customers are more likely to see targeted ads and to buy anyway. Equal credit does not correct selection bias.',
  },
  {
    brief:
      'Give 40% each to the opener and closer, sharing the rest equally. Count only unique, linked campaign events.',
    rule: 3,
    events: [
      ['Display ad', 'Verified view on the account. Event ID 91.', true],
      ['Social click', 'Verified promoted post. Event ID 92.', true],
      ['Video view', 'Verified trailer view. Event ID 93.', true],
      ['Video retry', 'Tracker retry. Same timestamp and event ID 93.', false],
      [
        'App ad',
        'An impression on a device with no matching identity. It could belong to this buyer or another one.',
        false,
        true,
      ],
      ['Email click', 'Verified newsletter event ID 96 before checkout.', true],
    ],
    lesson:
      'Deduplicate retries before allocating credit. Unlinked devices still leave an incomplete path and no observed counterfactual.',
  },
]
// Whole-number percentages and cents both conserve the full total, including recurring fractions.
export function allocate(n: number, rule: number, total = 100) {
  if (!n) return []
  if (n === 1) return [total]
  const exact = Array.from({ length: n }, (_, i) => {
    if (rule === 0) return i === 0 ? total : 0
    if (rule === 1) return i === n - 1 ? total : 0
    if (rule === 2 || n === 2) return total / n
    return i === 0 || i === n - 1 ? total * 0.4 : (total * 0.2) / (n - 2)
  })
  const rounded = exact.map(Math.floor)
  const priority = exact.map((v, i) => ({ i, rem: v - rounded[i] })).sort((a, b) => b.rem - a.rem)
  const remaining = total - sum(rounded)
  for (let i = 0; i < remaining; i++) rounded[priority[i].i]++
  return rounded
}
export function receipt(level: number, seed: number) {
  const rng = random(seed)
  let hour = 0
  const times = journeys[level].events.map(
    (_, i) => (hour += level === 3 && i === 3 ? 0 : 1 + Math.floor(rng() * 18)),
  )
  return {
    times,
    value: level === 0 ? lastClick.conversion_value! : 50 + Math.round(25 * rng()) * 10,
    buyer: Math.floor(1000 + 9000 * rng()),
    organic: rng() < [0.4, 0.55, 0.95, 0.35][level],
  }
}
export function detectiveResult(
  level: number,
  seed: number,
  kept: number[],
  rule: number,
  flag: number,
): Result {
  const j = journeys[level],
    { value, organic } = receipt(level, seed)
  const keptCorrectly = j.events.filter((e, i) => e[2] === kept.includes(i))
  const audit = keptCorrectly.length === j.events.length
  const blind = j.events.find((e) => e[3])!
  const eligible = j.events.filter((e) => e[2])
  const expected = allocate(eligible.length, j.rule)
  return {
    parts: [
      part(
        'Clean timeline',
        audit ? 34 : Math.max(0, 24 - 10 * (j.events.length - keptCorrectly.length)),
        34,
        'Include only ' + eligible.map((e) => e[0]).join(', ') + '.',
      ),
      part(
        'Credit rule',
        rule === j.rule ? 33 : 0,
        33,
        rules[j.rule] +
          ' matches the brief. In order, the eligible shares are ' +
          expected.join('%, ') +
          '%.',
      ),
      part('Causal blind spot', j.events[flag]?.[3] ? 33 : 0, 33, blind[0] + ' — ' + blind[1]),
    ],
    stats: [
      ['Order value', usd(value)],
      ['Credited events', String(allocate(kept.length, rule).filter(Boolean).length)],
      ['Credit assigned', '100%'],
    ],
    truth: organic
      ? 'This buyer would have purchased even without the campaign. The ledger still assigns 100% credit.'
      : 'In this simulation the buyer needed the campaign to purchase. The ledger alone cannot identify that or isolate the decisive touch.',
    lesson: j.lesson,
  }
}
