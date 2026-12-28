import { Check, Eye, Flag, Mail, MessagesSquare, ScanSearch, X } from 'lucide-react'
import { allocate } from '../engine/attribution'
import { usd } from '../engine/core'
import {
  Box,
  Pointer,
  ResultBar,
  Screen,
  Text,
  Track,
  accent,
  mint,
  gold,
  muted,
  coral,
  tween,
  type Slide,
} from './graphics'

export const detectiveSlides: Slide[] = [
  {
    voice: 'detective-1',
    title: 'Check each touch',
    action:
      'Open every event in time order. Use the brief to decide what counts. Here the same email click appears twice. Tap Remove from credit on the copy.',
    lesson:
      'Two rows can describe one click. Counting both would give email extra weight under a linear rule.',
    visual: (t) => {
      const open = t >= 0.22,
        removed = t >= 0.69
      return (
        <Screen title="Event trail" tag={open ? '3/3 SEEN' : '2/3 SEEN'}>
          <path d="M30 64V145" stroke="#655790" strokeWidth="2" />
          {['Social click', 'Email click', 'Email click'].map((label, i) => {
            const y = 63 + 39 * i
            const Icon = i === 2 && removed ? X : Eye
            return (
              <g key={i}>
                {i === 2 && <Box x={13} y={124} w={334} h={98} lit={open} />}
                <circle cx={30} cy={y} r={12} fill="#392c5a" />
                <Icon x={21} y={y - 9} size={18} color={removed && i === 2 ? coral : accent} />
                <Text x={54} y={y + 5} color={removed && i === 2 ? muted : '#fff'}>
                  {label}
                </Text>
                <Text x={330} y={y + 5} align="end" size={14} mono color={i ? gold : muted}>
                  {i ? '#82 · +6h' : '#45 · +2h'}
                </Text>
              </g>
            )
          })}
          {open && (
            <>
              <Text x={54} y={168} size={14} color={muted}>
                Same event ID and timestamp.
              </Text>
              <Box x={53} y={178} w={220} h={32} lit color={removed ? mint : accent} />
              <Text x={163} y={200} align="middle" size={15} color={removed ? mint : accent}>
                {removed ? 'Removed from credit' : 'Remove from credit'}
              </Text>
              {removed && <Check x={286} y={182} size={23} color={mint} />}
            </>
          )}
          {removed && <path d="M51 141h89" stroke={coral} strokeWidth="2" />}
          <Pointer
            t={t}
            x={155 + 46 * tween(t, 0.34, 0.67)}
            y={142 + 50 * tween(t, 0.34, 0.67)}
            taps={[0.22, 0.69]}
          />
        </Screen>
      )
    },
  },
  {
    voice: 'detective-2',
    title: 'Follow the same $120',
    action:
      'Switch the credit rule from Linear to Last touch. Watch the $60 on Social move to Email. File the report using the rule in the client brief.',
    lesson:
      'The rule redistributes one order. Giving Email all $120 still leaves open whether this customer would have bought anyway.',
    visual: (t) => {
      const last = t >= 0.4
      const amounts = allocate(2, last ? 1 : 2, 120)
      return (
        <Screen title="Credit ledger" tag="1 ORDER">
          {['Linear', 'Last touch'].map((rule, i) => (
            <g key={rule}>
              <Box x={16 + i * 168} y={51} w={160} h={32} lit={last === !!i} />
              <Text x={96 + 168 * i} y={73} align="middle" color={last === !!i ? accent : muted}>
                {rule}
              </Text>
            </g>
          ))}
          {[MessagesSquare, Mail].map((Icon, i) => {
            const y = 110 + 41 * i,
              color = i ? accent : gold
            return (
              <g key={i}>
                <Icon x={20} y={y - 14} size={19} color={color} />
                <Text x={46} y={y}>
                  {i ? 'Email' : 'Social'}
                </Text>
                <Track
                  x={113}
                  width={142}
                  y={y - 5}
                  color={color}
                  value={0.5 + (i ? 0.5 : -0.5) * tween(t, 0.4, 0.65)}
                />
                <Text x={335} y={y + 1} mono size={17} align="end" color={color}>
                  {usd(amounts[i])}
                </Text>
              </g>
            )
          })}
          <ResultBar label="Total credit" value="100% · $120" color={mint} />
          <Pointer t={t} x={84 + 208 * tween(t, 0.04, 0.39)} y={69} taps={[0.4]} />
        </Screen>
      )
    },
  },
  {
    voice: 'detective-3',
    title: 'Flag a blind spot',
    action:
      'Look for a clue that the tracked journey is incomplete. Select its event and tap Flag blind spot. Once you’ve audited the full trail, file your report.',
    lesson:
      'The customer saw a poster before the first tracked click. A missing exposure can change the story. A holdout can help estimate lift.',
    visual: (t) => {
      const flagged = t >= 0.57
      return (
        <Screen title="Customer interview" tag="CLUE">
          <ScanSearch x={22} y={57} size={24} color={accent} />
          <Text x={56} y={75}>
            Social click
          </Text>
          <Text x={337} y={75} align="end" color={muted} size={14}>
            First tracked
          </Text>
          <Box y={89} h={75} lit={flagged} />
          <Text x={31} y={118}>
            “I saw the <tspan fill={gold}>street poster</tspan> first.
          </Text>
          <Text x={31} y={143}>
            That’s why I clicked the ad.”
          </Text>
          <Box y={178} x={67} w={226} h={42} color={gold} lit={flagged} />
          <Flag x={89} y={189} size={19} color={flagged ? gold : muted} fill={flagged ? gold : 'none'} />
          <Text x={190} y={205} color={flagged ? gold : '#fff'} align="middle">
            {flagged ? 'Flagged' : 'Flag blind spot'}
          </Text>
          <Pointer
            t={t}
            x={189 + 55 * tween(t, 0.26, 0.55)}
            y={112 + 83 * tween(t, 0.26, 0.55)}
            taps={[0.57]}
          />
        </Screen>
      )
    },
  },
]
