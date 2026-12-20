import {useWindowDimensions} from 'react-native'

/**
 * Layout for a system text size above the default (iOS Larger Text, Android Font size).
 *
 * The library's font sizes follow the system size, so a label can outgrow a box drawn for the
 * default size. Labels are not changed here: a one-line label still ends in "..." when it does
 * not fit. At the default size and below, every value here is what the components drew before,
 * so nothing changes there.
 *
 * `canGrow`: whether a box may grow, given the app's own resolved style. An app `maxHeight`, or a
 * `minHeight` that is not a number of points (a percentage), keeps the box as at the default size.
 *
 * `boxHeight`: for a box that can grow with its text (a badge, a chip, a button), the fixed height
 * becomes a minimum: the larger of that height and the app's own `minHeight`, so the box is never
 * shorter than the app asked for. The large-text value also clears `height`, so it can go after a
 * style that sets one.
 */
/**
 * Corner radius of a pill that grows with its text. React Native reduces radii that do not fit the
 * box (the CSS corner-overlap rule) to half its shorter side, so this stays a pill at any height.
 */
export const PILL_RADIUS = 9999

export const useLargeText = () => {
  const {fontScale} = useWindowDimensions()
  const large = fontScale > 1

  return {
    large,
    canGrow: (app?: {minHeight?: unknown; maxHeight?: unknown}) =>
      large &&
      app?.maxHeight === undefined &&
      (app?.minHeight === undefined || Number.isFinite(app.minHeight)),
    boxHeight: (height: number, appMinHeight?: number) =>
      large ? {height: undefined, minHeight: Math.max(height, appMinHeight ?? height)} : {height},
  }
}
