import type {ThemeConfig} from '../models/themeConfig.interface'
import {defaultThemeConfig} from '../providers/defaultThemeConfig'
import {userConfig} from './userConfig'

type Tones = NonNullable<ThemeConfig['tones']>

/**
 * Keeps only what rott.config changes: slots equal to the built-in default are dropped, so a
 * config that spreads `...defaultThemeConfig` does not block provider tones.
 */
function differingTones(tones: Tones): Tones {
  const defaults = defaultThemeConfig.tones as Tones
  const result: Tones = {}
  for (const name of Object.keys(tones)) {
    const slots = tones[name] as Record<string, unknown>
    const base = Object.prototype.hasOwnProperty.call(defaults, name)
      ? (defaults[name] as Record<string, unknown>)
      : undefined
    const kept = base
      ? Object.fromEntries(Object.entries(slots).filter(([slot, value]) => value !== base[slot]))
      : slots
    if (Object.keys(kept).length > 0) {
      result[name] = kept as Tones[string]
    }
  }

  return result
}

/** The `tones` from rott.config that differ from the defaults ({} when absent or unresolved), for layering in RottProvider. Not part of the public API. */
export const userTones: Tones = differingTones(userConfig?.tones ?? {})
