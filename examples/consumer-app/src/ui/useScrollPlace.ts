import { useEffect, useRef, useState } from 'react';

import { Platform, type LayoutChangeEvent } from 'react-native';

/** How long Android waits for the content to be tall enough for the place. */
const WAIT_MS = 1000;

interface Scrollable {
  scrollTo(options: { y: number; animated: boolean }): void;
}

/**
 * Opens a scroll view at the place the person had scrolled to, read once when the screen mounts:
 * a later place, written while they scroll, never moves the list back.
 *
 * iOS takes the place as the starting offset. Android ignores that prop, so there the view
 * scrolls once its content is tall enough to reach the place: the first content size can be
 * short, while rows are still being laid out. It gives up when the person starts scrolling
 * first, or when the content has not grown that tall within a second; the view then stays where
 * it is. The props go to the scroll view.
 */
export function useScrollPlace(place: number) {
  const [start] = useState(place);
  const scroll = useRef<Scrollable | null>(null);
  const viewport = useRef(0);
  const waiting = useRef(Platform.OS === 'android' && start > 0);

  useEffect(() => {
    if (!waiting.current) {
      return;
    }
    const timer = setTimeout(() => {
      waiting.current = false;
    }, WAIT_MS);

    return () => clearTimeout(timer);
  }, []);

  const onContentSizeChange = (_width: number, height: number) => {
    if (!waiting.current || viewport.current === 0) {
      return;
    }
    if (height - viewport.current >= start) {
      waiting.current = false;
      scroll.current?.scrollTo({ y: start, animated: false });
    }
  };

  return {
    start,
    props: {
      contentOffset: { x: 0, y: start },
      ref: (node: Scrollable | null) => {
        scroll.current = node;
      },
      onLayout: (event: LayoutChangeEvent) => {
        viewport.current = event.nativeEvent.layout.height;
      },
      onContentSizeChange,
      onScrollBeginDrag: () => {
        waiting.current = false;
      },
    },
  };
}
