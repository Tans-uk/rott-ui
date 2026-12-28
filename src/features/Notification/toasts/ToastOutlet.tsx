import React, {useContext, useLayoutEffect, useRef, useSyncExternalStore, type FC} from 'react'

import {Platform, StyleSheet, View} from 'react-native'

import {useReduceMotion} from '../../../hooks/useReduceMotion'
import {useOptionalSafeArea} from '../../../hooks/useSafeArea'
import {frameColumn, useOverlayFrame} from '../../../layout/useOverlayFrame'
import {ToastItem} from './ToastItem'
import type {ToastStore} from './toastStore'
import {ToastStoreContext} from './ToastStoreContext'
import {toastTop} from './toastTop'

const styles = StyleSheet.create({
  // Above whatever the app itself lifts in the same window.
  outlet: {position: 'absolute', zIndex: 999999, elevation: 999999},
  wholeWidth: {left: 0, right: 0},
})

interface ToastOutletProps {
  /**
   * In a modal: whether it is fully on the screen. The outlet draws the toasts while it is the last
   * one of which that is true. Without `presented` it is the outlet of the app's own window, which
   * draws them while no modal does.
   */
  presented?: boolean
  /** What the status area takes from the top of the window. The safe area's top when left out. */
  inset?: number
}

const StoreOutlet: FC<ToastOutletProps & {store: ToastStore}> = ({store, presented, inset}) => {
  // What the store knows this outlet by; null is the app's own window.
  const {current: self} = useRef(presented === undefined ? null : {})
  // Before the next frame, so that no frame shows the toasts in both windows or in neither.
  useLayoutEffect(
    () => (self && presented ? store.addOutlet(self) : undefined),
    [store, self, presented]
  )

  const isActive = useSyncExternalStore(store.subscribe, store.getActiveOutlet) === self
  const toasts = useSyncExternalStore(store.subscribe, store.getToasts)
  const {top: safeTop} = useOptionalSafeArea()
  const frame = useOverlayFrame()
  // Here and not in the toast: it takes a moment to know, and a toast moves as soon as it is there.
  const reduceMotion = useReduceMotion()

  if (!isActive || toasts.length === 0) return null

  const top = toastTop({
    os: Platform.OS,
    inset: inset ?? safeTop,
    frameTop: frame?.top ?? 0,
  })

  return (
    <View
      testID='toast-outlet-test-id'
      pointerEvents='box-none'
      style={[styles.outlet, frame ? frameColumn(frame) : styles.wholeWidth, {top}]}>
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
