import type {ThemeConfig} from '../models/themeConfig.interface'
import {defaultThemeConfig} from '../providers/defaultThemeConfig'
import {userConfig} from './userConfig'

type ModalConfig = NonNullable<ThemeConfig['modal']>

/**
 * Keeps only what rott.config changes: fields equal to the built-in default are dropped, so a
 * config that spreads `...defaultThemeConfig` does not block provider values.
 */
function differingModal(modal: ModalConfig): ModalConfig {
  const defaults = defaultThemeConfig.modal as ModalConfig

  return Object.fromEntries(
    Object.entries(modal).filter(
      ([key, value]) => value !== undefined && value !== defaults[key as keyof ModalConfig]
    )
  ) as ModalConfig
}

/** The `modal` section of rott.config that differs from the defaults ({} when absent or unresolved), for layering in RottProvider. Not part of the public API. */
export const userModal: ModalConfig = differingModal(userConfig?.modal ?? {})
