import {I18nManager} from 'react-native'

/**
 * Anchors an indicator to the physical left edge of its container.
 *
 * `onLayout` reports `x` from the physical left, and the indicator moves with `translateX`
 * (physical too). In RTL, React Native swaps the `left` style to the start edge, which is the
 * right edge, so `left: 0` would put the origin on the wrong side. `end` is the physical left
 * in RTL and is not swapped, so it restores the origin. When the app turned the swap off,
 * `left` is already physical.
 */
export const getIndicatorAnchor = (): {left: number} | {end: number} =>
  I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL ? {end: 0} : {left: 0}
