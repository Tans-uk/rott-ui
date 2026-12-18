import {defaultThemeConfig} from '../providers/defaultThemeConfig'
import {userConfig} from './userConfig'

type Colors = Record<string, string>

/**
 * Drops the entries whose value is undefined, so `{primary: undefined}` leaves the colour below it
 * in place instead of erasing it. Not part of the public API.
 */
export function definedColors(colors: Partial<Colors> | undefined): Colors {
  return Object.fromEntries(
    Object.entries(colors ?? {}).filter(([, value]) => value !== undefined)
  ) as Colors
}

/**
 * Keeps only the entries rott.config changes: an entry equal to the built-in default is dropped,
 * so a config that spreads `...defaultThemeConfig` does not block provider colours.
 */
function differingColors(colors: Colors): Colors {
  const defaults = defaultThemeConfig.colors as Colors

  return Object.fromEntries(
    Object.entries(definedColors(colors)).filter(([key, value]) => value !== defaults[key])
  )
}

/**
 * The `colors` entries of rott.config that differ from the defaults ({} when absent or
 * unresolved), for layering in RottProvider. Not part of the public API.
 */
export const userColors: Colors = differingColors((userConfig?.colors ?? {}) as Colors)
