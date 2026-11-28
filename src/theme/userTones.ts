import type {ThemeConfig} from '../models/themeConfig.interface'
import {userConfig} from './userConfig'

/** The raw `tones` from rott.config ({} when absent or unresolved), for layering in RottProvider. Not part of the public API. */
export const userTones: NonNullable<ThemeConfig['tones']> = userConfig?.tones ?? {}
