import {useSyncExternalStore} from 'react'

import {Platform, StatusBar} from 'react-native'

import {type Size} from './screenLayout'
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
/**
 * With Display Zoom iOS gives the same screen fewer points, and the insets shrink with it: 43 at
 * most for a notch, 48 at least for a Dynamic Island. Worked out from the scale, not measured.
 */
const ZOOMED_DYNAMIC_ISLAND_MIN = 46
/** The narrowest iPhone with a cut-out. A narrower window is one with Display Zoom. */
const NARROWEST_WITH_CUT_OUT = 375

const NONE: CutOut = {hasNotch: false, hasDynamicIsland: false}

/** The cut-out of an iPhone with these insets and window; in landscape it is at a side. */
export const cutOutOf = ({top, right, bottom, left}: EdgeInsets, window: Size): CutOut => {
  // Without a bottom inset there is a home button, and so no cut-out. Its status bar is 40 high
  // during a call.
  const inset = bottom > 0 ? Math.max(top, right, left) : 0
  const zoomed = Math.min(window.width, window.height) < NARROWEST_WITH_CUT_OUT
  const islandMin = zoomed ? ZOOMED_DYNAMIC_ISLAND_MIN : DYNAMIC_ISLAND_MIN

  return {hasNotch: inset > PLAIN_STATUS_BAR_MAX, hasDynamicIsland: inset >= islandMin}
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
  if (Platform.OS !== 'ios' || Platform.isPad || isDuo()) return NONE

  const {insets, window} = getScreenLayout()

  return cutOutOf(insets, window)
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
