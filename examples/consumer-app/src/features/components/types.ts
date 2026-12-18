import type { ReactNode } from 'react';

import type { RootStackParamList, RouteName } from '../../navigation/types';

/** The gallery's groups, in the order it shows them. */
export const categories = [
  'Navigation',
  'Input',
  'Display',
  'Feedback',
  'Data & utility',
  'Layout',
] as const;

export type Category = (typeof categories)[number];

/** The colours a tile can take; each has the text colour the spec pairs with it. */
export type TileTone =
  | 'grey-900'
  | 'primary'
  | 'secondary'
  | 'grey-100'
  | 'primary-100';

/**
 * One control of a page: a row of chips under `label`, one chip per value of `key`. `name` says
 * how a value reads on its chip; without it the value is written as it is.
 */
export type Control<State> = {
  [K in keyof State]: {
    label: string;
    key: K;
    values: readonly State[K][];
    name?: (value: State[K]) => string;
  };
}[keyof State];

/**
 * A screen of Wallet, Shop or Account that an example opens, with the words of its button. The
 * params are those of the route, so a wrong one does not compile.
 */
export type OpenScreen = {
  [N in RouteName]: {
    label: string;
    screen: N;
  } & (undefined extends RootStackParamList[N]
    ? { params?: RootStackParamList[N] }
    : { params: RootStackParamList[N] });
}[RouteName];

export interface PageExample {
  title: string;
  render: () => ReactNode;
  /** "In a real screen": a button under the example opens the place in an app that uses it. */
  open?: OpenScreen;
}

/** Everything a component page shows; the template draws it. */
export interface ComponentPage<State extends object> {
  /** The component's export name, which is also its title: 'Button'. */
  name: string;
  category: Category;
  /** The path under /docs/components on the docs site: 'button'. */
  docs: string;
  summary: string;
  /** Extra search words. */
  keywords?: string[];
  tile: { span: 1 | 2; tone: TileTone; render: () => ReactNode };
  initial: State;
  controls: Control<State>[];
  preview: (state: State, set: (next: Partial<State>) => void) => ReactNode;
  /** What is really written for `state`; the snippet check compiles it against the library. */
  code: (state: State) => string;
  /**
   * Declarations the code needs but does not show, such as the list a select draws from. They go
   * above the code in the snippet check, at the top level of a module.
   */
  setup?: string;
  examples: PageExample[];
}

/**
 * The states a page is checked in: the starting state, then each value of each control on its
 * own, from the starting state. Combinations are not checked.
 */
export function states<State extends object>(
  page: ComponentPage<State>,
): { title: string; state: State }[] {
  return [
    { title: 'initial', state: page.initial },
    ...page.controls.flatMap(control =>
      control.values.map(value => ({
        title: `${String(control.key)}: ${String(value)}`,
        state: { ...page.initial, [control.key]: value },
      })),
    ),
  ];
}
