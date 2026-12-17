import { coatColors, type CoatName } from '../../theme/coats';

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
    '} as const);',
  ].join('\n');
}
