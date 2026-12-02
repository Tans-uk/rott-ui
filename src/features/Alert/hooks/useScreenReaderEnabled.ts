import {useEffect, useState} from 'react'

import {AccessibilityInfo} from 'react-native'

/**
 * Tracks whether a screen reader (VoiceOver, TalkBack) is on.
 *
 * Returns `undefined` until the first check answers; a failed check counts as `false`. While `enabled` is
 * false nothing is queried or subscribed and the result stays `undefined`; the check starts when `enabled`
 * turns true.
 *
 * The result depends on `AccessibilityInfo.isScreenReaderEnabled` settling. A test setup that stubs it must
 * return a promise that resolves, or the value stays `undefined`.
 */
export function useScreenReaderEnabled(enabled = true): boolean | undefined {
  const [screenReaderEnabled, setScreenReaderEnabled] = useState<boolean | undefined>(undefined)

  useEffect(() => {
    if (!enabled) return undefined

    let active = true
    // An event that arrives before the first check answers is newer, so the check must not overwrite it.
    let changed = false

    AccessibilityInfo.isScreenReaderEnabled()
      .catch(() => false)
      .then((value) => {
        if (active && !changed) setScreenReaderEnabled(value)
      })
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', (value) => {
      changed = true
      if (active) setScreenReaderEnabled(value)
    })

    return () => {
      active = false
      subscription.remove()
    }
  }, [enabled])

  return enabled ? screenReaderEnabled : undefined
}
