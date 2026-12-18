import React from 'react';

import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { themeConfig } from '@tansuk/rott-ui';

import { coatColors, type CoatName } from '../theme/coats';
import { useCoat } from '../theme/CoatProvider';

export type DogMood = 'happy' | 'calm' | 'sad' | 'asleep' | 'curious';

/**
 * The layers of his face, from the back: ears, tongue, muzzle (with the mouth and the nose),
 * brows, eyes. The head lies behind them all and has its own prop.
 */
export type DogLayer = 'ears' | 'tongue' | 'muzzle' | 'brows' | 'eyes';

/** The ears are a shade of the coat the theme has no name for. */
const ears: Record<CoatName, string> = {
  Rottweiler: '#3A2E24',
  Weimaraner: '#63636F',
  Golden: '#95601F',
  Husky: '#3C4B58',
};
const TONGUE = '#E4576A';
const TONGUE_LINE = '#B93A4D';
const EYE = '#FFFFFF';

const HEAD =
  'M170 20 C92 20 56 66 56 128 C56 206 106 250 170 250 C234 250 284 206 284 128 C284 66 248 20 170 20 Z';
const LEFT_EAR =
  'M62 58 C30 40 8 62 14 104 C18 132 40 136 54 112 C62 98 70 84 78 72 Z';
const RIGHT_EAR =
  'M278 58 C310 40 332 62 326 104 C322 132 300 136 286 112 C278 98 270 84 262 72 Z';
const TONGUE_SHAPE =
  'M148 208 H192 V238 C192 252 182 262 170 262 C158 262 148 252 148 238 Z';
/** His tan muzzle; shared with the card's markings. */
export const MUZZLE =
  'M170 132 C150 126 118 140 104 168 C90 198 108 232 140 232 C154 232 164 226 170 218 C176 226 186 232 200 232 C232 232 250 198 236 168 C222 140 190 126 170 132 Z';
export const MOUTH =
  'M170 184 V206 M132 200 C142 216 160 216 170 206 C180 216 198 216 208 200';
const SAD_MOUTH =
  'M170 184 V206 M134 218 C146 202 160 202 170 206 C180 202 194 202 206 218';

/** His drawing's own units; every position on his face is in them. */
export const DOG_WIDTH = 340;
export const DOG_HEIGHT = 270;
const WIDTH = DOG_WIDTH;
const HEIGHT = DOG_HEIGHT;

interface DogFaceProps {
  width: number;
  mood?: DogMood;
  /** Draws this coat instead of the current one. */
  coat?: CoatName;
  /** A light line around him, for a dark surface where his head would disappear. */
  outlined?: boolean;
  /**
   * Draws his head. Leave it out on a surface of his coat's colour, such as the coat header, where
   * only the ears and the markings show. Defaults to true.
   */
  head?: boolean;
  /** Without one he is decoration, hidden from screen readers. */
  accessibilityLabel?: string;
  /**
   * Draws only these layers, for a face whose parts move on their own, as on the home screen.
   * Defaults to all of them.
   */
  layers?: readonly DogLayer[];
  /** Defaults to `dog-face`. */
  testID?: string;
}

/**
 * The dog's face, in the colours of the current coat: the coat's `grey-900` for his head, eyes and
 * nose, its `secondary` for his markings.
 */
export function DogFace({
  width,
  mood = 'happy',
  coat,
  outlined = false,
  head = true,
  accessibilityLabel,
  layers,
  testID = 'dog-face',
}: DogFaceProps) {
  const draws = (layer: DogLayer) => !layers || layers.includes(layer);
  const current = useCoat().coat;
  const colors = (coat ? coatColors(coat) : themeConfig.colors) as Record<
    string,
    string
  >;
  const tan = colors.secondary;
  const black = colors['grey-900'];
  const ear = ears[coat ?? current];
  const outline = (themeConfig.colors as Record<string, string>)['grey-100'];

  const curious = mood === 'curious';
  const brows: [number, number][] =
    mood === 'sad'
      ? [
          [24, 62],
          [-24, 62],
        ]
      : [
          [-14, curious ? 52 : 58],
          [14, 58],
        ];

  const eye = (x: number) =>
    mood === 'asleep' ? (
      <Path
        key={x}
        d={`M${x - 17} 102 Q${x} 116 ${x + 17} 102`}
        fill="none"
        stroke={EYE}
        strokeWidth={6}
        strokeLinecap="round"
      />
    ) : (
      <G key={x}>
        <Circle cx={x} cy={100} r={19} fill={EYE} />
        <Circle
          cx={x + (curious ? 7 : 0)}
          cy={mood === 'sad' ? 106 : curious ? 97 : 102}
          r={10.5}
          fill={black}
        />
        <Circle
          cx={x + (curious ? 10 : 4)}
          cy={curious ? 93 : 97}
          r={3.4}
          fill={EYE}
        />
      </G>
    );

  const tongue = mood === 'happy' && draws('tongue');
  const silhouette = (head ? [HEAD] : []).concat(
    draws('ears') ? [LEFT_EAR, RIGHT_EAR] : [],
    tongue ? [TONGUE_SHAPE] : [],
  );

  return (
    <Svg
      testID={testID}
      width={width}
      height={Math.round((width * HEIGHT) / WIDTH)}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      accessible={!!accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!accessibilityLabel}
      importantForAccessibility={
        accessibilityLabel ? 'yes' : 'no-hide-descendants'
      }
    >
      {outlined &&
        silhouette.map(d => (
          <Path
            key={d}
            testID="dog-outline"
            d={d}
            fill={outline}
            stroke={outline}
            // As in the bundled pictures: 10 units, half of it outside the shape.
            strokeWidth={10}
            strokeLinejoin="round"
          />
        ))}
      {head && <Path testID="dog-head" d={HEAD} fill={black} />}
      {draws('ears') && (
        <>
          <Path d={LEFT_EAR} fill={ear} />
          <Path d={RIGHT_EAR} fill={ear} />
        </>
      )}
      {tongue && (
        <>
          <Path d={TONGUE_SHAPE} fill={TONGUE} />
          <Path
            d="M170 214 V240"
            stroke={TONGUE_LINE}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </>
      )}
      {draws('muzzle') && (
        <>
          <Path testID="dog-muzzle" d={MUZZLE} fill={tan} />
          <Path
            d={mood === 'sad' ? SAD_MOUTH : MOUTH}
            fill="none"
            stroke={black}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <Ellipse
            testID="dog-nose"
            cx={170}
            cy={166}
            rx={27}
            ry={19}
            fill={black}
          />
          <Ellipse
            cx={163}
            cy={159}
            rx={8}
            ry={4.5}
            fill={EYE}
            opacity={0.35}
          />
        </>
      )}
      {draws('brows') && (
        <>
          <Ellipse
            cx={122}
            cy={brows[0][1]}
            rx={19}
            ry={12.5}
            fill={tan}
            transform={`rotate(${brows[0][0]} 122 ${brows[0][1]})`}
          />
          <Ellipse
            cx={218}
            cy={brows[1][1]}
            rx={19}
            ry={12.5}
            fill={tan}
            transform={`rotate(${brows[1][0]} 218 ${brows[1][1]})`}
          />
        </>
      )}
      {draws('eyes') && (
        <>
          {eye(122)}
          {eye(218)}
        </>
      )}
    </Svg>
  );
}
