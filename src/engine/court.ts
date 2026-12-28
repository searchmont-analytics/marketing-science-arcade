import { ice, loyalty, part, random, type Result } from './core'
export const verdicts = ['Causal', 'Unsupported', 'Misleading']
type Trial = {
  claim: string
  evidence: string[]
  nodes: string[]
  links: string[]
  verdict: number
  orders: string[]
  best: number
  reason: string
  truth: string
}
export function trial(level: number, seed: number): Trial {
  const rng = random(seed)
  const n = 1 + Math.floor(rng() * 8)
  const cases: Trial[] = [
    {
      claim: ice.claim!,
      evidence: [
        'Weekend logs show ' + (n + 3) + ' more rescues on days with the most ice cream sales.',
        'When the beach hits 32°C, the kiosk sells twice as many cones.',
        'Hot days bring more swimmers and more accidents. Within the same temperature bands, cone sales add no clear pattern.',
      ],
      nodes: ['Ice cream sales', 'Swimming accidents', 'Hot weather'],
      links: ['20', '21'],
      verdict: 2,
      orders: [
        'Compare similar beaches at matched temperatures',
        'Count cones on hotter days',
        'Combine all weekends',
      ],
      best: 0,
      reason: ice.lesson + ' Match on weather and check for remaining differences in attendance and safety.',
      truth: 'Heat increased both swimming exposure and ice cream sales. Cones themselves had no effect.',
    },
    {
      claim: loyalty.claim!,
      evidence: [
        'Members spend ' + (30 + n) + '% more than nonmembers this month.',
        'Heavy visitors were four times more likely to sign up voluntarily.',
        'Before launch, frequent visitors already spent more. The member gap was just as wide before enrollment.',
      ],
      nodes: ['Member status', 'Current spend', 'Prior engagement'],
      links: ['20', '21'],
      verdict: 2,
      orders: [
        'Track only active members',
        'Randomize invitations and compare assigned groups',
        'Sort by current spend',
      ],
      best: 1,
      reason:
        loyalty.lesson +
        ' Random invitations identify the effect of offering membership. Estimating the effect of joining requires more assumptions.',
      truth: 'Prior engagement drove both joining and spending. The membership itself added no sales.',
    },
    {
      claim: 'The rival’s closure likely raised local revenue, assuming parallel trends.',
      evidence: [
        'Weekly sales ($k) in our city moved from 100 to ' +
          (120 + n) +
          '. A matched city went from 100 to ' +
          (105 + n) +
          '.',
        'Our competitor closed after unexpected roof damage. Only our city lost a rival. Customers stayed in their own markets.',
        'Before the closure the cities moved in parallel for 20 weeks. A review found no other local changes. Both cities shared a holiday boost.',
      ],
      nodes: ['Rival closure', 'Our sales', 'Shared holiday'],
      links: ['01', '21'],
      verdict: 0,
      orders: [
        'Remove the comparison city',
        'Compare one week only',
        'Check more control cities and placebo dates',
      ],
      best: 2,
      reason:
        'The difference in changes is +$15k. Parallel untreated trends, no spillover and no other local shock make a causal interpretation credible. Similar pre-trends alone cannot guarantee it.',
      truth: 'The closure raised local weekly revenue by $15,000. Both markets also shared the holiday bump.',
    },
    {
      claim: 'After opening weekend, raising the search budget lifted the following week’s sales.',
      evidence: [
        'Paid search spend rose ' + (50 + n) + '% after ticket sales jumped on opening weekend.',
        'A viral trailer drove fans to search and buy before the automatic bid increase. Fan demand raised ticket sales.',
        'The bidding script raises the budget after high ticket sales. We have no follow-up data or holdout for the following week.',
      ],
      nodes: ['Search spend', 'Opening sales', 'Fan demand'],
      links: ['21', '10'],
      verdict: 1,
      orders: [
        'Compare high-spend days only',
        'Randomize budget increases across matched regions',
        'Check last-click totals',
      ],
      best: 1,
      reason:
        'Sales triggered spend. The effect of additional search on later sales remains unidentified. Randomized regions need limited spillover and enough independent units.',
      truth:
        'Fan demand caused sales and those sales triggered higher bids. Extra ads had a small later effect, not the initial surge.',
    },
    {
      claim: 'Targeted email caused recipients to buy more.',
      evidence: [
        'Customers receiving a message bought ' + (15 + n) + '% more often than everyone else.',
        'Only users with an active cart qualified for the message.',
        'Active carts predict future sales even before a send. All qualifying accounts were contacted.',
      ],
      nodes: ['Email receipt', 'Purchase', 'Active cart'],
      links: ['20', '21'],
      verdict: 2,
      orders: [
        'Hold out a random subset of eligible carts',
        'Compare openers with non-openers',
        'Add more ineligible shoppers',
      ],
      best: 0,
      reason:
        'Cart intent drives targeting and purchasing. A randomized holdout among eligible accounts creates a useful comparison.',
      truth: 'Cart intent explained most of the gap. Email added just one percentage point.',
    },
  ]
  return cases[level]
}
export function courtResult(t: Trial, links: string[], verdict: number, order: number): Result {
  const matched = t.links.filter((l) => links.includes(l)).length
  const arrows = t.links.map((l) => t.nodes[+l[0]] + ' → ' + t.nodes[+l[1]]).join(' and ')
  return {
    parts: [
      part(
        'Evidence map',
        22.5 * matched - 12 * (links.length - matched),
        45,
        'The best-supported arrows are ' +
          arrows +
          '. Omitted arrows are unproven, not necessarily impossible.',
      ),
      part(
        'Verdict',
        verdict === t.verdict ? 35 : 0,
        35,
        verdicts[t.verdict] + '. You stamped ' + verdicts[verdict].toLowerCase() + '.',
      ),
      part('Follow-up', order === t.best ? 20 : 0, 20, 'Order this next — ' + t.orders[t.best] + '.'),
    ],
    stats: [
      ['Supported links', matched + ' / ' + t.links.length],
      ['Your ruling', verdicts[verdict]],
      ['Case finding', verdicts[t.verdict]],
    ],
    truth: t.truth,
    lesson: t.reason,
  }
}
