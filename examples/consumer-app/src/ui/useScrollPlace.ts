import { useEffect, useRef, useState } from 'react';

import {
  Platform,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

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
 * short, while rows are still being laid out, and it can come before the view's own layout. It
 * gives up when anything else scrolls the view first (a drag, a screen reader, a keyboard), or
 * when the content has not grown that tall within a second; the view then stays where it is. The
 * props go to the scroll view.
 */
export function useScrollPlace(place: number) {
  const [start] = useState(place);
  const scroll = useRef<Scrollable | null>(null);
  const viewport = useRef(0);
  const content = useRef(0);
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

  /** Scrolls once both sizes are known and the content reaches the place, whichever came last. */
  const tryScroll = () => {
    if (!waiting.current || viewport.current === 0) {
      return;
    }
    if (content.current - viewport.current >= start) {
      waiting.current = false;
      scroll.current?.scrollTo({ y: start, animated: false });
    }
  };

  const onContentSizeChange = (_width: number, height: number) => {
    content.current = height;
    tryScroll();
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
        // The content's size can arrive first; it is checked again now.
        tryScroll();
      },
      onContentSizeChange,
      onScrollBeginDrag: () => {
        waiting.current = false;
      },
      // Until this hook scrolls, the view sits at the top: any offset there means something else
      // scrolled it, such as a screen reader, which does not drag.
      onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (Math.abs(event.nativeEvent.contentOffset.y) > 0.5) {
          waiting.current = false;
        }
      },
    },
  };
}
