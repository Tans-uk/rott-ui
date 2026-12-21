import {createContext, useContext, type Context} from 'react'

import {Dimensions, Platform} from 'react-native'

import {getScreenLayout} from '../layout/screenStore'

import {
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  useSafeAreaFrame,
  useSafeAreaInsets,
  type EdgeInsets,
  type Rect,
} from 'react-native-safe-area-context'

const NO_INSETS: EdgeInsets = {top: 0, bottom: 0, left: 0, right: 0}

// The package's contexts, or empty stand-ins made once when it exports none: a hand-written mock
// of the package in an app's tests often has only the hooks, and useContext(undefined) throws.
const FrameContext: Context<Rect | null> = SafeAreaFrameContext ?? createContext<Rect | null>(null)
const InsetsContext: Context<EdgeInsets | null> =
  SafeAreaInsetsContext ?? createContext<EdgeInsets | null>(null)

/** The insets for a frame, with the first-render correction described at useSafeArea. */
const correctedInsets = (frame: Rect, insets: EdgeInsets): EdgeInsets => {
  // On a Duo the screen's size stays that of the outer screen after opening, so nothing can be
  // worked out from it.
  if (getScreenLayout().isDuo) return insets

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
 * every render after that uses what useSafeAreaInsets returns. On a Duo every render does.
 */
export const useSafeArea = (): EdgeInsets =>
  correctedInsets(useSafeAreaFrame(), useSafeAreaInsets())

/**
 * useSafeArea for a component that may sit outside a SafeAreaProvider: there it gets no insets
 * (all 0) instead of an error. The same holds when the package exports no contexts at all.
 */
export const useOptionalSafeArea = (): EdgeInsets => {
  const frame = useContext(FrameContext)
  const insets = useContext(InsetsContext)

  return frame && insets ? correctedInsets(frame, insets) : NO_INSETS
}
