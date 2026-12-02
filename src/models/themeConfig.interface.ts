import {ImageSourcePropType} from 'react-native'

import {Language} from './language.interface'
import type {ToneSlots} from './tone.type'

/** Look of the Modal sheet's drag handle. */
export type ModalHandleVariant = 'strip' | 'pill'

export interface ThemeConfig {
  referenceDevice: {
    width: number
    height: number
  }
  options?: {
    hasNotch?: boolean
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
  images: Record<string, ImageSourcePropType>
  icons: Record<string, ImageSourcePropType>
  fontSizes: Record<string, number>
  fontFamilies: Record<string, string>
  fontWeights: Record<string, string | number>
  goBack: () => void
}
