import { Check, FileText, FolderOpen, ShieldAlert } from 'lucide-react'
import { exhibits, forecast, slots } from '../engine/boss'
import { equal } from '../engine/budget'
import { compact } from '../engine/core'
import {
  Box,
  Face,
  Pointer,
  ResultBar,
  Screen,
  Text,
  Track,
  coral,
  gold,
  mint,
  muted,
  purple,
  tween,
  type Slide,
} from './graphics'

const stressTests = Array.from({ length: 6 }, (_, i) => forecast(41239, equal, -5 * i))

export const bossSlides: Slide[] = [
  {
    voice: 'boss-1',
    title: 'Match evidence to a job',
    action:
      'Pick a slot in the board brief, then tap an exhibit to file it. For example, a journey log can describe how a sale was credited. Fill all three slots.',
    lesson:
      'Each source has limits. A log records touchpoints. Proving that marketing caused last year’s growth would require a credible comparison.',
    visual: (t) => {
      const selected = t > 0.22,
        filed = t > 0.67
      return (
        <Screen title="Board brief" tag="ROUND 1">
          <Box y={54} h={76} lit={selected} />
          <FolderOpen x={28} y={67} size={19} color={gold} />
          <Text x={56} y={83} size={15}>
            {slots[1]}
          </Text>
          <Text x={56} y={112} size={17} color={filed ? mint : muted}>
            {filed ? exhibits[1][0] : 'Choose an exhibit'}
          </Text>
          {filed && <Check x={302} y={90} size={24} color={mint} />}
          <Text x={17} y={157} size={15} color={muted}>
            Exhibits
          </Text>
          <Box y={169} h={50} lit={filed} color={mint} />
          <FileText x={29} y={182} size={23} color={purple} />
          <Text x={62} y={200}>
            {exhibits[1][0]}
          </Text>
          <Text x={329} y={200} align="end" color={filed ? mint : muted}>
            {filed ? 'Filed' : 'Select'}
          </Text>
          <Pointer
            t={t}
            x={216 + 50 * tween(t, 0.31, 0.66)}
            y={103 + 92 * tween(t, 0.31, 0.66)}
            taps={[0.22, 0.67]}
          />
        </Screen>
      )
    },
  },
  {
    voice: 'boss-2',
    title: 'Reserve a comparison group',
    action:
      'Choose a random holdout that fits the channel. For broad media, use enough matched regions, randomize within pairs and keep ads out of control regions.',
    lesson:
      'Move Comparison share to reserve enough controls for precision. A new holdout can test future spending. It cannot recover last year’s missing comparison.',
    visual: (t) => {
      const share = 15 + 5 * Math.round(7 * tween(t, 0.2, 0.7))
      return (
        <Screen title="Test plan" tag="ROUND 2">
          <Box y={54} lit />
          <Check x={27} y={63} size={22} color={mint} />
          <Text x={60} y={80}>
            Random matched regions
          </Text>
          <Text x={23} y={124}>
            Comparison share
          </Text>
          <Text x={337} y={124} color={gold} align="end" mono>
            {share}%
          </Text>
          <Track y={145} value={(share - 5) / 45} color={gold} knob />
          <rect x={20} y={174} width="320" height="12" rx={3} fill={purple} />
          <rect x={20} y={174} width={share * 3.2} height="12" rx={3} fill={gold} />
          <Text x={20} y={211} color={gold}>
            {share}% control
          </Text>
          <Text x={340} y={211} color={purple} align="end">
            {100 - share}% treatment
          </Text>
          <Pointer t={t} x={24 + (312 * (share - 5)) / 45} y={147} taps={[0.2, 0.7]} />
        </Screen>
      )
    },
  },
  {
    voice: 'boss-3',
    title: 'Stress-test the $10M plan',
    action:
      'Tune your mix. Drag Stress response all the way left to −25% before committing. Watch how an equal split can go from a profit to a loss.',
    lesson:
      'This scenario reduces the modeled revenue from ads while holding costs fixed. It shows how much the plan depends on the assumptions.',
    visual: (t) => {
      const k = Math.round(5 * tween(t, 0.23, 0.75)),
        f = stressTests[k]
      return (
        <Screen title="Equal split" tag="ROUND 3">
          <Text x={18} y={70} color={muted}>
            Modeled profit
          </Text>
          <Text x={342} y={70} color={mint} align="end" mono>
            {compact(f.expected)}
          </Text>
          <ShieldAlert x={17} y={99} size={21} color={gold} />
          <Text x={47} y={115}>
            Stress response
          </Text>
          <Text x={342} y={115} align="end" mono color={gold}>
            {-5 * k}%
          </Text>
          <Track y={138} value={0.5 - k / 10} color={gold} knob />
          <Text x={20} y={167} size={14} color={muted}>
            −25%
          </Text>
          <Text x={340} y={167} size={14} align="end" color={muted}>
            +25%
          </Text>
          <ResultBar
            label="Stressed profit"
            value={compact(f.stressed)}
            color={f.stressed < 0 ? coral : mint}
          />
          <Pointer t={t} x={180 - 31.2 * k} y={139} taps={[0.23, 0.75]} />
        </Screen>
      )
    },
  },
  {
    voice: 'boss-4',
    title: 'Deliver your recommendation',
    action:
      'Set a growth statement and a spending decision. Check the board minutes, then tap Face the CEO. Each point you earn reduces Max’s confidence.',
    lesson:
      'Separate what happened last year from what you would fund next. Score at least 80 across four rounds to bring Max down to 20% or less.',
    visual: (t) => {
      const hp = 100 - Math.round(80 * tween(t, 0.42, 0.85))
      return (
        <Screen title="Board minutes" tag="ROUND 4">
          <Face index={0} x={20} y={60} size={61} />
          <Text x={99} y={79}>
            CEO confidence
          </Text>
          <Text x={338} y={79} mono color={hp > 20 ? coral : mint} align="end">
            {hp}%
          </Text>
          <Track x={99} y={105} width={233} value={hp / 100} color={hp > 20 ? coral : mint} />
          <Text x={180} y={157} align="middle" color={muted}>
            Growth statement + spending decision
          </Text>
          <Box x={60} y={177} w={240} h={42} color={hp > 20 ? gold : mint} lit />
          <Text x={180} y={204} align="middle" color={hp > 20 ? gold : mint} size={18}>
            {hp > 20 ? 'Face the CEO' : '80 pts · CEO defeated!'}
          </Text>
          <Pointer t={t} x={237} y={203} />
        </Screen>
      )
    },
  },
]
