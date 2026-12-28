import { Car, CloudRain, FileText, Gavel, Umbrella } from 'lucide-react'
import { Box, Pointer, Screen, Text, accent, gold, mint, muted, tween, type Slide } from './graphics'

export const courtSlides: Slide[] = [
  {
    voice: 'court-1',
    title: 'Unseal the exhibits',
    action:
      'Max says umbrella sales cause taxi rides. Tap all three exhibits. Which event came first, and what else changed that day?',
    lesson:
      'Rain came first. It can send people to umbrella stands and taxi queues. Two rising counts alone cannot establish a causal link.',
    visual: (t) => {
      const times = [0.2, 0.45, 0.71],
        n = times.filter((a) => a <= t).length
      return (
        <Screen title="Exhibits" tag={n + '/3 OPEN'}>
          {['Rain starts at noon.', 'Umbrella sales jump.', 'Taxi rides rise, too.'].map((label, i) => {
            const y = 53 + i * 58,
              revealed = i < n
            return (
              <g key={i}>
                <Box y={y} h={48} lit={revealed} />
                <FileText x={29} y={y + 13} size={22} color={revealed ? accent : muted} />
                <Text x={61} y={y + 30} size={16} color={revealed ? accent : muted} mono>
                  {'ABC'[i]}
                </Text>
                <Text x={88} y={y + 30}>
                  {revealed ? label : 'Unseal exhibit ' + 'ABC'[i]}
                </Text>
              </g>
            )
          })}
          <Pointer t={t} x={265} y={76 + 58 * (tween(t, 0.25, 0.44) + tween(t, 0.49, 0.69))} taps={times} />
        </Screen>
      )
    },
  },
  {
    voice: 'court-2',
    title: 'Draw two arrows',
    action:
      'Tap Rain, then Umbrellas. Tap Rain again, then Taxis. If an arrow goes the wrong way, select the link below the map to erase it.',
    lesson:
      'Rain is a shared cause. This path can explain why umbrellas and rides move together even if buying an umbrella has no effect on taxi use.',
    visual: (t) => {
      const a = tween(t, 0.21, 0.37),
        b = tween(t, 0.44, 0.58),
        c = tween(t, 0.64, 0.8)
      return (
        <Screen title="Evidence map" tag={Number(t >= 0.37) + Number(t >= 0.8) + ' LINKS'}>
          {[0, 1].map((i) => {
            const draw = tween(t, i ? 0.8 : 0.37, i ? 0.91 : 0.5)
            return (
              <g
                key={i}
                transform={i ? 'translate(360 0) scale(-1 1)' : undefined}
                opacity={draw > 0.01 ? 1 : 0}
              >
                <line
                  x1="157"
                  y1="98"
                  x2={157 - 66 * draw}
                  y2={98 + 66 * draw}
                  stroke={gold}
                  strokeWidth="3.5"
                />
                <path
                  d="M-9 -3L-9 9L3 9Z"
                  fill={gold}
                  transform={'translate(' + (157 - 66 * draw) + ' ' + (98 + 66 * draw) + ')'}
                />
              </g>
            )
          })}
          {[CloudRain, Umbrella, Car].map((Icon, i) => {
            const x = [116, 12, 202][i],
              y = i ? 174 : 54,
              active = i === 0 ? (t > 0.17 && t < 0.37) || (t > 0.61 && t < 0.8) : t >= (i === 1 ? 0.37 : 0.8)
            return (
              <g key={i}>
                <Box x={x} y={y} w={i ? 146 : 128} h={44} lit={active} />
                <Icon x={x + 11} y={y + 10} size={24} color={accent} />
                <Text x={x + 43} y={y + 28} size={16}>
                  {['Rain', 'Umbrellas', 'Taxis'][i]}
                </Text>
              </g>
            )
          })}
          <Pointer
            t={t}
            x={185 - 87 * (a - b) + 87 * c}
            y={81 + 111 * (a - b + c)}
            taps={[0.18, 0.37, 0.61, 0.8]}
          />
        </Screen>
      )
    },
  },
  {
    voice: 'court-3',
    title: 'Rule on the claim',
    action:
      'Stamp the verdict that fits the evidence. Here, choose Misleading and request a comparison of days with similar rainfall.',
    lesson:
      'A shared cause distorts this comparison. Matching on rain addresses one source of bias. Other differences may still matter.',
    visual: (t) => {
      const stamped = t >= 0.33,
        checked = t >= 0.71
      return (
        <Screen title="Stamp your verdict" tag="RULING">
          <g transform={'rotate(' + -4 * tween(t, 0.33, 0.41) + ' 180 90)'}>
            <Box x={61} y={63} w={238} h={55} lit={stamped} />
            <Gavel x={79} y={74} color={stamped ? accent : muted} size={31} />
            <Text x={194} y={98} size={21} color={stamped ? accent : muted} align="middle" mono>
              MISLEADING
            </Text>
          </g>
          <Text x={18} y={153} size={15} color={muted}>
            Order stronger evidence
          </Text>
          <Box y={167} h={50} lit={checked} color={mint} />
          <Text x={180} y={198} size={16} align="middle" color={checked ? mint : '#fff'}>
            Compare days with similar rain
          </Text>
          <Pointer t={t} x={243} y={100 + 99 * tween(t, 0.42, 0.69)} taps={[0.33, 0.71]} />
        </Screen>
      )
    },
  },
]
