import { coatColors, coatTones, type CoatName } from '../../theme/coats';

/** A colour name as it is written in an object literal: quoted only when it has to be. */
const key = (name: string) =>
  /^[A-Za-z_$][\w$]*$/.test(name) ? name : `'${name}'`;

/**
 * The rott.config.ts that gives an app this coat. It keeps the defaults: a rott.config with its
 * own `colors` replaces the built-in palette, and one without icons and images drops the built-in
 * ones.
 */
export function rottConfigCode(coat: CoatName): string {
  const colors = Object.entries(coatColors(coat))
    .map(([name, value]) => `    ${key(name)}: '${value}',`)
    .join('\n');

  const tones = Object.entries(coatTones(coat)).flatMap(([tone, slots]) => [
    `    ${key(tone)}: {`,
    `      ...defaultThemeConfig.tones.${tone},`,
    ...Object.entries(slots).map(
      ([slot, value]) => `      ${key(slot)}: '${value}',`,
    ),
    '    },',
  ]);

  return [
    '// rott.config.ts',
    "import { defaultThemeConfig, defineRottConfig } from '@tansuk/rott-ui/config';",
    '',
    'export const config = defineRottConfig({',
    '  ...defaultThemeConfig,',
    '  colors: {',
    '    ...defaultThemeConfig.colors,',
    colors,
    '  },',
    ...(tones.length
      ? ['  tones: {', '    ...defaultThemeConfig.tones,', ...tones, '  },']
      : []),
    '} as const);',
  ].join('\n');
}
