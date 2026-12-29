import {useEffect, useRef, useState} from 'react'

import {Platform} from 'react-native'

/** How long React Native's fade and slide take on Android, where onShow comes as they start. */
const ANDROID_MOTION_MS = 200

/** Counts every modal that came on the screen. */
let lastOrder = 0

/**
 * Whether React Native's modal is fully on the screen, its place in the order in which modals came
 * there, and what its `onShow` has to call.
 *
 * It stays so when the next modal of the stack takes over the one that is there: with the same
 * animation React Native then presents nothing anew.
 */
export const usePresented = (visible: boolean, animated: boolean) => {
  /** 0: it is not on the screen. */
  const [order, setOrder] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    if (!visible) setOrder(0)

    return () => clearTimeout(timer.current)
  }, [visible])

  const onShow = () => {
    // On iOS it can come after the modal was hidden again.
    if (!visible) return

    clearTimeout(timer.current)
    // Taken now: two modals that open together can be rendered together after this.
    const next = ++lastOrder
    if (Platform.OS !== 'android' || !animated) return setOrder(next)

    // Android makes a new window, and tells of it, also when the animation of an open modal changes.
    setOrder(0)
    timer.current = setTimeout(() => setOrder(next), ANDROID_MOTION_MS)
  }

  return {presented: visible && order > 0, order, onShow}
}
