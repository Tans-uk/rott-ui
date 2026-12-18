import React from 'react';

import { useIsFocused } from '@react-navigation/native';
import { SystemBars } from 'react-native-edge-to-edge';

/** What lies under the status bar: its icons take the opposite shade. */
export type Surface = 'dark' | 'light';

/**
 * Shows the status bar for the screen it stands in, with light icons over a dark surface and dark
 * ones over a light surface, on iOS and on Android edge to edge.
 *
 * Every library `Container` hides the status bar unless it is given `showStatusBar`, and the bars
 * follow the most recently mounted `SystemBars`. Tabs and screens below the top of the stack stay
 * mounted, so this one mounts only while its screen is focused, and goes after the screen's
 * `Container` in the tree (`ScreenHeader` does both), so that it mounts after it. The icons would
 * mostly be right without it, as a `Container` matches them to its background; the screen's top
 * can differ from that background, so they are set here too.
 */
export function ScreenStatusBar({ over }: { over: Surface }) {
  const focused = useIsFocused();

  return focused ? (
    <SystemBars
      style={over === 'dark' ? 'light' : 'dark'}
      hidden={{ statusBar: false }}
    />
  ) : null;
}
