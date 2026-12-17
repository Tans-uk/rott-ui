import { useCallback } from 'react';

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

const sameParams = (a: Params, b: Params) => {
  const left = (a ?? {}) as Record<string, unknown>;
  const right = (b ?? {}) as Record<string, unknown>;
  const keys = Object.keys(left);

  return (
    keys.length === Object.keys(right).length &&
    keys.every(key => left[key] === right[key])
  );
};

/**
 * Opens a screen of the root stack from any screen, the tabs included.
 *
 * A screen opens once: if it is already on top of the stack with the same params, nothing
 * happens. The stack's state changes as soon as a screen is pushed, before it has drawn or
 * finished sliding in, so a second tap in the same tick or during the animation finds it there.
 * Opening it again after leaving it, or with other params, pushes it as usual. `Tabs` is never
 * pushed: the stack goes back to it, to the tab its params name.
 */
export function useOpen(): Open {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  return useCallback<Open>(
    (name, params) => {
      let root: NavigationProp<ParamListBase> = navigation;
      for (let parent = root.getParent(); parent; parent = parent.getParent()) {
        root = parent;
      }

      const state = root.getState();
      const top = state?.routes[state.index];
      // `Tabs` always goes through: its params stay as they were while the person changes tabs by
      // hand, so equal params do not mean the tab it names is the one on screen.
      if (
        name !== 'Tabs' &&
        top?.name === name &&
        sameParams(top.params, params)
      ) {
        return;
      }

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
