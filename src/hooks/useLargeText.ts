import {useWindowDimensions} from 'react-native'

/**
 * Layout for a system text size above the default (iOS Larger Text, Android Font size).
 *
 * The library's font sizes follow the system size, so a label can outgrow a box drawn for the
 * default size. Labels are not changed here: a one-line label still ends in "..." when it does
 * not fit. At the default size and below, every value here is what the components drew before,
 * so nothing changes there.
 *
 * `boxHeight`: for a box that can grow with its text (a badge, a chip, a button), the fixed height
 * becomes a minimum. The large-text value also clears `height`, so it can go after a style that
 * sets one.
 */
export const useLargeText = () => {
  const {fontScale} = useWindowDimensions()
  const large = fontScale > 1

  return {
    large,
    boxHeight: (height: number) => (large ? {height: undefined, minHeight: height} : {height}),
  }
}
