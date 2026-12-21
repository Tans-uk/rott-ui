import {useContext, useLayoutEffect} from 'react'

import {setInsets} from './screenStore'

import {
  SafeAreaInsetsContext,
  useSafeAreaInsets,
  type EdgeInsets,
} from 'react-native-safe-area-context'

const useContextInsets = () => useContext(SafeAreaInsetsContext)
const useHookInsets = () => useSafeAreaInsets()

// The context where there is one: useSafeAreaInsets throws without a real SafeAreaProvider above,
// which an app's tests may have mocked. A hand-written mock often has only the hooks, though.
const useInsets: () => EdgeInsets | null =
  SafeAreaInsetsContext === undefined ? useHookInsets : useContextInsets

/**
 * Keeps the screen store's insets current. Renders nothing. The store keeps the last insets when
 * this unmounts, so an app that remounts its provider sees no jump.
 */
export const ScreenInsetsFeed = () => {
  const insets = useInsets()

  useLayoutEffect(() => {
    if (insets) setInsets(insets)
  }, [insets?.top, insets?.right, insets?.bottom, insets?.left])

  return null
}
