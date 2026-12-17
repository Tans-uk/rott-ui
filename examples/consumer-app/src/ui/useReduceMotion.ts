import { useEffect, useState } from 'react';

import { AccessibilityInfo } from 'react-native';

/**
 * Whether the system asks for less motion, kept up to date. The library has the same hook but does
 * not export it, and its `Skeleton` does not look at the setting itself.
 */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(on => {
        if (mounted) {
          setReduce(on);
        }
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduce,
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reduce;
}
