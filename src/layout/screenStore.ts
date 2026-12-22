import {Dimensions} from 'react-native'

import NativeRottScreen, {type NativeState} from '../specs/NativeRottScreen'
import {theme} from '../theme'
import {
  isSameLayout,
  toScreenLayout,
  type NativeScreenState,
  type ScreenLayout,
} from './screenLayout'
import {stripOf} from './sideStrip'

import {initialWindowMetrics, type EdgeInsets} from 'react-native-safe-area-context'

/** Zero when there are no launch metrics; a hand-written mock of the package may not export them. */
const LAUNCH_INSETS: EdgeInsets = initialWindowMetrics?.insets ?? {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
}

/** Codegen cannot express the two sides, so the module's type says string. */
const fromModule = (state: NativeState | null): NativeScreenState | null =>
  state && {
    ...state,
    sideBarEdge:
      state.sideBarEdge === 'left' || state.sideBarEdge === 'right' ? state.sideBarEdge : null,
  }

let nativeState: NativeScreenState | null = null
let insets = LAUNCH_INSETS
let layout: ScreenLayout | null = null
/** The layout the subscribers were last told about. */
let notifiedLayout: ScreenLayout | null = null
/** The width of the side strip when there last was one in this run. */
let lastStripWidth: number | null = null
let windowSubscription: {remove: () => void} | null = null
const listeners = new Set<() => void>()

/** Whether this is a Duo, from the native state alone: cheap enough for every size calculation. */
export const isDuo = (): boolean => nativeState?.isDuo ?? false

/**
 * The current layout, with the live window: right after a window change it already has the new
 * size. The same object for as long as its values are the same.
 */
export const getScreenLayout = (): ScreenLayout => {
  const next = toScreenLayout(nativeState, Dimensions.get('window'), insets)

  if (!layout || !isSameLayout(layout, next)) {
    layout = next
    lastStripWidth = stripOf(next)?.width ?? lastStripWidth
  }

  return layout
}

/** The width of the side strip when it was last seen in this run of the app; null: not yet. */
export const getLastStripWidth = (): number | null => {
  getScreenLayout()

  return lastStripWidth
}

// Compared with what subscribers were told, not with the last read: someone else may have read the
// new window before this runs.
const notify = () => {
  const current = getScreenLayout()

  if (current === notifiedLayout) return

  notifiedLayout = current
  listeners.forEach((listener) => listener())
}

/** Takes what the native module reports; null when there is no native module. */
export const setNativeState = (state: NativeScreenState | null): void => {
  nativeState = state
  if (!state) lastStripWidth = null
  notify()
}

/** Takes the insets RottProvider sees; null goes back to the launch insets. */
export const setInsets = (next: EdgeInsets | null): void => {
  insets = next ?? LAUNCH_INSETS
  notify()
}

/** Listens to the window only while there are subscribers; getScreenLayout reads it live anyway. */
export const subscribe = (listener: () => void): (() => void) => {
  if (listeners.size === 0) {
    notifiedLayout = getScreenLayout()
    windowSubscription = Dimensions.addEventListener('change', notify)
  }

  listeners.add(listener)

  return () => {
    if (!listeners.delete(listener) || listeners.size > 0) return

    windowSubscription?.remove()
    windowSubscription = null
  }
}

/** What native was last told in this run; null: nothing yet. */
let verticalBarDisabled: boolean | null = null

/**
 * Turns the system's vertical bar off or back on. Native remembers the choice across launches, so
 * the first call of a run is passed on whatever its value is. An older native build has no such
 * method; the strip is then kept free as before.
 */
export const setVerticalBarDisabled = (disabled: boolean): void => {
  if (disabled === verticalBarDisabled) return

  verticalBarDisabled = disabled
  NativeRottScreen?.setVerticalBarDisabled?.(disabled)
}

// Only 'off' is certain here: rott.config beats RottProvider's config, which is not known yet.
// Anything else waits for RottProvider. Turning the bar on now would undo a remembered 'off' that
// the provider is about to ask for again, and move the status area at every launch.
if (theme.layout?.sideBar === 'off') setVerticalBarDisabled(true)

if (NativeRottScreen) {
  let subscription: {remove: () => void} | null = null

  try {
    // Subscribed before the first read, so no change falls between the two.
    subscription = NativeRottScreen.onScreenChange((state) => setNativeState(fromModule(state)))
    nativeState = fromModule(NativeRottScreen.getState())
  } catch {
    // An older native build may lack a method. The library then behaves as without the module,
    // instead of failing to load, and stays so: a later event must not turn it into a Duo.
    subscription?.remove()
  }
}
