import type {ThemeConfig} from '../models/themeConfig.interface'
import {defaultThemeConfig} from '../providers/defaultThemeConfig'
import {userConfig} from './userConfig'

type ReferenceDevice = Partial<ThemeConfig['referenceDevice']>

/**
 * Keeps only what rott.config changes: fields equal to the built-in default are dropped, so a
 * config that spreads `...defaultThemeConfig` does not block provider values.
 */
function differingReferenceDevice(referenceDevice: ReferenceDevice): ReferenceDevice {
  const defaults = defaultThemeConfig.referenceDevice as ReferenceDevice

  return Object.fromEntries(
    Object.entries(referenceDevice).filter(
      ([key, value]) => value !== undefined && value !== defaults[key as keyof ReferenceDevice]
    )
  ) as ReferenceDevice
}

/** The `referenceDevice` section of rott.config that differs from the defaults ({} when absent or unresolved), for layering in RottProvider. Not part of the public API. */
export const userReferenceDevice: ReferenceDevice = differingReferenceDevice(
  userConfig?.referenceDevice ?? {}
)
