import source from './scenarios.json'

export const [holiday, lastClick, launch, ice, loyalty, growth] = source.cases
export function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}
export function shuffle<T>(values: T[], seed: number) {
  const result = [...values],
    rng = random(seed)
  for (let k = result.length - 1; k > 0; k--) {
    const i = Math.floor(rng() * (k + 1))
    ;[result[k], result[i]] = [result[i], result[k]]
  }
  return result
}
export const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
export const clamp = (x: number, max = 1) => Math.max(0, Math.min(max, x))
export const usd = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const compact = (n: number) =>
  (n < 0 ? '−' : '') +
  '$' +
  (Math.abs(n) >= 1000000 ? (Math.abs(n) / 1e6).toFixed(2) + 'M' : (Math.abs(n) / 1000).toFixed(0) + 'k')
export const pct = (rate: number, sign = false) =>
  (sign && rate > 0 ? '+' : '') + (100 * rate).toFixed(2) + '%'
export const pp = (rate: number) =>
  (rate > 0 ? '+' : '') + (100 * rate).toFixed(rate !== 0 && Math.abs(rate) < 0.00005 ? 5 : 2) + ' pp'
export const games = [
  {
    name: 'Budget Boss',
    topic: 'Marketing mix modeling',
    short: 'MMM',
    hook: 'Spend $1M across five channels and chase incremental profit.',
    levels: [holiday.title, 'Rival on the Block', 'Peak Saturation', 'The Afterglow'],
    intro: 'I’ve given you a million dollars. Make the sales graph point up. Preferably straight up.',
    tips: [
      'Slide cash between channels. The others rebalance automatically. Pin a channel to keep its share.',
      'Watch the next dollar. Move money from low to high marginal returns until your projected profit clears the target.',
      'Launch, then build the sales forecast you’d expect without this month’s campaign.',
    ],
    formula:
      'Media mix modeling (MMM) uses aggregate data. Here a prebuilt response model uses effective spend = this month + decay × last month. Revenue = ceiling × (1 − exp(−effective spend / scale)). Subtract the carryover-only response for new incremental sales. Profit = 45% of incremental revenue − new spend. Coefficients are estimates. Confounding, priors, seasonality, missing variables and calibration matter.',
  },
  {
    name: 'Attribution Detective',
    topic: 'Multi-touch attribution',
    short: 'MTA',
    hook: 'Trace a customer journey and crack the case of who gets credit.',
    levels: [lastClick.title, 'The Missing Signal', 'The Regular', 'Double Vision'],
    intro: 'One order, a pile of receipts, and every team wants the glory. I may have misplaced a few clues.',
    tips: [
      'Open each event on the timeline. Read the client brief to work out which touches belong in the ledger.',
      'Keep or remove events and compare credit rules. The live ledger divides a single order between eligible events.',
      'Flag one clue that makes a causal interpretation unsafe. You can assign credit without knowing what would have happened without the ads.',
    ],
    formula:
      'First and last touch each give one eligible event 100%. Linear gives 1 / n per event. Position-based gives 40% to each end and splits 20% across the middle, or 50/50 for two and 100% for one. Displayed percentages use largest remainders. No rule estimates the unobserved no-ad outcome.',
  },
  {
    name: 'Lift Lab',
    topic: 'Incrementality testing',
    short: 'Lift',
    hook: 'Design a controlled experiment and spot real lift in the noise.',
    levels: [launch.title, 'The Leaky Holdout', 'VIP Trouble', 'The Vanishing Act'],
    intro: 'The new campaign smells like a winner. Unfortunately, my lab can’t publish a smell.',
    tips: [
      'Choose who gets the offer, how many people join and how long you measure. Read the field alert before launching.',
      'Balance the two arms for precision. The power meter uses a planning effect, not the hidden true effect.',
      'After the test, project extra orders for 10,000 people. Set the release lever using the interval and the design audit.',
    ],
    formula:
      'Each person converts once or not at all. Δ = treatment rate − control rate. Relative lift = Δ / control rate. 95% interval ≈ Δ ± 1.96 × √[pₜ(1−pₜ)/nₜ + p꜀(1−p꜀)/n꜀]. Under repeated valid experiments about 95% of these intervals cover the true difference. Planning uses a two-sided 5% test and an approximate 80% minimum detectable effect (2.8 standard errors).',
  },
  {
    name: 'Causality Court',
    topic: 'Causal inference',
    short: 'Causality',
    hook: 'Examine evidence, expose hidden biases and deliver your verdict.',
    levels: [ice.title, loyalty.title, 'The Empty Marquee', 'Search on Trial', 'Inbox Intent'],
    intro: 'I have two lines that go up together. That’s practically a signed confession.',
    tips: [
      'Unseal the exhibits and follow the timeline. Look for a shared cause, selection or a reversed arrow.',
      'Build a theory by tapping a cause, then its effect. Add more than one arrow if the evidence supports it. Tap a link to remove it.',
      'Stamp a verdict and order a follow-up. “Causal” means credible under stated assumptions. “Misleading” means the exhibits point to a specific distortion.',
    ],
    formula:
      'A common cause Z can open a noncausal path X ← Z → Y. Selection can create different starting groups. A difference-in-differences estimate is (treated after − before) − (comparison after − before). It needs parallel untreated trends, no spillovers and no other differential shock.',
  },
  {
    name: 'Final Boss',
    topic: 'CEO showdown',
    short: 'Final',
    hook: 'Challenge the CEO’s $10 million claim.',
    levels: [growth.title],
    intro:
      'We spent $10 million on marketing and sales went up 20%. Obviously we caused every cent. Put it in the annual report!',
    tips: [
      'Use the evidence desk to build a board brief. Match each exhibit to a job that it can actually do.',
      'Set up a credible counterfactual. Allocate the next $10M using the response curves and test the downside.',
      'Set the strength of the claim and deliver your recommendation. Bring CEO confidence down to 20% or less.',
    ],
    formula:
      'Last year’s growth has a missing no-ad counterfactual. Assignments of credit describe journeys. MMM provides scenarios conditional on assumptions. Validate them with a randomized holdout. The budget stress test scales modeled incremental revenue, not observed sales. Its range is a sensitivity scenario, not a confidence interval.',
  },
]
export const ranks = ['Rookie Analyst', 'Marketing Scientist', 'Measurement Master', 'Chief Science Officer']
export type Run = { game: number; level: number; seed: number }
export type Part = { name: string; earned: number; max: number; note: string }
export type Result = { parts: Part[]; stats: [string, string][]; truth: string; lesson: string }
export type PlayProps = { run: Run; finish: (result: Result) => void }
export const part = (name: string, earned: number, max: number, note: string) => ({
  name,
  earned: Math.round(clamp(earned, max)),
  max,
  note,
})
export const score = (result: Result) => sum(result.parts.map((p) => p.earned))
export const goal = (run: Run) => (run.game === 4 ? 80 : run.level >= 3 ? 90 : 70)
export const levelName = (game: number, level: number) =>
  game === 4 ? ranks[3] : level >= 3 ? 'Bonus challenge' : ranks[level]
export const newSeed = () => 10000 + Math.floor(Math.random() * 90000)
