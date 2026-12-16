import {defaultThemeConfig} from '../providers/defaultThemeConfig'
import {userConfig} from './userConfig'

type FontFamilies = Record<string, string>

/**
 * Keeps only the entries rott.config changes: an entry equal to the built-in default (the default
 * map is an identity map) is dropped, so a config that spreads `...defaultThemeConfig` does not
 * block provider entries.
 */
function differingFontFamilies(fontFamilies: FontFamilies): FontFamilies {
  const defaults = defaultThemeConfig.fontFamilies as FontFamilies

  return Object.fromEntries(
    Object.entries(fontFamilies).filter(
      ([key, value]) => value !== undefined && value !== defaults[key]
    )
  )
}

/** The `fontFamilies` entries of rott.config that differ from the defaults ({} when absent or unresolved), for layering in RottProvider. Not part of the public API. */
export const userFontFamilies: FontFamilies = differingFontFamilies(userConfig?.fontFamilies ?? {})
