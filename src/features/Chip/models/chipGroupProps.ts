import type {ReactNode} from 'react'

import type {CommonUiProps} from '../../../models'
import type {TThemeTone} from '../../../theme/theme'
import type {IconKeys} from '../../Icon/models'
import type {ChipAppearance, ChipSize, ChipValue} from './chipProps'

export interface ChipGroupItem<T extends ChipValue> {
  value: T
  label: string
  icon?: IconKeys
  leading?: ReactNode
  count?: number
  disabled?: boolean
  /** Only matters when the group has `onRemove`. Defaults to `true`. */
  removable?: boolean
  testID?: string
}

export interface ChipGroupCommonProps<T extends ChipValue> extends CommonUiProps {
  items: ChipGroupItem<T>[]
  /** Called with the item's value when its remove button is pressed. */
  onRemove?: (value: T) => void
  /** Lays the chips out in one horizontally scrolling row. Defaults to `true`. */
  scrollable?: boolean
  /** Space between chips. Defaults to `8`. */
  gap?: number
  /** Horizontal padding of the scrolling content. Defaults to `0`. */
  contentPaddingHorizontal?: number
  /** Passed to every chip. Defaults to `outline`. */
  appearance?: ChipAppearance
  /** Passed to every chip. Defaults to `primary`. */
  tone?: TThemeTone
  /** Passed to every chip. Defaults to `md`. */
  size?: ChipSize
  /** Passed to every chip. Defaults to `false`. */
  showCheckmark?: boolean
  /** Passed to every chip. Defaults to `99`. */
  maxCount?: number
  /** Accessible name of the group. */
  accessibilityLabel?: string
  testID?: string
}

export type ChipGroupProps<T extends ChipValue> = ChipGroupCommonProps<T> &
  (
    | {multiple?: false; value: T; onChange: (value: T) => void}
    | {multiple: true; value: T[]; onChange: (value: T[]) => void}
  )
