import {useContext, useLayoutEffect} from 'react'

import {useWindowDimensions} from 'react-native'

import {setWindowMetrics} from './screenStore'

import {
  SafeAreaInsetsContext,
  useSafeAreaInsets,
  type EdgeInsets,
} from 'react-native-safe-area-context'

const NO_INSETS: EdgeInsets = {top: 0, right: 0, bottom: 0, left: 0}

const useContextInsets = () => useContext(SafeAreaInsetsContext)
const useHookInsets = () => useSafeAreaInsets()

// The context where there is one: useSafeAreaInsets throws without a real SafeAreaProvider above,
// which an app's tests may have mocked. A hand-written mock often has only the hooks, though.
const useInsets: () => EdgeInsets | null =
  SafeAreaInsetsContext === undefined ? useHookInsets : useContextInsets

/** Keeps the screen store's window and insets current. Renders nothing. */
export const ScreenMetricsFeed = () => {
  const {width, height} = useWindowDimensions()
  const {top, right, bottom, left} = useInsets() ?? NO_INSETS

  useLayoutEffect(() => {
    setWindowMetrics({window: {width, height}, insets: {top, right, bottom, left}})
  }, [width, height, top, right, bottom, left])

  return null
}
