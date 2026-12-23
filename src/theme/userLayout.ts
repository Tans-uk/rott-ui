import type {ThemeConfig} from '../models/themeConfig.interface'
import {defaultThemeConfig} from '../providers/defaultThemeConfig'
import {userConfig} from './userConfig'

type LayoutConfig = NonNullable<ThemeConfig['layout']>

/**
 * Keeps only what rott.config changes: fields equal to the built-in default are dropped, so a
 * config that spreads `...defaultThemeConfig` does not block provider values.
 */
function differingLayout(layout: LayoutConfig): LayoutConfig {
  const defaults = defaultThemeConfig.layout as LayoutConfig

  return Object.fromEntries(
    Object.entries(layout).filter(
      ([key, value]) => value !== undefined && value !== defaults[key as keyof LayoutConfig]
    )
  ) as LayoutConfig
}

/** The `layout` section of rott.config that differs from the defaults ({} when absent or unresolved), for layering in RottProvider. Not part of the public API. */
export const userLayout: LayoutConfig = differingLayout(userConfig?.layout ?? {})
