import React from 'react';

import { StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

const styles = StyleSheet.create({
  behind: { position: 'absolute', left: 0, top: 0 },
});

export interface LeadPoint {
  /** The centre of a step's number, in points from the top left of the steps. */
  x: number;
  y: number;
}

interface StepLeadProps {
  /** The numbers the lead passes through, from the first step to the last. */
  points: LeadPoint[];
  /** Where the clip hangs, below the last step. */
  end: number;
  width: number;
  height: number;
  /** Colours, from the theme: the leather and the clip. */
  rope: string;
  clip: string;
}

/**
 * The dog lead the steps of a workflow hang on, as on the canvas: from the top edge down through
 * every number, swinging between them, and its clip below the last one. Decoration, hidden from
 * screen readers.
 */
export function StepLead({
  points,
  end,
  width,
  height,
  rope,
  clip,
}: StepLeadProps) {
  if (points.length === 0) {
    return null;
  }
  const [first] = points;
  const last = points[points.length - 1];
  const swings = points
    .slice(1)
    .map(
      (point, i) =>
        `C${points[i].x} ${point.y - 28} ${point.x} ${point.y - 38} ${point.x} ${point.y}`,
    )
    .join(' ');
  const d = `M${first.x} 0 V${first.y} ${swings} V${end - 14}`;

  return (
    <Svg
      testID="art-step-lead"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={styles.behind}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d={d}
        fill="none"
        stroke={rope}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <Circle
        cx={last.x}
        cy={end}
        r={7}
        fill="none"
        stroke={clip}
        strokeWidth={4}
      />
    </Svg>
  );
}
