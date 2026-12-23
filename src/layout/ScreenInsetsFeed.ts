import {useContext, useLayoutEffect, useState} from 'react'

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

/** The feeds in modals that cover the page, the one in front last. */
const covering: object[] = []

/**
 * Keeps the screen store's insets current. Renders nothing. The store keeps the last insets when
 * this unmounts, so an app that remounts its provider sees no jump.
 *
 * `coversPage`: this one is in a modal, and what is behind it is out of the window. A provider can
 * still report from there, with insets that mean nothing, so only the feed in front is listened to.
 */
export const ScreenInsetsFeed = ({coversPage = false}: {coversPage?: boolean}) => {
  const insets = useInsets()
  const [feed] = useState(() => ({}))

  useLayoutEffect(() => {
    if (!coversPage) return undefined
    covering.push(feed)

    return () => void covering.splice(covering.indexOf(feed), 1)
  }, [coversPage, feed])

  useLayoutEffect(() => {
    const inFront = covering.length === 0 || covering[covering.length - 1] === feed
    if (insets && inFront) setInsets(insets)
  }, [insets?.top, insets?.right, insets?.bottom, insets?.left])

  return null
}
