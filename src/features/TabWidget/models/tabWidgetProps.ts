import type {JSX} from 'react'

import {type CommonUiProps} from '../../../models'
import type {ChipAppearance} from '../../Chip/models'

export type TabWidgetVariant = 'underline' | 'segmented'
export type TabWidgetFit = 'equal' | 'content'
export type TabWidgetAppearance = ChipAppearance

export interface TabWidgetProps extends CommonUiProps {
  testID?: string
  titles: string[]
  tabs?: JSX.Element[]
  defaultIndex?: number
  onTabChange?: (index: number) => void
  swipeEnabled?: boolean
  backgroundColor?: string
  disabled?: boolean
}
