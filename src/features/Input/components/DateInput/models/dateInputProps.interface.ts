import {IconProps} from '../../../../Icon'
import type {BaseInputProps} from '../../../models'
import type {DataModel} from './dataModel.interface'

import type {AndroidNativeProps, DatePickerOptions} from '@react-native-community/datetimepicker'

/** Options of Android's system dialog that DateInput passes on. */
export type DateInputAndroidDialogProps = Pick<
  AndroidNativeProps,
  | 'is24Hour'
  | 'minuteInterval'
  | 'positiveButton'
  | 'negativeButton'
  | 'neutralButton'
  | 'firstDayOfWeek'
  | 'design'
  | 'title'
  | 'initialInputMode'
  | 'fullscreen'
  | 'onError'
>

export interface DateInputProps
  extends
    BaseInputProps,
    Omit<DatePickerOptions, 'value' | 'onChange'>,
    DateInputAndroidDialogProps {
  type?: 'date'
  onDateChange?: (date: Date) => void
  mode?: 'date' | 'time' | 'datetime' | 'modal-date' | 'modal-time' | 'modal-datetime'
  data?: DataModel[]
  viewType?: 'input' | 'button'
  allowClear?: boolean
  /**
   * The day the picker opens at while the field is empty. It fills nothing until the person
   * confirms; a `value` wins over it, and a day outside `minimumDate`/`maximumDate` becomes the
   * nearest allowed one. Without it an empty field opens at now.
   */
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
