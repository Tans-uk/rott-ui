import {useEffect, useState} from 'react'

import {AccessibilityInfo} from 'react-native'

/** Tracks the system "reduce motion" setting. */
export function useReduceMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((enabled) => {
        if (active) setReduceMotion(enabled)
      })
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion)

    return () => {
      active = false
      subscription.remove()
    }
  }, [])

  return reduceMotion
}
