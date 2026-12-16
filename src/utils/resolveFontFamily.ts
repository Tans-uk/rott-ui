import {themeConfig} from '../providers/RottProvider'

/**
 * Maps a Markpro face name to the font configured in `fontFamilies` (RottProvider `config` or
 * rott.config). Read at call time; a name without an entry is returned as it is.
 */
export const resolveFontFamily = (name: string): string => themeConfig?.fontFamilies?.[name] ?? name
