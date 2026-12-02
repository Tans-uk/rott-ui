import type {ToggleRowProps} from '../../Toggle/models'
import type {BaseInputProps} from './baseInputProps.interface'
import type {InputLabelProps} from './inputLabelProps.interface'
import type {InputType} from './inputType.type'

export interface ToggleInputProps extends BaseInputProps {
  type?: 'toggle'
  disabledInput?: boolean
  checked?: boolean
  onToggle: (checked: boolean) => void
  inputLabel?: string | InputLabelProps
  inputType?: Extract<InputType, 'default' | 'amount'>
  topSeparator?: boolean
  middleSeparator?: boolean
  bottomSeparator?: boolean
  /** Shown under the label. */
  description?: ToggleRowProps['description']
  /** `disabled` for the switch, plus a lock icon (and a badge when `lockedLabel` is set). The input still shows. */
  locked?: boolean
  /** Badge text next to the label, shown only when `locked`. */
  lockedLabel?: string
  /** The whole top row toggles. `false`: only the switch does. Defaults to `true`. */
  pressableRow?: boolean
  /** Defaults to the label text, plus `lockedLabel` when locked. Needed when `label` is an element. */
  accessibilityLabel?: string
}
