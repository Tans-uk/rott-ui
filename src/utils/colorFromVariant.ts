import {type Variant} from '../models'
import {defaultThemeConfig, themeConfig} from '../providers'

/**
 * Resolves a variant name to its color. The lookup uses the effective theme colors —
 * rott.config merged with RottProvider config, rott.config winning on collisions — and
 * returns the input unchanged when it is not a known name, so literal colors pass through.
 */
export const colorFromVariant = (variant: Variant = 'primary') => {
  const colors = themeConfig.colors

  return Object.prototype.hasOwnProperty.call(colors, variant)
    ? (colors[variant as string] as string)
    : variant
}

/**
 * A theme colour by name. An app's `colors` replace the default palette, so a name may be
 * missing from it; the library default stands in then.
 */
export const themeColorOrDefault = (name: keyof typeof defaultThemeConfig.colors): string =>
  (themeConfig.colors as Record<string, string>)[name] ?? defaultThemeConfig.colors[name]

export const textcolorFromVariant = (variant: Variant = 'primary') => {
  switch (variant) {
    // OUTLINE MAIN
    case 'primary-outline':
      return themeColorOrDefault('primary')
    case 'secondary-outline':
      return themeColorOrDefault('secondary')
    case 'white':
    case 'grey-100':
    case 'secondary':
    case 'warning':
      return themeColorOrDefault('grey-900')

    // OUTLINE SEMANTIC
    case 'danger-outline':
      return themeColorOrDefault('danger')
    case 'success-outline':
      return themeColorOrDefault('success')
    case 'info-outline':
      return themeColorOrDefault('info')
    case 'warning-outline':
      return themeColorOrDefault('warning')
    case 'transparent':
      return themeColorOrDefault('grey-900')

    default:
      return themeColorOrDefault('white')
  }
}
