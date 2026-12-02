import type {ReactNode} from 'react'

import type {CommonUiProps, Size} from '../../../models'
import type {InputIconProps} from '../../Input/models/inputIconProps.interface'
import type {LabelProps} from '../../Label/models'
import type {ToggleSize} from '../components/Toggle'

export interface ToggleRowProps extends CommonUiProps {
  /** The row's name. A string, `LabelProps`, or an element (then set `accessibilityLabel`). */
  title: string | LabelProps | ReactNode
  /** Shown under the title. */
  description?: string | LabelProps | ReactNode
  /** Controlled value. Defaults to `false`. */
  checked?: boolean
  /** Called with the new value. */
  onToggle?: (checked: boolean) => void
  /** Dims the switch; presses do nothing. */
  disabled?: boolean
  /** `disabled` plus a lock icon (and a badge when `lockedLabel` is set). */
  locked?: boolean
  /** Badge text next to the title, shown only when `locked`. */
  lockedLabel?: string
  /** The whole row toggles. `false`: only the switch does. Defaults to `true`. */
  pressableRow?: boolean
  /** Passed to `Toggle`. Defaults to `'sm'`. */
  toggleSize?: ToggleSize
  /** A hairline under the row. Defaults to `false`. */
  bottomSeparator?: boolean
  leftIcon?: InputIconProps
  rightIcon?: InputIconProps
  /** Sizes the icon slots. */
  size?: Size
  /** Defaults to the title text, plus `lockedLabel` when locked. Needed when `title` is an element. */
  accessibilityLabel?: string
  /** Root testID, also the prefix of the inner ones. Defaults to `toggle-row`. */
  testID?: string
  /** @internal Space before the trailing cluster (icon, lock, switch). Defaults to 12. Used by `ToggleInput`. */
  trailingGap?: number
  /** @internal Overrides the switch testID (`${testID}-toggle`). Used by `ToggleInput`. */
  toggleTestID?: string
}
