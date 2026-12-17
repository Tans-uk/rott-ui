import { act } from '@testing-library/react-native';
import { Dimensions } from 'react-native';
import type { ReactTestInstance } from 'react-test-renderer';

import { styleOf } from './edges';

/**
 * Sets the system text size, as a multiple of the default, for the screens on show. The tests
 * start at the default (jest.setup.js); React Native's own mock would report twice the default.
 */
export function setFontScale(fontScale: number) {
  act(() => {
    Dimensions.set({
      window: { ...Dimensions.get('window'), fontScale },
      screen: { ...Dimensions.get('screen'), fontScale },
    });
  });
}

/** An amount of money as the app writes it: "$4,218.60", "−$23.40", "$38". */
const MONEY = /\$\d/;

const textOf = (node: ReactTestInstance): string =>
  node.children
    .map(child => (typeof child === 'string' ? child : textOf(child)))
    .join('');

const isHost = (node: ReactTestInstance) => typeof node.type === 'string';
const isText = (node?: ReactTestInstance | null) =>
  (node?.type as unknown) === 'Text';

const hostParent = (node: ReactTestInstance) => {
  let parent = node.parent;
  while (parent && !isHost(parent)) {
    parent = parent.parent;
  }

  return parent;
};

/** The views and texts a view lays out itself, through the components in between. */
const hostChildren = (node: ReactTestInstance): ReactTestInstance[] =>
  node.children.flatMap(child =>
    typeof child === 'string'
      ? []
      : isHost(child)
        ? [child]
        : hostChildren(child),
  );

/**
 * Whether something in a row gives up width to its neighbours: a text that does wraps or is cut.
 * React Native shrinks nothing by default. (The library's Label drops its `flex` prop,
 * Label.tsx:33 and Label.style.ts:9-21; only a `flexShrink` above 0 reaches the style.)
 */
const yields = (style: Record<string, unknown>) => {
  const flex = typeof style.flex === 'number' ? style.flex : undefined;
  const shrink =
    typeof style.flexShrink === 'number'
      ? style.flexShrink
      : flex !== undefined && flex > 0
        ? 1
        : 0;

  // A text that grows from nothing takes only the room its neighbours leave it.
  return shrink > 0 || (flex !== undefined && flex > 0);
};

/**
 * Every text under `root` that holds an amount and could be cut or broken in the middle, with the
 * reason: it is kept to a number of lines without shrinking to fit; it sits in a row and gives up
 * width to its neighbours; or a parent holds it to a share of the row. Buttons are left out: the
 * library keeps their label to one line (Button.tsx:150), so they are checked on their own.
 */
export function cutAmounts(root: ReactTestInstance): string[] {
  const problems: string[] = [];
  const texts = root.findAll(
    node =>
      isText(node) &&
      // Only the outermost text of a nested one.
      !isText(hostParent(node)) &&
      MONEY.test(textOf(node)),
  );

  for (const text of texts) {
    const amount = textOf(text);
    const style = styleOf(text);
    let inButton = false;
    for (let at = text.parent; at; at = at.parent) {
      if (isHost(at) && at.props.accessibilityRole === 'button') {
        inButton = true;
      }
    }
    if (inButton) {
      continue;
    }

    if (text.props.numberOfLines && !text.props.adjustsFontSizeToFit) {
      problems.push(`${amount}: kept to ${text.props.numberOfLines} line(s)`);
    }
    const parent = hostParent(text);
    if (
      parent &&
      styleOf(parent).flexDirection === 'row' &&
      styleOf(parent).flexWrap !== 'wrap'
    ) {
      if (yields(style)) {
        problems.push(`${amount}: gives up width in its row`);
      }
      // Nothing beside it gives up width: a long neighbour pushes it out of the row.
      const neighbours = hostChildren(parent).filter(child => child !== text);
      if (
        neighbours.length > 0 &&
        !neighbours.some(child => yields(styleOf(child)))
      ) {
        problems.push(`${amount}: can be pushed out of its row`);
      }
    }
    for (let at = hostParent(text); at; at = hostParent(at)) {
      const maxWidth = styleOf(at).maxWidth;
      if (typeof maxWidth === 'string') {
        problems.push(`${amount}: held to ${maxWidth} of its row`);
      }
    }
  }

  return problems;
}

/** How many texts under `root` hold an amount: the check above must have something to check. */
export const amountsIn = (root: ReactTestInstance) =>
  root.findAll(
    node =>
      isText(node) && !isText(hostParent(node)) && MONEY.test(textOf(node)),
  ).length;
