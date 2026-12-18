import { useEffect, useState } from 'react';

import { AccessibilityInfo } from 'react-native';

/**
 * Whether a screen reader (VoiceOver, TalkBack) is on, kept up to date while the screen is open.
 * React Native does not say which element a screen reader has in focus, so a part of the screen
 * that would go away by itself after a while stays while one is on.
 */
export function useScreenReader(): boolean {
  const [on, setOn] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isScreenReaderEnabled()
      .catch(() => false)
      .then(enabled => {
        // Only a change is set: the usual answer, no, would draw the screen again for nothing.
        if (active && enabled) {
          setOn(true);
        }
      });
    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      setOn,
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return on;
}
