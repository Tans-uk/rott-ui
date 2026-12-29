import {useEffect, useRef, useState} from 'react'

import {Platform} from 'react-native'

/** The nested modal comes this long after the outer one became visible at the latest. */
const WAIT_LIMIT_MS = 500

/**
 * Whether the modal nested in this one is rendered, and what this one's `onShow` has to call.
 *
 * On Android it waits until this one is on the screen. React Native shows a modal's window when it
 * creates the view, and of two that open together it often creates the nested one first. That then
 * lies below, and the first press above goes to it.
 */
export const useNestedModal = (visible: boolean, hasNested: boolean) => {
  const [isOnScreen, setIsOnScreen] = useState(false)
  const visibleSince = useRef(0)
  const waits = Platform.OS === 'android' && visible && hasNested && !isOnScreen

  useEffect(() => {
    if (visible) visibleSince.current = Date.now()
    else setIsOnScreen(false)
  }, [visible])

  useEffect(() => {
    if (!waits) return

    // The device's clock can be set back meanwhile; that must not add time.
    const passed = Math.max(0, Date.now() - visibleSince.current)
    // Without an onShow, as with Jest's own Modal, it comes all the same: better in the wrong order
    // than not at all.
    const timer = setTimeout(() => setIsOnScreen(true), WAIT_LIMIT_MS - passed)

    return () => clearTimeout(timer)
  }, [waits])

  return {rendersNested: hasNested && !waits, onShow: () => setIsOnScreen(visible)}
}
