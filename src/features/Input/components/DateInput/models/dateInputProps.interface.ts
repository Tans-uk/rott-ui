import {IconProps} from '../../../../Icon'
import type {BaseInputProps} from '../../../models'
import type {DataModel} from './dataModel.interface'

import type {AndroidNativeProps, DatePickerOptions} from '@react-native-community/datetimepicker'

/**
 * Options of Android's system dialog that DateInput passes on.
 *
 * The picker's own types list `firstDayOfWeek` for Android only from 8.1.0 and the Material 3
 * options from 8.3.0, so they are written out here: an app on any 8.x gets the same types. An
 * older picker ignores what it does not know.
 */
export type DateInputAndroidDialogProps = Pick<
  AndroidNativeProps,
  'is24Hour' | 'minuteInterval' | 'positiveButton' | 'negativeButton' | 'neutralButton' | 'onError'
> & {
  /** The first day of the week in the calendar (0 is Sunday). Picker 8.1.0 or later. */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** `'material'` opens the Material 3 dialog. Picker 8.3.0 or later. */
  design?: 'default' | 'material'
  /** (Material 3 only) The title of the dialog. */
  title?: string
  /** (Material 3 only) Whether the dialog opens with the calendar or clock, or with the keyboard. */
  initialInputMode?: 'default' | 'keyboard'
  /** (Material 3 only) Shows the date dialog full screen. */
  fullscreen?: boolean
}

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
