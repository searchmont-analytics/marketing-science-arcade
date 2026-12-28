import { useState } from 'react'
import {
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Crown,
  Fingerprint,
  FlaskConical,
  Gamepad2,
  Gavel,
  LockKeyhole,
  Map,
  Play,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react'
import { games, goal, levelName, newSeed, type Run } from './engine/core'
import { best, cabinetsWon, canPlay, cleared, levelsWon, rank, xp, type Progress } from './engine/progress'
import { Avatar, Dialog, Voice } from './ui'

type Open = (modal: string) => void
type Launch = (run: Run) => void
const icons = [BarChart3, Fingerprint, FlaskConical, Gavel, Crown]
export function Header({
  progress,
  home,
  open,
  sound,
  active,
}: {
  progress: Progress
  home: () => void
  open: Open
  sound: () => void
  active: string
}) {
  const Sound = progress.sound ? Volume2 : VolumeX
  return (
    <header className="main-header">
      <div className="container topbar">
        <button className="brand" onClick={home} aria-label="BrightSide arcade home">
          <img src="./pad.svg" width="43" height="33" alt="" />
          <span>
            Bright<span>Side</span>
          </span>
        </button>
        <nav aria-label="Arcade">
          <button
            onClick={home}
            className={!['Achievements', 'Field guide'].includes(active) ? 'current' : ''}
          >
            <Gamepad2 />
            Arcade
          </button>
          <button className={active === 'Achievements' ? 'current' : ''} onClick={() => open('Achievements')}>
            <Trophy />
            Achievements
          </button>
          <button className={active === 'Field guide' ? 'current' : ''} onClick={() => open('Field guide')}>
            <BookOpen />
            Field Guide
          </button>
        </nav>
        <div className="top-controls">
          <button
            className="icon-btn sound"
            onClick={sound}
            aria-label={progress.sound ? 'Mute sound effects' : 'Enable sound effects'}
            title={progress.sound ? 'Mute sound effects' : 'Enable sound effects'}
          >
            <Sound size={19} />
          </button>
          <button className="player" onClick={() => open('Player profile')}>
            <Avatar index={2} />
            <span className="sr-only">Player profile, </span>
            <span className="player-info">
              {rank(progress)}{' '}
              <small>
                <Zap size={12} fill="currentColor" />
                {xp(progress).toLocaleString('en-US')} XP
              </small>
            </span>
            <ChevronDown size={16} />
          </button>
        </div>
      </div>
    </header>
  )
}
export function Lobby({
  progress,
  select,
  open,
  quick,
}: {
  progress: Progress
  select: (g: number) => void
  open: Open
  quick: () => void
}) {
  const complete = cabinetsWon(progress),
    unlocked = complete === 4
  return (
    <main id="main" tabIndex={-1}>
      <section className="hero">
        <div className="hero-art" />
        <div className="sky-stars" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 137) % 52) + '%',
                top: ((i * 157) % 96) + '%',
                animationDelay: i * 0.23 + 's',
              }}
            />
          ))}
        </div>
        <div className="container hero-content">
          <h1>
            <span>Marketing Science</span> <strong>Arcade</strong>
          </h1>
          <p>Four games. Real marketing science. One final boss.</p>
          <div className="hero-btns">
            <button className="primary quick" onClick={quick}>
              <Play size={19} fill="currentColor" strokeWidth={3} />
              Quick Play
            </button>
            <button className="secondary" onClick={() => open('How to play')}>
              <CircleHelp size={19} />
              How to play
            </button>
          </div>
        </div>
      </section>
      <section className="container games" aria-labelledby="select">
        <div className="catalog">
          <h2 id="select">
            <svg viewBox="0 0 26 20" width="29" aria-hidden="true">
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M4 0h2v2H4zm16 0h2v2h-2zM6 2h2v2H6zm12 0h2v2h-2zM6 6h2V4h10v2h2v2h3v2h3v7h-3v-5h-2v5H5v-5H3v5H0v-7h3V8h3zM7 9v3h3V9zm9 0v3h3V9zM5 17v3h5v-3zm11 0v3h5v-3z"
              />
            </svg>
            Choose your game
          </h2>
          <button className="map-link" onClick={() => open('Progress map')}>
            <Map size={17} />
            Progress map <ChevronRight size={17} />
          </button>
        </div>
        <div className="game-grid">
          {games.slice(0, 4).map((g, i) => {
            const Icon = icons[i],
              count = levelsWon(progress, i)
            return (
              <button key={g.name} className={'game-card theme' + i} onClick={() => select(i)}>
                <span className="sr-only">{count} of 3 levels cleared. </span>
                <span className={'cover art' + i}>
                  <span className="number">0{i + 1}</span>
                </span>
                <span className="card-copy">
                  <span className="eyebrow">
                    <Icon size={15} />
                    {g.topic}
                  </span>
                  <strong>{g.name}</strong>
                  <span className="hook">{g.hook}</span>
                  <span className="card-bottom">
                    <span className="stars">
                      {[0, 1, 2].map((l) => (
                        <Star
                          key={l}
                          size={19}
                          fill={cleared(progress, i, l) ? 'currentColor' : 'none'}
                          className={cleared(progress, i, l) ? 'lit' : ''}
                        />
                      ))}
                    </span>
                    <span className="play">
                      <Play size={15} fill="currentColor" strokeWidth={3} />
                      Play
                    </span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
        <button className={'boss-card theme4 ' + (unlocked ? 'open' : '')} onClick={() => select(4)}>
          <Avatar index={0} />
          <span className="boss-title">
            <span className="eyebrow">
              <Crown size={18} />
              Final Boss
            </span>
            <strong>{games[4].levels[0]}</strong>
          </span>
          <span className="boss-lock">
            {unlocked ? (
              <>
                <Play fill="currentColor" size={19} /> {cleared(progress, 4, 0) ? 'Rematch' : 'Face the CEO'}
              </>
            ) : (
              <>
                <LockKeyhole size={18} />
                Clear one level in each game
                <span className="marks">
                  {[0, 1, 2, 3].map((i) => (
                    <i className={levelsWon(progress, i) ? 'done' : ''} key={i} />
                  ))}
                </span>
                <b>{complete}/4</b>
              </>
            )}
            <ChevronRight size={18} />
          </span>
        </button>
      </section>
    </main>
  )
}
export function LevelSelect({
  game,
  progress,
  launch,
  close,
  showMap,
}: {
  game: number
  progress: Progress
  launch: Launch
  close: () => void
  showMap: () => void
}) {
  const [seed, setSeed] = useState('')
  const valid = seed === '' || /^\d{1,9}$/.test(seed)
  const g = games[game]
  const locked = game === 4 && !canPlay(progress, game, 0)
  return (
    <Dialog title={g.name} game={game} close={close}>
      <Voice index={[0, 2, 1, 0, 0][game]}>{g.intro}</Voice>
      {locked ? (
        <div className="stack">
          <h3>Clear one level in every game to unlock</h3>
          <p>
            You’ve cleared {cabinetsWon(progress)} of 4 games. Practice any standard level and score at least
            70 to win.
          </p>
          <button className="primary" onClick={showMap}>
            <Map size={19} />
            View progress map
          </button>
        </div>
      ) : (
        <>
          <div className="apart subhead">
            <h3>{game === 4 ? 'Boardroom battle' : 'Choose a level'}</h3>
            <small>{game === 4 ? '80 to win' : '70 to clear · 90 for bonus'}</small>
          </div>
          <div className="levels">
            {g.levels.map((name, l) => {
              const allowed = canPlay(progress, game, l),
                points = best(progress, game, l)
              return (
                <button
                  key={l}
                  disabled={!allowed || !valid}
                  onClick={() => launch({ game, level: l, seed: seed === '' ? newSeed() : Number(seed) })}
                >
                  <b>
                    {cleared(progress, game, l) ? (
                      <Check />
                    ) : !allowed ? (
                      <LockKeyhole size={18} />
                    ) : l >= 3 ? (
                      <Star size={20} />
                    ) : game === 4 ? (
                      <Crown />
                    ) : (
                      '0' + (l + 1)
                    )}
                  </b>
                  <span>
                    <small>{allowed ? levelName(game, l) : 'Clear a standard level to unlock'}</small>
                    {name}
                  </span>
                  {!!points && <small>{points} best</small>}
                  {allowed && <ChevronRight size={19} />}
                </button>
              )
            })}
          </div>
          <label className="seed-field">
            Simulation seed{' '}
            <input
              aria-label="Simulation seed"
              type="text"
              inputMode="numeric"
              maxLength={9}
              placeholder="Random"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
            />
          </label>
          {!valid && <p role="alert">Use up to nine digits, or leave empty for a new seed.</p>}
        </>
      )}
    </Dialog>
  )
}
export function ProgressMap({ progress, select }: { progress: Progress; select: (i: number) => void }) {
  return (
    <>
      <p>
        Clear any standard level in each game to reach the CEO. A win also opens that game’s bonus challenge.
      </p>
      <div className="levels">
        {games.map((g, i) => {
          const Icon = icons[i]
          return (
            <button key={i} className={'theme' + i} onClick={() => select(i)}>
              <b>
                <Icon />
              </b>
              <span>
                <small>
                  {i === 4
                    ? canPlay(progress, 4, 0)
                      ? 'Unlocked'
                      : 'Locked'
                    : levelsWon(progress, i) + ' of 3 levels cleared'}
                </small>
                {g.name}
              </span>
              <span className="stars">
                {g.levels.map((_, l) => (
                  <Star
                    key={l}
                    size={16}
                    className={cleared(progress, i, l) ? 'lit' : ''}
                    fill={cleared(progress, i, l) ? 'currentColor' : 'none'}
                  />
                ))}
              </span>
              <ChevronRight size={16} />
            </button>
          )
        })}
      </div>
    </>
  )
}
export function RunHeader({
  run,
  leave,
  restart,
  tutorial,
  skipIntro,
}: {
  run: Run
  leave: () => void
  restart: () => void
  tutorial: () => void
  skipIntro?: () => void
}) {
  const g = games[run.game],
    Icon = icons[run.game]
  return (
    <div className="run-top">
      <div className="apart">
        <button className="link" onClick={leave}>
          ‹ Arcade
        </button>
        <small>Seed {run.seed} · Synthetic data</small>
      </div>
      <div className="apart wrap">
        <div className="run-title">
          {run.game < 4 ? <span className={'cover art' + run.game} /> : <Avatar index={0} />}
          <div>
            <div className="eyebrow">
              <Icon size={17} />
              {g.name} · {levelName(run.game, run.level)}
            </div>
            <h1>{g.levels[run.level]}</h1>
          </div>
        </div>
        <div className="row wrap">
          <span className="target">
            <Star size={16} />
            {goal(run)} to win
          </span>
          {skipIntro ? (
            <button className="mini" onClick={skipIntro}>
              <Play size={15} />
              Skip tutorial
            </button>
          ) : (
            <>
              <button className="mini" onClick={tutorial}>
                <CircleHelp size={16} />
                Tutorial
              </button>
              <button className="mini" onClick={restart}>
                Restart
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
