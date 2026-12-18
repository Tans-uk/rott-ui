import type { ReactTestInstance } from 'react-test-renderer';

type Style = Record<string, unknown>;

/** A host element's style, flattened. */
export const styleOf = (node: ReactTestInstance): Style =>
  Object.assign({}, ...[node.props.style].flat(Infinity).filter(Boolean));

const side = (
  style: Style,
  kind: 'padding' | 'margin',
  edge: 'Left' | 'Right',
) =>
  Number(
    style[`${kind}${edge}`] ?? style[`${kind}Horizontal`] ?? style[kind] ?? 0,
  );

/** Only host views count: composite parents repeat their child's props. */
const isHost = (node: ReactTestInstance) => typeof node.type === 'string';

/**
 * How far `node` starts from the left (or ends from the right) of `ancestor`, from the margins and
 * paddings on the way; `ancestor` defaults to the root, the screen.
 */
export function inset(
  node: ReactTestInstance,
  edge: 'Left' | 'Right',
  ancestor?: ReactTestInstance,
): number {
  let total = 0;
  let current: ReactTestInstance | null = node;
  while (current && current !== ancestor) {
    if (isHost(current)) {
      total += side(styleOf(current), 'margin', edge);
    }
    let parent: ReactTestInstance | null = current.parent;
    while (parent && parent !== ancestor && !isHost(parent)) {
      parent = parent.parent;
    }
    if (parent && parent !== ancestor) {
      total += side(styleOf(parent), 'padding', edge);
    }
    current = parent;
  }

  return total;
}

/** The nearest vertical scroll view above `node`: the screen's own. */
export function screenScroll(node: ReactTestInstance): ReactTestInstance {
  let current = node.parent;
  while (current) {
    if (current.props.testID === 'scroll-view-test-id' && isHost(current)) {
      return current;
    }
    current = current.parent;
  }
  throw new Error('no screen scroll view above this element');
}

/**
 * Whether `node` reaches both edges of the screen: the screen's scroll view, which clips what it
 * holds, starts at the screen's edges, and nothing between them moves `node` in.
 */
export function edgeToEdge(node: ReactTestInstance) {
  const scroll = screenScroll(node);

  return {
    scroll: [inset(scroll, 'Left'), inset(scroll, 'Right')],
    inside: [inset(node, 'Left', scroll), inset(node, 'Right', scroll)],
  };
}
