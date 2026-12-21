import {Dimensions} from 'react-native'

import NativeRottScreen, {type NativeState} from '../specs/NativeRottScreen'
import {
  isSameLayout,
  toScreenLayout,
  type NativeScreenState,
  type ScreenLayout,
  type Size,
} from './screenLayout'

import {type EdgeInsets} from 'react-native-safe-area-context'

type WindowMetrics = {window: Size; insets: EdgeInsets}

const NO_INSETS: EdgeInsets = {top: 0, right: 0, bottom: 0, left: 0}

/** Codegen cannot express the two sides, so the module's type says string. */
const fromModule = (state: NativeState | null): NativeScreenState | null =>
  state && {
    ...state,
    sideBarEdge:
      state.sideBarEdge === 'left' || state.sideBarEdge === 'right' ? state.sideBarEdge : null,
  }

let nativeState: NativeScreenState | null = null
/** Null until RottProvider mounts; the live window without insets stands in. */
let windowMetrics: WindowMetrics | null = null
let layout: ScreenLayout | null = null
const listeners = new Set<() => void>()

/** The current layout: the same object for as long as its values are the same. */
export const getScreenLayout = (): ScreenLayout => {
  const next = toScreenLayout(
    nativeState,
    windowMetrics?.window ?? Dimensions.get('window'),
    windowMetrics?.insets ?? NO_INSETS
  )

  if (!layout || !isSameLayout(layout, next)) layout = next

  return layout
}

const update = (change: () => void) => {
  const before = getScreenLayout()
  change()

  if (getScreenLayout() !== before) listeners.forEach((listener) => listener())
}

/** Takes what the native module reports; null when there is no native module. */
export const setNativeState = (state: NativeScreenState | null): void =>
  update(() => {
    nativeState = state
  })

/** Takes the window and the insets RottProvider sees; null goes back to the live window. */
export const setWindowMetrics = (metrics: WindowMetrics | null): void =>
  update(() => {
    windowMetrics = metrics
  })

export const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

if (NativeRottScreen) {
  // Subscribed before the first read, so no change falls between the two.
  NativeRottScreen.onScreenChange((state) => setNativeState(fromModule(state)))
  nativeState = fromModule(NativeRottScreen.getState())
}
