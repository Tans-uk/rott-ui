import React, {useMemo, type FC, type PropsWithChildren} from 'react'

import {StyleSheet, type ViewStyle} from 'react-native'

import {logicalEdge} from '../features/Container/utils/logicalEdge'
import {ScreenInsetsFeed} from './ScreenInsetsFeed'

import {
  SafeAreaInsetsContext,
  SafeAreaProvider,
  type EdgeInsets,
} from 'react-native-safe-area-context'

/** The top, if given, and the side insets as space; the sides are physical, also right to left. */
export const clearSpace = (
  kind: 'padding' | 'margin',
  {top, left, right}: Pick<EdgeInsets, 'left' | 'right'> & {top?: number}
): ViewStyle => {
  const [start, end] = logicalEdge('left') === 'start' ? [left, right] : [right, left]

  return {
    ...(top === undefined ? undefined : {[`${kind}Top`]: top}),
    [`${kind}Start`]: start,
    [`${kind}End`]: end,
  }
}

/** What `useSafeArea` and the package's own hooks give in here. */
export const InsetsProvider: FC<PropsWithChildren<{insets: EdgeInsets}>> = ({insets, children}) => {
  // A hand-written mock of the package in an app's tests may not export the context.
  if (!SafeAreaInsetsContext) return <>{children}</>

  return <SafeAreaInsetsContext.Provider value={insets}>{children}</SafeAreaInsetsContext.Provider>
}

/**
 * For what is laid out clear of the top and the side insets already: in here they are 0, so a
 * Container, or an app's own padding, does not add them again. The bottom stays, as in a modal on
 * any other device.
 */
export const KeptClear: FC<PropsWithChildren<{bottom: number}>> = ({bottom, children}) => {
  const insets = useMemo(() => ({top: 0, right: 0, bottom, left: 0}), [bottom])

  return <InsetsProvider insets={insets}>{children}</InsetsProvider>
}

/**
 * Keeps the screen store's insets current from inside a modal that covers the page. UIKit takes the
 * page out of the window meanwhile, so the feed there hears of no fold or turn. An empty view that
 * fills the modal, for what is in it to stay as it is.
 */
export const ModalInsetsFeed = () => (
  <SafeAreaProvider
    testID='modal-insets-feed-test-id'
    pointerEvents='none'
    style={StyleSheet.absoluteFill}>
    <ScreenInsetsFeed coversPage />
  </SafeAreaProvider>
)
