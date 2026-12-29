import type {ViewStyle} from 'react-native'

type Heights = Pick<ViewStyle, 'height' | 'minHeight' | 'maxHeight'>

/** The app's own value, also when that is no number of points: then there is none to count. */
const points = (name: keyof Heights, own: Heights, app?: Heights) => {
  const value = app?.[name] ?? own[name]

  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

/**
 * The height a column should count for a button: that of the app's style or else its own, kept
 * between `minHeight` and `maxHeight`. Undefined for a height that is no number of points.
 */
export const countedHeight = (own: Heights, app?: Heights): number | undefined => {
  const height = points('height', own, app)
  if (height === undefined) return undefined

  return Math.max(
    points('minHeight', own, app) ?? 0,
    Math.min(points('maxHeight', own, app) ?? Infinity, height)
  )
}
