import {useWindowDimensions} from 'react-native'

/**
 * Layout for a system text size above the default (iOS Larger Text, Android Font size).
 *
 * The library's font sizes follow the system size, so a label can outgrow a box drawn for the
 * default size. At the default size and below, every value here is what the components drew
 * before, so nothing changes there.
 *
 * - `shrinkToFit`: text props for a one-line label in a width it does not choose (a tab, a bar
 *   item, a title between two icons). The text gets smaller until it fits instead of ending in
 *   "...". The smallest scale is the default size, which the label was laid out for. React Native
 *   honours `minimumFontScale` only on the old architecture on iOS; on the new architecture, on
 *   both platforms, the floor is 4 points, and the text still stops at the first size that fits.
 * - `boxHeight`: for a box that can grow with its text (a badge, a chip, a button), the fixed
 *   height becomes a minimum. The large-text value also clears `height`, so it can go after a
 *   style that sets one.
 */
export const useLargeText = () => {
  const {fontScale} = useWindowDimensions()
  const large = fontScale > 1

  return {
    large,
    shrinkToFit: large ? {adjustsFontSizeToFit: true, minimumFontScale: 1 / fontScale} : undefined,
    boxHeight: (height: number) => (large ? {height: undefined, minHeight: height} : {height}),
  }
}
