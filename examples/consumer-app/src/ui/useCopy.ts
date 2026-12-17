import { useCallback, useEffect, useRef, useState } from 'react';

import Clipboard from '@react-native-clipboard/clipboard';

/** How long a copy control says "Copied". */
const COPIED_FOR = 2000;

/**
 * Copies text to the clipboard and says so for a moment: `copied` is true for two seconds after
 * each copy. The timer stops when the control goes away.
 */
export function useCopy(): [copied: boolean, copy: (text: string) => void] {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  const copy = useCallback((text: string) => {
    Clipboard.setString(text);
    setCopied(true);
    if (timer.current) {
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(() => {
      timer.current = null;
      setCopied(false);
    }, COPIED_FOR);
  }, []);

  return [copied, copy];
}
