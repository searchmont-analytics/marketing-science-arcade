import { StrictMode, useEffect, useState, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, BookOpen, Download, Gamepad2, RotateCcw, Trophy } from 'lucide-react'
import { games, goal, newSeed, score, type PlayProps, type Run, type Result } from './engine/core'
import {
  badges,
  cabinetsWon,
  cleared,
  emptyProgress,
  levelsWon,
  loadProgress,
  rank,
  saveKey,
  saveRun,
  xp,
  type Progress,
} from './engine/progress'
import { BadgeGrid, Debrief, Dialog, Hint, Switch, Tutorial, Voice } from './ui'
import { Header, LevelSelect, Lobby, ProgressMap, RunHeader } from './Lobby'
import { fx, setAudio } from './sound'
import Budget from './games/Budget'
import Detective from './games/Detective'
import Lab from './games/Lab'
import Court from './games/Court'
import Boss from './games/Boss'
import '@fontsource-variable/outfit'
import '@fontsource/jersey-10/latin-400.css'
import '@fontsource/space-mono/latin-700.css'
import './style.css'
import './play.css'

const cabinets: ComponentType<PlayProps>[] = [Budget, Detective, Lab, Court, Boss]
function initial() {
  try {
    return { data: loadProgress(localStorage.getItem(saveKey)), message: '' }
  } catch {
    return {
      data: emptyProgress(),
      message: 'Local save unavailable or unreadable. This session can still be played and exported.',
    }
  }
}
const start = initial()
const glossary = [
  [
    'Counterfactual',
    'The outcome in the same world without the intervention. We usually cannot observe both outcomes for one customer. Randomized groups help estimate the average difference.',
  ],
  [
    'Incrementality',
    'The change caused by the intervention relative to the counterfactual. The comparison, audience and time window must be specified.',
  ],
  [
    'Adstock and saturation',
    'Adstock is the effect that carries into later periods. Saturation means extra spend produces smaller gains. Marginal return describes the next block of spend, not the average.',
  ],
  [
    'Revenue, profit and ROAS',
    'Revenue is total sales dollars. Incremental profit here is incremental revenue × contribution margin − spend. Attributed ROAS divides credited revenue by ad spend. Incremental ROAS divides incremental revenue by ad spend. Neither is itself profit.',
  ],
  [
    'Lift and uncertainty',
    'Going from 10% to 12% is +2 percentage points (pp) or +20% relative to 10%. A 95% interval describes the precision of the estimate. A result compatible with zero does not establish no effect.',
  ],
  [
    'Design risks',
    'Noncompliance changes who receives treatment. Spillover can expose controls. Attrition can hide outcomes. A larger sample can narrow an interval but cannot fix a biased comparison.',
  ],
  [
    'Court verdicts',
    'Use Causal for a credible design under its stated assumptions. Use Unsupported when the evidence cannot resolve the proposed effect. Use Misleading when the comparison relies on a visible distortion such as selection.',
  ],
]
function exportProgress(data: Progress) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'marketing-science-arcade.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
function App() {
  const [progress, setProgress] = useState(start.data)
  const [warning, warn] = useState(start.message)
  const [modal, open] = useState('')
  const [selected, select] = useState(0)
  const [run, play] = useState<Run>()
  const [round, remount] = useState(0)
  const [intro, guide] = useState(false)
  const [end, complete] = useState<{ result: Result; earned: number; awards: string[] }>()
  const [nextBoss, offer] = useState(false)
  const [dirty, mark] = useState(false)
  function update(p: Progress) {
    setProgress(p)
    mark(true)
  }
  useEffect(() => {
    setAudio(progress.sound)
    if (dirty)
      try {
        localStorage.setItem(saveKey, JSON.stringify(progress))
        warn('')
      } catch {
        warn('Your browser blocked saving. Export your progress before closing.')
      }
  }, [progress, dirty])
  useEffect(() => {
    window.scrollTo(0, 0)
    if (round) document.getElementById('main')?.focus({ preventScroll: true })
  }, [round, end, intro])
  function close() {
    open('')
  }
  function choose(i: number) {
    select(i)
    open('Levels')
  }
  function home() {
    play(undefined)
    complete(undefined)
    remount((r) => r + 1)
    close()
  }
  function leave() {
    if (run && !end && !intro) open('Leave round?')
    else home()
  }
  function launch(r: Run, tutorial = !progress.skip) {
    play(r)
    guide(tutorial)
    complete(undefined)
    remount((rnd) => rnd + 1)
    close()
    fx('reveal')
  }
  function quick() {
    const invite = [0, 1, 2, 3].filter((i) => !levelsWon(progress, i))
    const pool = invite.length ? invite : [0, 1, 2, 3]
    const game = pool[Math.floor(Math.random() * pool.length)]
    const l = [0, 1, 2].find((i) => !cleared(progress, game, i))
    launch({ game, level: l ?? Math.floor(Math.random() * 3), seed: newSeed() })
  }
  function finish(result: Result) {
    if (!run || end) return
    const points = score(result),
      after = saveRun(progress, run, points)
    const before = badges(progress)
    const awards = badges(after)
      .filter((b, i) => b[2] && !before[i][2])
      .map((b) => b[0])
    offer(cabinetsWon(progress) < 4 && cabinetsWon(after) === 4)
    if (run.game !== 4 && !levelsWon(progress, run.game) && levelsWon(after, run.game))
      awards.push('Bonus challenge')
    if (cabinetsWon(progress) < 4 && cabinetsWon(after) === 4) awards.push('Final boss')
    complete({ result, earned: xp(after) - xp(progress), awards })
    update(after)
    fx(points >= goal(run) ? 'win' : 'lose')
  }
  function toggleSound() {
    setAudio(!progress.sound)
    update({ ...progress, sound: !progress.sound })
    if (!progress.sound) fx()
  }
  const Game = run ? cabinets[run.game] : Budget
  const game = run ? games[run.game] : games[0]
  const next = run ? game.levels.findIndex((_, l) => !cleared(progress, run.game, l)) : -1
  const badgeCount = badges(progress).filter((b) => b[2]).length
  return (
    <div
      onClickCapture={(e) => {
        if ((e.target as Element).closest('button')) fx()
      }}
    >
      <a href="#main" className="skip">
        Skip to main content
      </a>
      <Header progress={progress} home={leave} open={open} active={modal} sound={toggleSound} />
      {warning && (
        <div className="warning container" role="alert">
          {warning}
        </div>
      )}
      {!run ? (
        <Lobby progress={progress} select={choose} quick={quick} open={open} />
      ) : (
        <main tabIndex={-1} id="main" className={'game-view container theme' + run.game} key={round}>
          <RunHeader
            run={run}
            leave={leave}
            restart={() => open('Restart round?')}
            tutorial={() => open('Tutorial')}
          />
          {end ? (
            <Debrief
              {...end}
              run={run}
              exit={home}
              retry={(same) => launch({ ...run, seed: same ? run.seed : newSeed() }, false)}
              nextLabel={
                nextBoss
                  ? 'Face the CEO'
                  : next < 0
                    ? 'Progress map'
                    : next >= 3
                      ? 'Bonus challenge'
                      : 'Next level'
              }
              next={() => {
                if (nextBoss) choose(4)
                else if (next < 0) open('Progress map')
                else launch({ ...run, level: next, seed: newSeed() })
              }}
            />
          ) : intro ? (
            <Tutorial
              run={run}
              onStart={() => guide(false)}
              onSkip={() => {
                update({ ...progress, skip: true })
                guide(false)
              }}
            />
          ) : (
            <Game run={run} finish={finish} />
          )}
          <Hint title="Science notes & formulas">{game.formula}</Hint>
        </main>
      )}
      <footer className="container">
        <span>BrightSide Entertainment · Fictional scenarios &amp; synthetic data</span>
        <button className="link" onClick={() => open('Field guide')}>
          <BookOpen size={15} />
          Field Guide
        </button>
      </footer>
      {modal === 'Levels' && (
        <LevelSelect
          key={selected}
          game={selected}
          progress={progress}
          launch={launch}
          close={close}
          showMap={() => open('Progress map')}
        />
      )}
      {modal && modal !== 'Levels' && (
        <Dialog title={modal} key={modal} close={close} game={run?.game}>
          {modal === 'Progress map' && <ProgressMap progress={progress} select={choose} />}
          {modal === 'Achievements' && (
            <>
              <div className="apart subhead">
                <h3>
                  <Trophy size={20} />
                  {badgeCount} of 8 earned
                </h3>
                <b>{xp(progress)} XP</b>
              </div>
              <BadgeGrid progress={progress} />
              <p>
                XP is the sum of your best scores. Replays can always improve a score. Reach Marketing
                Scientist at 200 XP and Measurement Master at 600 XP. Defeat the CEO for Chief Science
                Officer.
              </p>
            </>
          )}
          {modal === 'Field guide' && (
            <>
              <p>BrightSide’s reference desk. Open a topic for a quick explanation or a formula.</p>
              {[...games.map((g) => [g.name + ' · ' + g.short, g.formula]), ...glossary].map(
                ([name, desc]) => (
                  <Hint title={name} key={name}>
                    {desc}
                  </Hint>
                ),
              )}
            </>
          )}
          {modal === 'How to play' && (
            <div className="stack">
              <Voice index={2}>
                I’m Glitch. Max, our CEO, thinks every sale is his doing. Dr. Nova and I could use a second
                opinion.
              </Voice>
              <h3>Pick any game</h3>
              <p>
                Play at your own pace. Adjust budgets, audit journeys, run experiments and map evidence. Try
                Quick Play for a surprise round.
              </p>
              <h3>Score 70 to clear a level</h3>
              <p>
                Your best score in each level earns XP. Clear a standard level to open that game’s bonus
                challenge. Score 90 to beat a bonus.
              </p>
              <h3>Take on the CEO</h3>
              <p>
                Win one level in each game to unlock the final battle. Score 80 to defeat Max. All data are
                simulated. Replay the same seed to compare strategies.
              </p>
              <p>
                Use Tab to move, Enter or Space to choose and arrow keys to adjust sliders. Your progress
                saves in this browser.
              </p>
              <button className="primary" onClick={quick}>
                <Gamepad2 size={20} />
                Quick Play
              </button>
            </div>
          )}
          {modal === 'Player profile' && (
            <div className="stack">
              <Voice index={2}>
                {rank(progress)} · {xp(progress)} XP · {badgeCount} badges
              </Voice>
              <Switch value={progress.sound} action={toggleSound}>
                Sound effects
              </Switch>
              <Switch value={progress.skip} action={() => update({ ...progress, skip: !progress.skip })}>
                Skip round tutorials
              </Switch>
              <p>
                Progress is stored on this device. Export a JSON copy of your scores, attempts and last seeds.
              </p>
              <button className="secondary" onClick={() => exportProgress(progress)}>
                <Download size={18} />
                Export progress
              </button>
              <button className="link" onClick={() => open('Reset progress?')}>
                <RotateCcw size={16} />
                Reset progress
              </button>
            </div>
          )}
          {modal === 'Tutorial' && (
            <div className="stack">
              <h3>{game.name}</h3>
              {game.tips.map((s, i) => (
                <p key={s}>
                  <b>{i + 1}. </b>
                  {s}
                </p>
              ))}
              <button
                className="primary"
                onClick={() => {
                  guide(false)
                  close()
                }}
              >
                Continue <ArrowRight size={18} />
              </button>
            </div>
          )}
          {['Reset progress?', 'Leave round?', 'Restart round?'].includes(modal) && (
            <div className="stack">
              <p>
                {modal === 'Reset progress?'
                  ? 'This erases all saved XP, levels, preferences and badges in this browser.'
                  : 'Your current choices will be lost. Completed scores and badges are safe.'}
              </p>
              <button
                className="primary"
                onClick={() => {
                  if (modal === 'Reset progress?') {
                    update(emptyProgress())
                    home()
                  } else if (modal === 'Restart round?' && run) launch(run, false)
                  else home()
                }}
              >
                {modal.slice(0, -1)}
              </button>
              <button className="secondary" onClick={close}>
                Cancel
              </button>
            </div>
          )}
        </Dialog>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
