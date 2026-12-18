import React from 'react';

import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { themeConfig } from '@tansuk/rott-ui';

import { MOUTH, MUZZLE } from './DogFace';

const EYE = '#FFFFFF';
/** The dog's face, cropped to his brows, eyes and muzzle. */
const VIEW_BOX = '70 30 200 210';

/**
 * The dog's markings on the Everyday card: his tan brows and muzzle, which is all that shows of a
 * Rottweiler on a card of his coat's black. Awake he looks out; on a frozen card he sleeps. The
 * colours are the current coat's, as in `DogFace`. Decoration: hidden from screen readers.
 */
export function CardMarkings({
  size,
  asleep = false,
}: {
  size: number;
  asleep?: boolean;
}) {
  const colors = themeConfig.colors as Record<string, string>;
  const tan = colors.secondary;
  const black = colors['grey-900'];

  return (
    <Svg
      testID={asleep ? 'card-markings-asleep' : 'card-markings-awake'}
      width={size}
      height={size}
      viewBox={VIEW_BOX}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Ellipse
        cx={122}
        cy={58}
        rx={19}
        ry={12.5}
        fill={tan}
        transform="rotate(-14 122 58)"
      />
      <Ellipse
        cx={218}
        cy={58}
        rx={19}
        ry={12.5}
        fill={tan}
        transform="rotate(14 218 58)"
      />
      {asleep ? (
        <Path
          d="M105 102 Q122 116 139 102 M201 102 Q218 116 235 102"
          fill="none"
          stroke={EYE}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ) : (
        <>
          <Circle cx={122} cy={100} r={17} fill={EYE} />
          <Circle cx={218} cy={100} r={17} fill={EYE} />
          <Circle cx={124} cy={102} r={9} fill={black} />
          <Circle cx={220} cy={102} r={9} fill={black} />
        </>
      )}
      <Path d={MUZZLE} fill={tan} />
      <Path
        d={MOUTH}
        fill="none"
        stroke={black}
        strokeWidth={6}
        strokeLinecap="round"
      />
      <Ellipse cx={170} cy={166} rx={27} ry={19} fill={black} />
      <Ellipse cx={163} cy={159} rx={8} ry={4.5} fill={EYE} opacity={0.35} />
    </Svg>
  );
}
