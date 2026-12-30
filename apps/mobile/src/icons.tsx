import Svg, { Path } from 'react-native-svg'

const paths = {
  down: 'M6 9l6 6 6-6',
  back: 'M20 12H4 M11 5l-7 7 7 7',
  index: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  library: 'M3 4h4v16H3z M10 4h3v16h-3z M16 5l3-1 3 15-3 1z',
  stats: 'M4 20V10h4v10H4z M10 20V4h4v16h-4z M16 20v-7h4v7h-4z',
  settings: 'M3 7h4m6 0h8M3 17h8m6 0h4M7 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M11 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  cards: 'M6 9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z M2 16V6a3 3 0 0 1 3-3h12 M10 12h8m-8 4h5'
}

export type IconName = keyof typeof paths

export function Icon({ name, color, size = 24 }: { name: IconName; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d={paths[name]} fill="none" stroke={color} strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}
