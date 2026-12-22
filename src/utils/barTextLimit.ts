import {defaultThemeConfig, themeConfig} from '../providers'

/** Beyond this a title in the side bar would run into the next item. */
const SIDE_BAR_LIMIT = 2

/**
 * The `maxFontSizeMultiplier` of a label in a bar, from `layout.barMaxFontSizeMultiplier`; 0 means
 * no limit. Read it while rendering: RottProvider merges its `config` into the theme.
 */
export const barTextLimit = (): number =>
  themeConfig.layout?.barMaxFontSizeMultiplier ?? defaultThemeConfig.layout.barMaxFontSizeMultiplier

/** The same for an item in the side bar, which always keeps a limit. */
export const sideBarTextLimit = (): number => {
  const limit = barTextLimit()

  // React Native reads anything below 1 as no limit.
  return limit >= 1 && limit <= SIDE_BAR_LIMIT ? limit : SIDE_BAR_LIMIT
}
