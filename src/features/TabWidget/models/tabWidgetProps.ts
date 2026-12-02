import type {JSX} from 'react'

import {type CommonUiProps} from '../../../models'
import type {TThemeTone} from '../../../theme/theme'
import type {ChipAppearance} from '../../Chip/models'

export type TabWidgetVariant = 'underline' | 'segmented'
export type TabWidgetFit = 'equal' | 'content'
export type TabWidgetAppearance = ChipAppearance

// CommonUiProps' colour `variant` is replaced by the tab bar variant.
export interface TabWidgetProps extends Omit<CommonUiProps, 'variant'> {
  testID?: string
  titles: string[]
  tabs?: JSX.Element[]
  defaultIndex?: number
  onTabChange?: (index: number) => void
  swipeEnabled?: boolean
  backgroundColor?: string
  disabled?: boolean
  /** Visual style of the tab bar. @default 'underline' */
  variant?: TabWidgetVariant
  /** Use the swipeable pager when `react-native-tab-view` is installed. @default true */
  pager?: boolean
  /** Controlled selected index. When set, the parent owns the selection. */
  index?: number
  /** Segmented variant fill style. @default 'outline' */
  appearance?: TabWidgetAppearance
  /** Segmented variant colour tone. @default 'neutral' */
  tone?: TThemeTone
  /** Segmented variant sizing: equal split or content width. @default 'equal' */
  fit?: TabWidgetFit
  /** Indicator animation duration in ms. @default 200 */
  animationDuration?: number
}
