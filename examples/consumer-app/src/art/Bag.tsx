import React from 'react';

import Svg, { Path } from 'react-native-svg';

/**
 * The shopping bag of the cart button, from the canvas. The library's icons have no bag. Drawn in
 * the colour it is given, hidden from screen readers: the button carries the name.
 */
export function Bag({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d="M5 8H19L20 20C20 21 19.3 21.5 18.5 21.5H5.5C4.7 21.5 4 21 4 20L5 8Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M8.5 10.5V6.5C8.5 4.5 10 3 12 3C14 3 15.5 4.5 15.5 6.5V10.5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}
