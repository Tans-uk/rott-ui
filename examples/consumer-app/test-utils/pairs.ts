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

/** The colour a text is drawn on: the nearest view above it with a background that is not clear. */
function groundOf(node: ReactTestInstance): string | undefined {
  for (let current = node.parent; current; current = current.parent) {
    if (!isHost(current)) {
      continue;
    }
    const background = styleOf(current).backgroundColor as string | undefined;
    if (background && background !== 'transparent') {
      return background;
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

/**
 * Every text under `root` with its colour and the colour below it, and whether the pair is one of
 * the spec's, in the colours of the current coat. A colour that is no theme colour fails.
 */
export function textPairs(root: ReactTestInstance): TextPair[] {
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
