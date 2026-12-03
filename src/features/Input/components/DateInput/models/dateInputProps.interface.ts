import {IconProps} from '../../../../Icon'
import type {BaseInputProps} from '../../../models'
import type {DataModel} from './dataModel.interface'

import type {DatePickerOptions} from '@react-native-community/datetimepicker'

export interface DateInputProps
  extends BaseInputProps, Omit<DatePickerOptions, 'value' | 'onChange'> {
  type?: 'date'
  onDateChange?: (date: Date) => void
  mode?: 'date' | 'time' | 'datetime' | 'modal-date' | 'modal-time' | 'modal-datetime'
  data?: DataModel[]
  viewType?: 'input' | 'button'
  allowClear?: boolean
  date?: Date
  icon?: IconProps
  /**
   * Id of the picker modal this input shows and hides. Defaults to the fixed picker ids
   * (`ModalIdEnum.NativeDatePicker`, `ModalIdEnum.DatePickerModal`).
   * Modal nests a modal only under modals with smaller ids, so a picker opened inside a sheet
   * with a higher id is not drawn; pass an id larger than the sheet's.
   */
  modalId?: number
}
