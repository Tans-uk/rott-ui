import {processColor} from 'react-native'

export interface GradientStop {
  offset: number
  stopColor: string
  stopOpacity: number
}

/**
 * Spreads colours evenly from left to right, as stops for react-native-svg. It takes a stop's
 * transparency from the opacity alone and ignores the one inside a colour, so the two are split.
 */
export const gradientStops = (colors: (string | number)[]): GradientStop[] => {
  const stops = colors.flatMap((color) => {
    const argb = processColor(color)
    if (typeof argb !== 'number') return []

    return {
      stopColor: `#${(argb & 0xffffff).toString(16).padStart(6, '0')}`,
      stopOpacity: (argb >>> 24) / 255,
    }
  })
  // A gradient with a single stop is not drawn everywhere.
  const spread = stops.length === 1 ? [stops[0]!, stops[0]!] : stops

  return spread.map((stop, index) => ({offset: index / (spread.length - 1), ...stop}))
}
