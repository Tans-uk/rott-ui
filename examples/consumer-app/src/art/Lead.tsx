import React from 'react';

import Svg, { Circle, Path } from 'react-native-svg';
import { themeConfig } from '@tansuk/rott-ui';

/** The leather itself, the same in every coat. */
export const LEATHER = '#8A4A1E';

interface ArtProps {
  /** Width and height, in points. */
  size: number;
  /** Without one it is decoration, hidden from screen readers. */
  accessibilityLabel?: string;
}

/** What every product drawing passes to its `Svg`: a square, hidden unless it is named. */
export const artFrame = ({ size, accessibilityLabel }: ArtProps) => ({
  width: size,
  height: size,
  viewBox: '0 0 100 100',
  accessible: !!accessibilityLabel,
  accessibilityRole: accessibilityLabel ? ('image' as const) : undefined,
  accessibilityLabel,
  accessibilityElementsHidden: !accessibilityLabel,
  importantForAccessibility: accessibilityLabel
    ? ('yes' as const)
    : ('no-hide-descendants' as const),
});

export type { ArtProps };

/**
 * The leather lead, coiled, with its clip. The leather keeps its colour; the clip takes the coat's
 * `grey-900`, as the canvas draws it in the coat's black. Used in the Shop and on the Apps tab.
 */
export function Lead(props: ArtProps) {
  const clip = (themeConfig.colors as Record<string, string>)['grey-900'];

  return (
    <Svg testID="art-lead" {...artFrame(props)}>
      <Path
        d="M30 78 C8 60 18 20 46 22 C74 24 80 58 56 66 C36 72 30 46 50 42 C62 40 70 50 78 62"
        fill="none"
        stroke={LEATHER}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Circle cx={81} cy={67} r={5} fill="none" stroke={clip} strokeWidth={4} />
      <Path d="M83 72 L87 84" stroke={clip} strokeWidth={6} strokeLinecap="round" />
    </Svg>
  );
}
