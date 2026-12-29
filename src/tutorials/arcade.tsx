import { Check, Crown, LockKeyhole, Play, Star, Zap } from 'lucide-react'
import { games } from '../engine/core'
import {
  Box,
  Face,
  Pointer,
  ResultBar,
  Screen,
  Text,
  Tile,
  Track,
  accent,
  gold,
  ink,
  mint,
  muted,
  tween,
  type Slide,
} from './graphics'

export const arcade: Slide[] = [
  {
    voice: 'arcade-1',
    title: 'Pick your first game',
    action:
      'Choose a tour above to see a game in action. In the arcade, tap a cabinet and pick any standard level, or use Quick Play for a surprise.',
    lesson:
      'Max wants credit for every sale. Try Lift Lab to find out how many extra orders an offer might have caused.',
    visual: (t) => {
      const chosen = t >= 0.4
      return (
        <Screen title="Choose your game" tag="ARCADE">
          {[0, 1, 2, 3].map((i) => {
            const x = 16 + (i % 2) * 169,
              y = 53 + Math.floor(i / 2) * 61
            return (
              <g key={i} className={'demo-card theme' + i}>
                <Box x={x} y={y} w={158} h={53} lit={chosen && i === 2} />
                <Tile x={x + 8} y={y + 10} width={58} game={i} selected={chosen && i === 2} />
                <Text x={x + 75} y={y + 23} size={15} color={accent}>
                  {['Budget', 'Attribution', 'Lift', 'Causality'][i]}
                </Text>
                <Text x={x + 75} y={y + 40} size={15}>
                  {['Boss', 'Detective', 'Lab', 'Court'][i]}
                </Text>
                {chosen && i === 2 && <Check x={x + 135} y={y + 16} size={18} color={mint} />}
              </g>
            )
          })}
          {chosen ? (
            <g>
              <Box y={181} h={41} color={mint} lit />
              <Text x={28} y={207} size={16}>
                <tspan fill={mint}>01 </tspan>
                {games[2].levels[0]}
              </Text>
              <Play x={312} y={193} size={17} color={mint} fill={mint} />
            </g>
          ) : (
            <Text x={180} y={207} align="middle" color={muted}>
              Choose a cabinet to see its levels
            </Text>
          )}
          <Pointer
            t={t}
            x={114 + 184 * tween(t, 0.47, 0.72)}
            y={141 + 62 * tween(t, 0.47, 0.72)}
            taps={[0.4, 0.79]}
          />
        </Screen>
      )
    },
  },
  {
    voice: 'arcade-2',
    title: 'Earn a star',
    action:
      'Score 70 out of 100 to clear a standard level. Your first win in a game opens its bonus challenges. Aim for 90 there.',
    lesson:
      'Only your best score per level counts toward XP. Replaying a seed lets you try a different move with the same starting conditions.',
    visual: (t) => {
      const score = Math.round(85 * tween(t, 0.08, 0.7)),
        won = score >= 70
      return (
        <Screen title={won ? 'Level cleared!' : 'Round score'} tag="EXAMPLE">
          <Star x={24} y={59} size={53} color={gold} fill={won ? gold : 'none'} strokeWidth={1.8} />
          <Text x={91} y={104} size={48} color={gold} mono>
            {score}
          </Text>
          <Text x={157} y={102} size={22} color={muted}>
            / 100
          </Text>
          <Zap x={250} y={79} size={22} color={mint} fill={mint} />
          <Text x={335} y={96} color={mint} align="end">
            +{score} XP
          </Text>
          <Track y={135} value={score / 100} color={gold} />
          <line x1="242.4" y1="124" x2="242.4" y2="146" stroke="white" strokeWidth="2" />
          <Text x={242} y={165} align="middle" color={muted} size={14}>
            70 to clear
          </Text>
          <ResultBar
            label="Bonus challenge"
            value={won ? 'Unlocked!' : 'Locked'}
            color={won ? mint : muted}
          />
        </Screen>
      )
    },
  },
  {
    voice: 'arcade-3',
    title: 'Face the CEO',
    action:
      'Clear one level in each of the four games. Select The $10 Million Question to take on Max. You need 80 points to win.',
    lesson:
      'Max claims his ads caused all the growth. Combine the four methods to show the board what the evidence can support.',
    visual: (t) => {
      const n = Math.min(4, Math.floor(t * 5.6))
      const Icon = n === 4 ? Crown : LockKeyhole
      return (
        <Screen title="The $10 Million Question" tag={n + '/4'}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={i < n ? 1 : 0.54}>
              <Tile game={i} x={19 + i * 83} y={58} width={72} selected={i < n} />
              <Star x={41 + 83 * i} y={92} size={27} color={gold} strokeWidth={2} fill={i < n ? gold : ink} />
            </g>
          ))}
          <Box y={138} h={82} color={gold} lit={n === 4} />
          <Face index={0} x={29} y={150} size={58} />
          <Text x={101} y={168} size={14} color={gold} mono>
            FINAL BOSS
          </Text>
          <Text x={101} y={195} size={20}>
            {n === 4 ? 'CEO unlocked!' : 'Collect four stars'}
          </Text>
          <Icon x={296} y={163} size={30} color={n === 4 ? gold : muted} />
        </Screen>
      )
    },
  },
]
