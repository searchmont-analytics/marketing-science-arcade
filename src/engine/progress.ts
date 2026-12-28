import { games, goal, ranks, sum, type Run } from './core'

export const saveKey = 'brightside-arcade-v1'
type RecordEntry = { best: number; attempts: number; seed: number }
export type Progress = {
  version: 1
  records: Record<string, RecordEntry>
  sound: boolean
  // Before the first Listen or Play all, opening a walkthrough stays quiet.
  narration: boolean | null
  captions: boolean
  skip: boolean
}
export const emptyProgress = (): Progress => ({
  version: 1,
  records: {},
  sound: false,
  narration: null,
  captions: false,
  skip: false,
})
export const id = (g: number, l: number) => g + '-' + l
export const best = (p: Progress, g: number, l: number) => p.records[id(g, l)]?.best ?? 0
export const cleared = (p: Progress, g: number, l: number) =>
  best(p, g, l) >= goal({ game: g, level: l, seed: 0 })
export const levelsWon = (p: Progress, g: number) => [0, 1, 2].filter((l) => cleared(p, g, l)).length
export const cabinetsWon = (p: Progress) => [0, 1, 2, 3].filter((g) => levelsWon(p, g) > 0).length
export const canPlay = (p: Progress, g: number, l: number) =>
  g === 4 ? cabinetsWon(p) === 4 : l < 3 || levelsWon(p, g) > 0
export const xp = (p: Progress) => sum(Object.values(p.records).map((r) => r.best))
export const rank = (p: Progress) => ranks[cleared(p, 4, 0) ? 3 : xp(p) >= 600 ? 2 : xp(p) >= 200 ? 1 : 0]
export function saveRun(p: Progress, run: Run, points: number): Progress {
  const key = id(run.game, run.level),
    prev = p.records[key]
  const updated = {
    best: Math.max(prev?.best ?? 0, points),
    attempts: (prev?.attempts ?? 0) + 1,
    seed: run.seed,
  }
  return { ...p, records: { ...p.records, [key]: updated } }
}
export function loadProgress(raw: string | null) {
  const data = emptyProgress()
  if (!raw) return data
  const parsed = JSON.parse(raw)
  if (parsed?.version !== 1 || !parsed?.records) throw Error('Invalid save')
  data.sound = parsed.sound === true
  data.narration = typeof parsed.narration === 'boolean' ? parsed.narration : null
  data.captions = parsed.captions === true
  data.skip = parsed.skip === true
  games.forEach((g, i) =>
    g.levels.forEach((_, j) => {
      const record = parsed.records[id(i, j)]
      if (
        record &&
        Number.isInteger(record.best) &&
        record.best >= 0 &&
        record.best <= 100 &&
        Number.isSafeInteger(record.attempts) &&
        record.attempts > 0 &&
        Number.isSafeInteger(record.seed)
      ) {
        data.records[id(i, j)] = { best: record.best, attempts: record.attempts, seed: record.seed }
      }
    }),
  )
  return data
}
export function badges(p: Progress): [string, string, boolean][] {
  return [
    ...games
      .slice(0, 4)
      .map((g, i): [string, string, boolean] => [
        ['Profit Pilot', 'Case Closed', 'Lab Partner', 'Truth Seeker'][i],
        'Clear a level in ' + g.name,
        levelsWon(p, i) > 0,
      ]),
    ['Boss Breaker', 'Win the CEO showdown', cleared(p, 4, 0)],
    ['Flawless', 'Get 100 in any round', Object.values(p.records).some((r) => r.best === 100)],
    ['Encore', 'Clear any bonus challenge', games.some((_, g) => [3, 4].some((l) => cleared(p, g, l)))],
    ['Full House', 'Clear all 12 standard levels', [0, 1, 2, 3].every((g) => levelsWon(p, g) === 3)],
  ]
}
