import type {ThemeConfig} from '../models/themeConfig.interface'

type LayoutConfig = NonNullable<ThemeConfig['layout']>

/** Layers layout config per field; a later layer's defined value wins, undefined never overrides. */
export function mergeLayout(
  base: LayoutConfig | undefined,
  override: LayoutConfig | undefined
): LayoutConfig {
  const result: LayoutConfig = {...base}
  if (override?.sideBar !== undefined) {
    result.sideBar = override.sideBar
  }
  if (override?.barMaxFontSizeMultiplier !== undefined) {
    result.barMaxFontSizeMultiplier = override.barMaxFontSizeMultiplier
  }

  return result
}
