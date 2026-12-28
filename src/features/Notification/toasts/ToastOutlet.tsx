import React, {
  useContext,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useSyncExternalStore,
  type FC,
} from 'react'

import {Platform, StyleSheet, View} from 'react-native'

import {useReduceMotion} from '../../../hooks/useReduceMotion'
import {useOptionalSafeArea} from '../../../hooks/useSafeArea'
import {clearSpace} from '../../../layout/KeptClear'
import {frameColumn, useOverlayFrame} from '../../../layout/useOverlayFrame'
import {ToastItem} from './ToastItem'
import type {Toast, ToastStore} from './toastStore'
import {ToastStoreContext} from './ToastStoreContext'
import {toastTop} from './toastTop'

const styles = StyleSheet.create({
  // Above whatever the app itself lifts in the same window.
  outlet: {position: 'absolute', zIndex: 999999, elevation: 999999},
  wholeWidth: {left: 0, right: 0},
})

/** Android draws each window by itself, and the next one can be a frame or two behind. */
const ANDROID_OVERLAP_MS = 50
const NONE: readonly Toast[] = []

/**
 * The toasts an outlet draws: all of them while it is the active one. On Android those it drew stay
 * a moment longer, under the ones in the window that takes over, or a frame could be without them.
 */
const useDrawnToasts = (store: ToastStore, isActive: boolean) => {
  const toasts = useSyncExternalStore(store.subscribe, store.getToasts)
  const lastDrawn = useRef(NONE)
  const [, drawAgain] = useReducer((count: number) => count + 1, 0)

  useLayoutEffect(() => {
    if (isActive) lastDrawn.current = toasts
  }, [isActive, toasts])

  useEffect(() => {
    if (Platform.OS !== 'android' || isActive || lastDrawn.current.length === 0) return

    const timer = setTimeout(() => {
      lastDrawn.current = NONE
      drawAgain()
    }, ANDROID_OVERLAP_MS)

    return () => clearTimeout(timer)
  }, [isActive])

  if (isActive) return toasts

  return Platform.OS === 'android'
    ? toasts.filter(({id}) => lastDrawn.current.some((drawn) => drawn.id === id))
    : NONE
}

interface ToastOutletProps {
  /**
   * In a modal: whether it is fully on the screen. The outlet draws the toasts while it is the
   * topmost one of which that is true. Without `presented` it is the outlet of the app's own
   * window, which draws them while no modal does.
   */
  presented?: boolean
  /** The higher number is above. With the same one, or none, it is the last that was presented. */
  order?: number
  /** What the status area takes from the top of the window. The safe area's top when left out. */
  inset?: number
  /**
   * On an iPhone Duo, in a modal that is a card: what to keep free at the sides of the card. The
   * frame of the overlays is measured in the whole window and says nothing about a place in it.
   */
  cardSides?: {left: number; right: number}
}

const StoreOutlet: FC<ToastOutletProps & {store: ToastStore}> = ({
  store,
  presented,
  order,
  inset,
  cardSides,
}) => {
  // What the store knows this outlet by; null is the app's own window.
  const {current: self} = useRef(presented === undefined ? null : {})
  // Before the next frame, so that the toasts leave one window as they come to the other.
  useLayoutEffect(
    () => (self && presented ? store.addOutlet(self, order) : undefined),
    [store, self, presented, order]
  )

  const isActive = useSyncExternalStore(store.subscribe, store.getActiveOutlet) === self
  const toasts = useDrawnToasts(store, isActive)
  const {top: safeTop} = useOptionalSafeArea()
  const overlayFrame = useOverlayFrame()
  const frame = cardSides ? null : overlayFrame
  // Here and not in the toast: it takes a moment to know, and a toast moves as soon as it is there.
  const reduceMotion = useReduceMotion()

  // The store still names this outlet in the render that hides its modal. A toast drawn here now
  // would have had its entrance when the next window draws it.
  if (presented === false || toasts.length === 0) return null

  const top = toastTop({
    os: Platform.OS,
    inset: inset ?? safeTop,
    frameTop: frame?.top ?? 0,
  })

  return (
    <View
      testID='toast-outlet-test-id'
      pointerEvents='box-none'
      style={[
        styles.outlet,
        frame ? frameColumn(frame) : styles.wholeWidth,
        cardSides && clearSpace('margin', cardSides),
        {top},
      ]}>
      {[...toasts].reverse().map((toast) => (
        <ToastItem
          key={toast.id}
          store={store}
          toast={toast}
          top={top}
          reduceMotion={reduceMotion}
        />
      ))}
    </View>
  )
}

/**
 * A place in a window where the toasts of the provider above are drawn, the newest on top. Without a
 * provider it draws nothing.
 */
export const ToastOutlet: FC<ToastOutletProps> = (props) => {
  const store = useContext(ToastStoreContext)

  return store && <StoreOutlet {...props} store={store} />
}
