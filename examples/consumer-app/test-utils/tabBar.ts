import { act } from '@testing-library/react-native';

/**
 * How long React Navigation's bottom tab view takes to finish a tab change, mount included, in
 * these tests. When its transition ends it sets its own state on a 32 ms timer
 * (`setLastUpdate` in `BottomTabView`); with the app rendering in between, that lands 70 to 95 ms
 * after a mount or a tab press, and up to about 190 ms on the first, cold mount (measured on
 * 2026-12-18). Waited for outside `act`, the update prints "An update to BottomTabView inside a
 * test was not wrapped in act(...)".
 */
export const TAB_BAR_MS = 250;

/** Waits, inside `act`, until the tab view has made its last update after a mount or a tab press. */
export const waitForTabBar = () =>
  act(() => new Promise<void>(done => setTimeout(done, TAB_BAR_MS)));
