import {themeConfig} from '../providers/RottProvider'

/**
 * Maps a font role to the font configured in `fontFamilies` (built-in defaults, RottProvider
 * `config` or rott.config). Read at call time; a name that is not a role is returned as it is.
 */
export const resolveFontFamily = (name: string): string => {
  const fontFamilies = themeConfig?.fontFamilies

  // Own keys only, so a name like 'constructor' is not read from Object.prototype.
  return fontFamilies && Object.prototype.hasOwnProperty.call(fontFamilies, name)
    ? (fontFamilies[name] ?? name)
    : name
}
