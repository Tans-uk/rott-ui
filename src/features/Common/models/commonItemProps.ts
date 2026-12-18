import {type ReactNode} from 'react'

import {type CommonUiProps, type Variant} from '../../../models'
import {type BadgeProps} from '../../Badge'
import {type IconKeys, type IconProps} from '../../Icon'
import {type LabelProps} from '../../Label'

export interface CommonItemProps extends CommonUiProps {
  testID?: string
  index?: number
  width?: number
  height?: number
  backgroundColor?: Variant

  leftIcon?: IconKeys | IconProps | ReactNode
  rightIcon?: IconKeys | IconProps | ReactNode

  /** One badge or a list of badges. */
  badge?: BadgeProps | BadgeProps[]
  /** Where the badges go: below the text or on the right. Defaults to `below`. */
  badgePosition?: 'below' | 'right'
  /** Text on the right, before the right icon. */
  trailingText?: string | LabelProps
  /** Shows a chevron in the right slot unless `rightIcon` is set. Defaults to `false`. */
  showChevron?: boolean

  title: string | (LabelProps & {skeleton?: boolean}) | ReactNode
  subTitle?: string | (LabelProps & {skeleton?: boolean}) | ReactNode
  description?: string | LabelProps | ReactNode

  showSelected?: boolean
  selectedPosition?: string | 'left' | 'right'
  selectionDisabled?: boolean
  selectedIconType?: 'check' | 'radio'
  selected?: boolean
  /** @deprecated Has no effect and will be removed in a future release. */
  favorite?: boolean
  /** Called with `value` when the row is pressed. What it returns is ignored. */
  onPress?: (value?: any) => unknown
  value?: any
}
