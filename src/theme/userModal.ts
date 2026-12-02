import type {ThemeConfig} from '../models/themeConfig.interface'
import {userConfig} from './userConfig'

/** The `modal` section of rott.config ({} when absent or unresolved), for layering in RottProvider. Not part of the public API. */
export const userModal: NonNullable<ThemeConfig['modal']> = userConfig?.modal ?? {}
