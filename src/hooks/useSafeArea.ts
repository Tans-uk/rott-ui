import {useContext} from 'react'

import {Dimensions, Platform} from 'react-native'

import {
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  useSafeAreaFrame,
  useSafeAreaInsets,
  type EdgeInsets,
  type Rect,
} from 'react-native-safe-area-context'

const NO_INSETS: EdgeInsets = {top: 0, bottom: 0, left: 0, right: 0}

/** The insets for a frame, with the first-render correction described at useSafeArea. */
const correctedInsets = (frame: Rect, insets: EdgeInsets): EdgeInsets => {
  const {height: frameHeight, y: frameOffsetY, width: frameWidth, x: frameOffsetX} = frame

  const {height, width} = Dimensions.get('screen')

  if (Platform.OS === 'android' && Platform.Version <= 27) return insets

  if (Math.abs(height - frameHeight) < 1 && Math.abs(width - frameWidth) < 1) return insets

  return {
    top: frameOffsetY,
    bottom: height - (frameHeight + frameOffsetY),
    left: frameOffsetX,
    right: width - (frameWidth + frameOffsetX),
  }
}

/**
 * useSafeArea
 * Removes the flicker caused by useSafeAreaInsets from react-native-safe-area-context
 * returning wrong values on the first render.
 *
 * For example, `const insets = useSafeAreaContext()` returns {top: 0, bottom: 0, left: 0,
 * right: 0} on the first render even when the real insets are non-zero. So the first
 * render's insets are computed from useSafeAreaFrame and the device dimensions, and
 * every render after that uses what useSafeAreaInsets returns.
 */
export const useSafeArea = (): EdgeInsets =>
  correctedInsets(useSafeAreaFrame(), useSafeAreaInsets())

/**
 * useSafeArea for a component that may sit outside a SafeAreaProvider: there it gets no insets
 * (all 0) instead of an error.
 */
export const useOptionalSafeArea = (): EdgeInsets => {
  const frame = useContext(SafeAreaFrameContext)
  const insets = useContext(SafeAreaInsetsContext)

  return frame && insets ? correctedInsets(frame, insets) : NO_INSETS
}
