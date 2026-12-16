import type {BaseInputProps} from './baseInputProps.interface'
import type {InputKeyboardType} from './inputKeyboardType.type'

export interface DefaultInputProps extends BaseInputProps {
  type?: 'default'
  keyboard?: InputKeyboardType
  /**
   * With `multiline`, the minimum number of visible rows. Wins over `numberOfLines`. The field
   * grows past it as the text grows, up to `maxHeight`. Defaults to one row.
   */
  rows?: number
}
