import {useEffect, useState} from 'react'

import {AccessibilityInfo} from 'react-native'

/**
 * Tracks whether a screen reader (VoiceOver, TalkBack) is on.
 *
 * Returns `undefined` until the first check answers; a failed check counts as `false`.
 */
export function useScreenReaderEnabled(): boolean | undefined {
  const [enabled, setEnabled] = useState<boolean | undefined>(undefined)

  useEffect(() => {
    let active = true
    // An event that arrives before the first check answers is newer, so the check must not overwrite it.
    let changed = false

    AccessibilityInfo.isScreenReaderEnabled()
      .catch(() => false)
      .then((value) => {
        if (active && !changed) setEnabled(value)
      })
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', (value) => {
      changed = true
      if (active) setEnabled(value)
    })

    return () => {
      active = false
      subscription.remove()
    }
  }, [])

  return enabled
}
