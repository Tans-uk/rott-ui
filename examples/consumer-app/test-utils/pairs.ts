import { themeConfig } from '@tansuk/rott-ui';
import type { ReactTestInstance } from 'react-test-renderer';

import { styleOf } from './edges';

/** The text and background pairs the spec allows, by theme name: [text, background]. */
export const allowedPairs: [string, string][] = [
  ['white', 'grey-900'],
  ['white', 'grey-800'],
  ['white', 'primary'],
  ['grey-100', 'grey-900'],
  ['grey-100', 'grey-800'],
  ['grey-900', 'white'],
  ['grey-900', 'grey-100'],
  ['grey-900', 'secondary'],
  ['primary', 'white'],
  ['primary', 'grey-100'],
  ['primary', 'primary-100'],
  ['primary-800', 'primary-100'],
  ['secondary', 'grey-900'],
  ['secondary', 'grey-800'],
  ['neutral-alpha-900', 'white'],
  ['neutral-alpha-900', 'grey-100'],
];

const isHost = (node: ReactTestInstance) => typeof node.type === 'string';

const backgroundOf = (node: ReactTestInstance) => {
  const background = styleOf(node).backgroundColor as string | undefined;

  return background && background !== 'transparent' ? background : undefined;
};

/** The host views right below a host view, through the components between them. */
function hostChildren(node: ReactTestInstance): ReactTestInstance[] {
  return node.children.flatMap(child =>
    typeof child === 'string'
      ? []
      : isHost(child)
        ? [child]
        : hostChildren(child),
  );
}

/** The nearest host view above a node. */
function hostParent(node: ReactTestInstance): ReactTestInstance | null {
  let parent = node.parent;
  while (parent && !isHost(parent)) {
    parent = parent.parent;
  }

  return parent;
}

/**
 * The library's chip draws its colour on a pill that lies behind its label: a view beside the
 * view the label is in, not above it. Its test id ends in `-pill`.
 */
function pillBeside(node: ReactTestInstance): ReactTestInstance | undefined {
  const parent = hostParent(node);

  return parent
    ? hostChildren(parent).find(
        child =>
          child !== node &&
          String(child.props.testID ?? '').endsWith('-pill') &&
          backgroundOf(child) !== undefined,
      )
    : undefined;
}

/**
 * The colour a text is drawn on: the nearest view above it with a background that is not clear,
 * or a chip's pill behind it.
 */
function groundOf(node: ReactTestInstance): string | undefined {
  for (let current = node.parent; current; current = current.parent) {
    if (!isHost(current)) {
      continue;
    }
    const pill = pillBeside(current);
    const ground = backgroundOf(current) ?? (pill && backgroundOf(pill));
    if (ground) {
      return ground;
    }
  }

  return undefined;
}

export interface TextPair {
  text: string;
  color: string;
  ground: string | undefined;
  allowed: boolean;
}

/** Whether a node lies inside a view with the given test id. */
function inside(node: ReactTestInstance, testID: string): boolean {
  for (let current = node.parent; current; current = current.parent) {
    if (current.props.testID === testID) {
      return true;
    }
  }

  return false;
}

export interface TextPairOptions {
  /**
   * The test id of parts whose text is left out, such as the inside of a gallery tile: the
   * library's own drawing of a component, shown on purpose and hidden from screen readers.
   */
  leaveOut?: string;
}

/**
 * Every text under `root` with its colour and the colour below it, and whether the pair is one of
 * the spec's, in the colours of the current coat. A colour that is no theme colour fails.
 */
export function textPairs(
  root: ReactTestInstance,
  { leaveOut }: TextPairOptions = {},
): TextPair[] {
  const colors = themeConfig.colors as Record<string, string>;
  const allowed = allowedPairs.map(([text, ground]) => [
    colors[text],
    colors[ground],
  ]);

  return root
    .findAll(node => (node.type as unknown) === 'Text')
    .filter(node => {
      const content = [node.props.children].flat(Infinity).join('');

      return content.trim().length > 0;
    })
    .filter(node => !leaveOut || !inside(node, leaveOut))
    .map(node => {
      const color = styleOf(node).color as string;
      const ground = groundOf(node);

      return {
        text: [node.props.children].flat(Infinity).join(''),
        color,
        ground,
        allowed: allowed.some(([t, g]) => t === color && g === ground),
      };
    });
}
