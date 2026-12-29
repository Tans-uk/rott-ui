import {useSyncExternalStore} from 'react'

import {Platform, StatusBar} from 'react-native'

import {getScreenLayout, isDuo, subscribe} from './screenStore'

import {type EdgeInsets} from 'react-native-safe-area-context'

export interface CutOut {
  hasNotch: boolean
  hasDynamicIsland: boolean
}

/** Above the 20 of an iPhone without a cut-out, and the height of a plain Android status bar. */
const PLAIN_STATUS_BAR_MAX = 24
/** From here on it is a Dynamic Island: the largest inset of an iPhone with a notch is 50. */
const DYNAMIC_ISLAND_MIN = 51

const NONE: CutOut = {hasNotch: false, hasDynamicIsland: false}

/** The cut-out of an iPhone with these insets, which has it at a side in landscape. */
export const cutOutOf = ({top, right, bottom, left}: EdgeInsets): CutOut => {
  // Without a bottom inset there is a home button, and so no cut-out. Its status bar is 40 high
  // during a call.
  const inset = bottom > 0 ? Math.max(top, right, left) : 0

  return {hasNotch: inset > PLAIN_STATUS_BAR_MAX, hasDynamicIsland: inset >= DYNAMIC_ISLAND_MIN}
}

const readCutOut = (): CutOut => {
  if (Platform.OS === 'android') {
    // React Native reads currentHeight once, at start. It is 0 when the window has no insets yet or
    // the bar is hidden then, so the top inset counts as well.
    const height = Math.max(StatusBar.currentHeight ?? 0, getScreenLayout().insets.top)

    return {hasNotch: height > PLAIN_STATUS_BAR_MAX, hasDynamicIsland: false}
  }

  // An iPad has no cut-out, but since iPadOS 26 its top inset is over the limit. A Duo's strip and
  // status area are the layout's business, not these flags'.
  return Platform.OS === 'ios' && !Platform.isPad && !isDuo()
    ? cutOutOf(getScreenLayout().insets)
    : NONE
}

let seen = NONE

/**
 * The cut-out of this device. What was seen once stays: behind a fullScreen modal the page is out
 * of the window, where its insets can drop to 0. The same object while the answer is the same.
 */
export const getCutOut = (): CutOut => {
  const current = readCutOut()
  const hasNotch = seen.hasNotch || current.hasNotch
  const hasDynamicIsland = seen.hasDynamicIsland || current.hasDynamicIsland

  if (hasNotch !== seen.hasNotch || hasDynamicIsland !== seen.hasDynamicIsland) {
    seen = {hasNotch, hasDynamicIsland}
  }

  return seen
}

/** getCutOut for a component; re-renders it only when the answer changes. */
export const useCutOut = (): CutOut => useSyncExternalStore(subscribe, getCutOut)

/** Forgets what was seen, for tests. */
export const resetCutOut = (): void => {
  seen = NONE
}
