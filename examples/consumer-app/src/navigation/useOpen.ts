import { useCallback } from 'react';

import { Keyboard } from 'react-native';

import {
  StackActions,
  useNavigation,
  type NavigationProp,
  type ParamListBase,
} from '@react-navigation/native';

import type { RootStackParamList, RouteName } from './types';

export type Open = <N extends RouteName>(
  name: N,
  params?: RootStackParamList[N],
) => void;

type Params = object | undefined;

/**
 * Whether the screen on top already has what the caller asks for. Only the caller's params count:
 * a workflow writes its draft into its own params as soon as it opens, so the top screen's other
 * params say nothing about the tap.
 */
const hasParams = (top: Params, asked: Params) => {
  const have = (top ?? {}) as Record<string, unknown>;
  const want = (asked ?? {}) as Record<string, unknown>;

  return Object.keys(want).every(key => have[key] === want[key]);
};

/** The root stack, from the navigation object of any screen. */
function rootOf(
  navigation: NavigationProp<ParamListBase>,
): NavigationProp<ParamListBase> {
  let root = navigation;
  for (let parent = root.getParent(); parent; parent = parent.getParent()) {
    root = parent;
  }

  return root;
}

/**
 * Opens a screen of the root stack from any screen, the tabs included.
 *
 * A screen opens once: if it is already on top of the stack with the params the caller passes,
 * nothing happens. The stack's state changes as soon as a screen is pushed, before it has drawn or
 * finished sliding in, so a second tap in the same tick or during the animation finds it there.
 * Opening it again after leaving it, or with other params, pushes it as usual. `Tabs` is never
 * pushed: the stack goes back to it, to the tab its params name. The keyboard closes: a tap on a
 * tile or a product goes through while a search has it, and it belongs to the screen left behind.
 */
export function useOpen(): Open {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  return useCallback<Open>(
    (name, params) => {
      const root = rootOf(navigation);
      const state = root.getState();
      const top = state?.routes[state.index];
      // `Tabs` always goes through: its params stay as they were while the person changes tabs by
      // hand, so equal params do not mean the tab it names is the one on screen.
      if (
        name !== 'Tabs' &&
        top?.name === name &&
        hasParams(top.params, params)
      ) {
        return;
      }

      Keyboard.dismiss();
      // The root's param list is the app's, but this navigation object is typed for any stack.
      root.dispatch(
        name === 'Tabs'
          ? StackActions.popTo(name, params)
          : StackActions.push(name, params),
      );
    },
    [navigation],
  );
}

/**
 * Moves between the screens of one app, as its menu at the bottom does: a screen already in the
 * stack is gone back to, so going back and forth does not pile screens up; any other screen opens
 * as with `useOpen`. Pressing the screen that is on top does nothing.
 */
export function useSwitchTo(): Open {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const open = useOpen();

  return useCallback<Open>(
    (name, params) => {
      const root = rootOf(navigation);
      const state = root.getState();
      const top = state?.routes[state.index];

      if (top?.name === name) {
        return;
      }
      if (state?.routes.some(route => route.name === name)) {
        root.dispatch(StackActions.popTo(name, params));

        return;
      }

      open(name, params);
    },
    [navigation, open],
  );
}
