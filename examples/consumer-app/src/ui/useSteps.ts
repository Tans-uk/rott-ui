import { useCallback } from 'react';

import {
  useNavigation,
  usePreventRemove,
  useRoute,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';

export interface Steps {
  /** From 1 to `count`; `count + 1` is the result. */
  step: number;
  /** The numbered steps, without the result. */
  count: number;
  /** On the result, after the last numbered step. */
  done: boolean;
  next(): void;
  /** A step back; from the first step or the result, leaves the screen. */
  back(): void;
  /** Back to the first step. */
  restart(): void;
  /** Straight to a numbered step, for example back to one whose values are no longer valid. */
  goTo(step: number): void;
}

/** A step the workflow can show: a whole number from 1 to the result. */
function shownStep(asked: unknown, start: number, count: number): number {
  const step =
    typeof asked === 'number' && Number.isFinite(asked) ? asked : start;

  return Math.min(Math.max(Math.trunc(step), 1), count + 1);
}

/**
 * The steps of a workflow: `count` numbered steps and then the result. The current step is the
 * route's `step` param, so it survives a remount of the navigator and goes when the screen goes;
 * a screen opened with `{step}` starts there.
 *
 * Going back is a step back: the screen's own back control, the Android back button and the iOS
 * back swipe alike. On the first step it leaves the screen. On the result it leaves too, so the
 * person never goes back into a step that is already done, such as a code that was used.
 */
export function useSteps(count: number, start = 1): Steps {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const route = useRoute<RouteProp<ParamListBase>>();
  const asked = (route.params as { step?: unknown } | undefined)?.step;
  const step = shownStep(asked, start, count);
  const done = step > count;
  const inside = step > 1 && !done;

  const go = useCallback(
    (to: number) => navigation.setParams({ step: to }),
    [navigation],
  );

  // Every way of leaving the screen in the middle of the workflow becomes a step back.
  usePreventRemove(inside, () => go(step - 1));

  return {
    step,
    count,
    done,
    next: () => go(Math.min(step + 1, count + 1)),
    back: () => (inside ? go(step - 1) : navigation.goBack()),
    restart: () => go(1),
    goTo: to => go(Math.min(Math.max(Math.trunc(to), 1), count)),
  };
}
