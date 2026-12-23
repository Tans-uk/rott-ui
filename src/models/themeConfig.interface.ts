import {ImageSourcePropType} from 'react-native'

import {Language} from './language.interface'
import type {ToneSlots} from './tone.type'

/** Look of the Modal sheet's drag handle. */
export type ModalHandleVariant = 'strip' | 'pill'

export interface ThemeConfig {
  /**
   * The device the design was drawn for. Sizes scale by the window size relative to this device,
   * and `display.setWidth` / `display.setHeight` take their percentages of it. Defaults to
   * 390x844; an invalid width or height (not a finite number above 0) falls back to the default
   * for that field. Per field, rott.config wins over RottProvider `config`.
   */
  referenceDevice: {
    width: number
    height: number
  }
  options?: {
    /** @deprecated Has no effect and will be removed in a future release. Read the detected value with `useRottContext`. */
    hasNotch?: boolean
    /** @deprecated Has no effect and will be removed in a future release. Read the detected value with `useRottContext`. */
    hasDynamicIsland?: boolean
    language?: Language
  }
  colors: Record<string, string>
  /** Configurable colour sets (background/foreground and solid pair). Merged per tone and per slot. */
  tones?: Record<string, Partial<ToneSlots>>
  /** Defaults for Modal sheet options; each field is overridden by the matching Modal prop. */
  modal?: {
    sheetRadius?: number
    handleVariant?: ModalHandleVariant
  }
  /** Where bars go and how far their labels grow. Per field, rott.config wins over RottProvider `config`. */
  layout?: {
    /**
     * `'auto'` (the default): where the system reserves a strip at the side of the window, as on
     * iPhone Duo, a Container moves the Header's buttons and the BottomMenu's items into it.
     * `'off'`: bars stay horizontal, and the system's own vertical bar is turned off for the whole
     * app, so there is no strip. That needs an app whose native code was rebuilt with this version;
     * otherwise the strip stays, and the Container keeps it free.
     */
    sideBar?: 'auto' | 'off'
    /**
     * How far the system's text size may enlarge the labels of the bars, whose heights are fixed:
     * the Header's title and subtitle, TabWidget's tab titles, BottomMenu's item titles and a
     * CommonItem's `trailingText`. Defaults to `1.3`. Works as React Native's
     * `maxFontSizeMultiplier`: 1 or more is the limit, `0` removes it. A `maxFontSizeMultiplier` in
     * the label props of a Header's `title` or `subTitle`, or of a CommonItem's `trailingText`,
     * wins for that label; TabWidget's tab titles and BottomMenu's item titles take only the
     * setting. In the side bar of a Container the limit is never above 2, because a larger title
     * would run into the next item.
     */
    barMaxFontSizeMultiplier?: number
  }
  images: Record<string, ImageSourcePropType>
  icons: Record<string, ImageSourcePropType>
  fontSizes: Record<string, number>
  /**
   * Maps a font role (`light`, `regular`, `medium`, `semiBold`, `bold`, `extraBold`, `display`) to
   * the font to use for it, for example `{bold: 'Inter-Bold'}`. Applies wherever the kit sets one
   * of its own fonts; a font given through `style` is used as it is. Per key, rott.config wins over
   * RottProvider `config`.
   */
  fontFamilies: Record<string, string>
  /** @deprecated Has no effect and will be removed in a future release. */
  fontWeights: Record<string, string | number>
  goBack: () => void
}
