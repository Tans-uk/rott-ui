import {useWindowDimensions} from 'react-native'

/**
 * Layout for a system text size above the default (iOS Larger Text, Android Font size).
 *
 * The library's font sizes follow the system size, so a label can outgrow a box drawn for the
 * default size. At the default size and below, every value here is what the components drew
 * before, so nothing changes there.
 *
 * - `shrinkToFit`: text props that let a one-line label get smaller until it fits instead of
 *   ending in "...". Do not spread them on a label directly: `FittingLabel` applies them only to a
 *   label that fits its width at the normal text size, so it never gets smaller than that size.
 *   `minimumFontScale` (the normal size) is honoured only by the old architecture on iOS; on the
 *   new architecture (required by the reanimated version this package needs) React Native ignores
 *   it on both platforms and would shrink down to 4 points, which is why `FittingLabel` measures.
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
