import React, {useMemo, type FC, type PropsWithChildren} from 'react'

import type {ViewStyle} from 'react-native'

import {logicalEdge} from '../features/Container/utils/logicalEdge'

import {SafeAreaInsetsContext, type EdgeInsets} from 'react-native-safe-area-context'

/** The top and the side insets as space; the sides are physical, also right to left. */
export const clearSpace = (
  kind: 'padding' | 'margin',
  {top, left, right}: Omit<EdgeInsets, 'bottom'>
): ViewStyle => {
  const [start, end] = logicalEdge('left') === 'start' ? [left, right] : [right, left]

  return {[`${kind}Top`]: top, [`${kind}Start`]: start, [`${kind}End`]: end}
}

/**
 * For what is laid out clear of the top and the side insets already: in here `useSafeArea` and the
 * package's own hooks give 0 for those, so a Container, or an app's own padding, does not add them
 * again. The bottom stays, as in a modal on any other device.
 */
export const KeptClear: FC<PropsWithChildren<{bottom: number}>> = ({bottom, children}) => {
  const insets = useMemo(() => ({top: 0, right: 0, bottom, left: 0}), [bottom])

  // A hand-written mock of the package in an app's tests may not export the context.
  if (!SafeAreaInsetsContext) return <>{children}</>

  return <SafeAreaInsetsContext.Provider value={insets}>{children}</SafeAreaInsetsContext.Provider>
}
