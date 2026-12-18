import { useEffect, useState } from 'react';

import { AccessibilityInfo } from 'react-native';

/**
 * Whether the system asks for reduced motion, kept up to date while the screen is open. The
 * library reads the same setting for its own components (`src/hooks/useReduceMotion.ts`) but does
 * not export its hook.
 */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then(enabled => {
        // Only a change is set: the usual answer, no, would draw the screen again for nothing.
        if (active && enabled) {
          setReduce(true);
        }
      });
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduce,
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduce;
}
