import React, { type ComponentType } from 'react';

import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { themeConfig } from '@tansuk/rott-ui';

import type { ProductId } from '../navigation/types';
import { artFrame, Lead, LEATHER, type ArtProps } from './Lead';

/**
 * The six products, drawn as on the canvas. Where the canvas uses a colour of the coat (its black,
 * tan, rust or the light rust) the drawing takes the theme's, so it follows the coat; the things'
 * own colours stay: the leather, the steel, the red of the toy's ends, the green flask.
 */
const STEEL = '#A2968A';
const STEEL_LIGHT = '#F3EEE7';
const RED = '#D11F3A';
const WOOL_SEAM = '#F7D3A6';
const BOTTLE = '#187A5A';
const BOTTLE_BAND = '#D1FAE5';

const coat = () => themeConfig.colors as Record<string, string>;

export function Bowl(props: ArtProps) {
  const c = coat();

  return (
    <Svg testID="art-bowl" {...artFrame(props)}>
      <Path d="M18 48 H82 L90 78 H10 Z" fill={STEEL} />
      <Path d="M10 78 H90 V82 H10 Z" fill={c['grey-900']} />
      <Ellipse cx={50} cy={48} rx={32} ry={9} fill={STEEL_LIGHT} />
      <Ellipse cx={50} cy={49} rx={25} ry={6} fill={c.primary} />
    </Svg>
  );
}

export function Toy(props: ArtProps) {
  const c = coat();

  return (
    <Svg testID="art-toy" {...artFrame(props)}>
      <Path
        d="M26 74 L74 26"
        stroke={c.secondary}
        strokeWidth={13}
        strokeLinecap="round"
      />
      <Path
        d="M36 54 L46 64 M45 45 L55 55 M54 36 L64 46"
        stroke={LEATHER}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Circle cx={27} cy={73} r={11} fill={RED} />
      <Circle cx={73} cy={27} r={11} fill={RED} />
    </Svg>
  );
}

export function Bed(props: ArtProps) {
  const c = coat();

  return (
    <Svg testID="art-bed" {...artFrame(props)}>
      <Rect x={8} y={44} width={84} height={36} rx={18} fill={c['grey-900']} />
      <Ellipse cx={50} cy={52} rx={33} ry={12} fill={c['primary-100']} />
      <Path
        d="M30 50 Q50 60 70 50"
        stroke={WOOL_SEAM}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function Collar(props: ArtProps) {
  const c = coat();

  return (
    <Svg testID="art-collar" {...artFrame(props)}>
      <Ellipse
        cx={50}
        cy={46}
        rx={34}
        ry={22}
        fill="none"
        stroke={c.primary}
        strokeWidth={9}
      />
      <Rect x={42} y={60} width={16} height={14} rx={3} fill={c.secondary} />
      <Circle cx={50} cy={82} r={7} fill={c.secondary} />
    </Svg>
  );
}

export function Flask(props: ArtProps) {
  const c = coat();

  return (
    <Svg testID="art-flask" {...artFrame(props)}>
      <Rect x={36} y={30} width={28} height={56} rx={8} fill={BOTTLE} />
      <Rect x={40} y={16} width={20} height={16} rx={4} fill={c['grey-900']} />
      <Rect x={36} y={50} width={28} height={12} fill={BOTTLE_BAND} />
    </Svg>
  );
}

const drawings: Record<ProductId, ComponentType<ArtProps>> = {
  lead: Lead,
  bowl: Bowl,
  toy: Toy,
  bed: Bed,
  collar: Collar,
  flask: Flask,
};

/** The drawing of a product, `size` points square. */
export function ProductArt({ id, ...props }: ArtProps & { id: ProductId }) {
  const Drawing = drawings[id];

  return <Drawing {...props} />;
}
