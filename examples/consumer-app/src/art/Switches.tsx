import React from 'react';

import Svg, { Circle, Rect } from 'react-native-svg';
import { themeConfig } from '@tansuk/rott-ui';

/**
 * Two switches, one on and one off, for the Account block of the Apps tab, as on the canvas: a
 * tan track with its knob to the right, and a smaller see-through track with its knob to the
 * left. Drawn in the coat's colours; decoration, hidden from screen readers.
 */
export function Switches({ scale = 1 }: { scale?: number }) {
  const colors = themeConfig.colors as Record<string, string>;
  const white = colors.white;

  return (
    <Svg
      testID="art-switches"
      width={148 * scale}
      height={138 * scale}
      viewBox="0 0 148 138"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Rect width={148} height={72} rx={36} fill={colors.secondary} />
      <Circle cx={112} cy={36} r={29} fill={white} />
      <Rect
        x={36}
        y={84}
        width={112}
        height={54}
        rx={27}
        fill={white}
        fillOpacity={0.28}
      />
      <Circle cx={63} cy={111} r={21} fill={white} />
    </Svg>
  );
}
