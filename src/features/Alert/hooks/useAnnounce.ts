import {useEffect, useRef} from 'react'

import {AccessibilityInfo, Platform} from 'react-native'

/**
 * Announces `message` to the screen reader once, when the component mounts (iOS only).
 *
 * Android uses an `accessibilityLiveRegion` on the root instead. Later changes to `message` or `enabled`
 * do not announce again.
 */
export function useAnnounce(enabled: boolean, message: string): void {
  const messageRef = useRef(message)
  const announced = useRef(false)

  useEffect(() => {
    messageRef.current = message
  }, [message])

  useEffect(() => {
    if (!enabled || announced.current || Platform.OS !== 'ios') return

    announced.current = true
    AccessibilityInfo.announceForAccessibility(messageRef.current)
    // Once per mount: the first value of `enabled` decides.
  }, [])
}
