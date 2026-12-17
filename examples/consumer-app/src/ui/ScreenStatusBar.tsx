import React from 'react';

import { useIsFocused } from '@react-navigation/native';
import { SystemBars } from 'react-native-edge-to-edge';

/** What lies under the status bar: its icons take the opposite shade. */
export type Surface = 'dark' | 'light';

/**
 * Sets the status bar icons for the screen it stands in: light over a dark surface, dark over a
 * light one, on iOS and on Android edge to edge.
 *
 * The bars follow the most recently mounted `SystemBars`. Every library `Container` mounts one with
 * dark icons, whatever its background, and tabs and screens below the top of the stack stay
 * mounted. So this one mounts only while its screen is focused, and goes after the screen's
 * `Container` in the tree (`ScreenHeader` does both), so that it mounts after it.
 */
export function ScreenStatusBar({ over }: { over: Surface }) {
  const focused = useIsFocused();

  return focused ? (
    <SystemBars style={over === 'dark' ? 'light' : 'dark'} />
  ) : null;
}
