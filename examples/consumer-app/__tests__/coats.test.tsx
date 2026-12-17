/**
 * The four coats: their colours, and every text pair of the spec at 4.5:1 in each of them.
 *
 * @format
 */

import { defaultThemeConfig } from '@tansuk/rott-ui';

import { contrast, parse } from '../../../src/__tests__/utils/contrast';
import {
  coatColors,
  coatNames,
  coatTones,
  type CoatName,
} from '../src/theme/coats';

/** An rgba() colour laid over an opaque background, as the screen shows it. */
const over = (color: string, background: string) => {
  const alpha = Number(color.match(/rgba\([^)]*,\s*([\d.]+)\)/)?.[1] ?? 1);
  const [r, g, b] = parse(color);
  const [br, bg, bb] = parse(background);
  const mix = (top: number, bottom: number) =>
    Math.round(top * alpha + bottom * (1 - alpha));

  return `rgb(${mix(r, br)}, ${mix(g, bg)}, ${mix(b, bb)})`;
};

/** Text colour, background: the pairs the spec lists, and the only ones the app uses for text. */
const pairs: [string, string][] = [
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

describe('coats', () => {
  it('are the four of the spec', () => {
    expect(coatNames).toEqual(['Rottweiler', 'Weimaraner', 'Golden', 'Husky']);
  });

  it.each([
    [
      'Rottweiler',
      '#1F1915',
      '#33291F',
      '#EBA75E',
      '#A33C08',
      '#F8E2D4',
      '#7A2C05',
    ],
    [
      'Weimaraner',
      '#4A4A55',
      '#505059',
      '#C9C3CF',
      '#5B4B8A',
      '#E6E1F2',
      '#453873',
    ],
    [
      'Golden',
      '#7A4A12',
      '#834F14',
      '#FFD58A',
      '#9A5B00',
      '#FFF0D2',
      '#734300',
    ],
    ['Husky', '#26323D', '#334350', '#DCE6EC', '#1F6A8C', '#DDEFF7', '#154E68'],
  ])(
    '%s sets the colours of the table',
    (name, grey900, grey800, secondary, primary, primary100, primary800) => {
      const colors = coatColors(name as CoatName);

      expect(colors).toMatchObject({
        'grey-900': grey900,
        'grey-800': grey800,
        secondary,
        primary,
        'primary-100': primary100,
        'primary-800': primary800,
        'primary-700': primary,
      });
    },
  );

  it.each(coatNames)(
    '%s makes its neutral-alpha colours from its grey-900',
    name => {
      const colors = coatColors(name);
      const [r, g, b] = parse(colors['grey-900']);

      expect(colors['neutral-alpha-900']).toBe(`rgba(${r}, ${g}, ${b}, 0.9)`);
      expect(colors['neutral-alpha-100']).toBe(`rgba(${r}, ${g}, ${b}, 0.1)`);
    },
  );

  describe.each(coatNames)('%s', name => {
    // What the app gives the library: the built-in palette with the coat on top.
    const colors: Record<string, string> = {
      ...defaultThemeConfig.colors,
      ...coatColors(name),
    };

    it.each(pairs)('%s text on %s reaches 4.5:1', (text, background) => {
      const back = colors[background];
      expect(contrast(over(colors[text], back), back)).toBeGreaterThanOrEqual(
        4.5,
      );
    });
  });

  it.each([
    ['Rottweiler', undefined],
    ['Weimaraner', '#C9C9D1'],
    ['Golden', '#E6D5BB'],
    ['Husky', undefined],
  ])('%s sets the neutral solid background %s', (name, solid) => {
    expect(coatTones(name as CoatName).neutral?.solidBackground).toBe(solid);
  });

  describe.each(coatNames)('%s tones', name => {
    const colors: Record<string, string> = {
      ...defaultThemeConfig.colors,
      ...coatColors(name),
    };
    const resolve = (value: string) => colors[value] ?? value;
    const tones = Object.entries(defaultThemeConfig.tones).flatMap(
      ([tone, slots]) => {
        const merged = { ...slots, ...coatTones(name)[tone] };

        return [
          [`${tone} soft`, merged.foreground, merged.background],
          [`${tone} solid`, merged.solidForeground, merged.solidBackground],
        ] as [string, string, string][];
      },
    );

    it('has the six tones', () => {
      expect(tones).toHaveLength(12);
    });

    it.each(tones)('%s reaches 4.5:1', (_, foreground, background) => {
      expect(
        contrast(resolve(foreground), resolve(background)),
      ).toBeGreaterThanOrEqual(4.5);
    });
  });
});
