// React Imports
import React, {useEffect, useRef, type FC} from 'react'

import {Platform, StyleSheet} from 'react-native'

import {useRottContext} from '../../../../../hooks'
import {isDuo} from '../../../../../layout/screenStore'
import {formatMessage} from '../../../../../libs'
import {ModalIdEnum, type Size} from '../../../../../models'
import {themeConfig} from '../../../../../providers'
import {display} from '../../../../../utils'
import {startOfDay} from '../../../../../utils/startOfDay'
import {Button} from '../../../../Button'
import {Item} from '../../../../Item'
import {Label} from '../../../../Label'
import {List} from '../../../../List'
import {Modal, useModal} from '../../../../Modal'
import type {InternalModalProps} from '../../../../Modal/models/internalModalProps'
import {Pressable} from '../../../../Pressable'
import {Separator} from '../../../../Separator'
import {DateInputStyles, InputStyles} from '../../../styles'
import {formatByDateMode, InputStyleNormalizer} from '../../../utils'
import {InputField} from '../../InputField'
import type {DataModel, DateInputAndroidDialogProps, DateInputProps} from '../models'

import DatePicker, {
  DateTimePickerAndroid,
  type AndroidNativeProps,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker'

/** A date-only value ("2026-01-10") is a calendar date in the device's time zone, not UTC. */
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

const toPickerDate = (dateValue?: string | null): Date => {
  const dateOnly = dateValue ? DATE_ONLY.exec(dateValue) : null

  if (dateOnly) return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))

  return dateValue ? new Date(dateValue) : new Date()
}

/**
 * The looks each Android dialog accepts. The package throws for `clock` on a date dialog and for
 * `calendar` on a time dialog, so a `display` that does not fit falls back to the default there.
 */
const ANDROID_DISPLAYS = {
  date: ['spinner', 'default', 'calendar'],
  time: ['spinner', 'default', 'clock'],
} as const

/** The Android dialog that is open: its mode and the design it opened with. */
type AndroidDialogToken = {mode: 'date' | 'time'; design?: DateInputAndroidDialogProps['design']}

/**
 * Noon of a moment's day. In date mode every date the native picker gets sits at noon: the
 * JavaScript engine and the platform can disagree about the offset of a past date by an hour or
 * two (one may use today's offset where the other uses the historical one), and at midnight that
 * moves the day the wheel shows. At noon it cannot.
 */
const noonOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)

/**
 *
 * DateInput is used a little differently from the other inputs.
 * Its structure means the changed value cannot be read through the "onChangeText"
 * event the other inputs use, so formik's "setFieldValue" is required instead.
 *
 * ### **Example**:
 *   <Input
      label='Date Deneme'
      name='order-date'
      onDateChange={(date) => setFieldValue('orderDate', date)}
      type='date'
      mode='modal-date'
      value={orderDate}
      data={[
        {
          label: 'Bugün',
          value: new Date(),
        },
        {
          label: 'Yarın',
          value: add(new Date(), {days: 1}),
        },
      ]}
    />
 *
 * @property {(date: Date) => void)} onDateChange: receives the selected date.
 * @property {'date' | 'time' | 'datetime'} mode: picker mode. Defaults to datetime.
 * @property {boolean} dontAllowClearing: prevents the date input's value from being cleared.
 * Writing it bare, as `dontAllowClearing`, is already treated as true — do not write
 * `={true}` unless you also pass `={false}` somewhere.
 */
export const DateInput: FC<DateInputProps> = ({
  placeholder: placeholderProp,
  onDateChange,
  mode = 'date',
  allowClear = false,
  minimumDate,
  maximumDate,
  value,
  testID,
  theme,
  data,
  disabled,
  size,
  viewType = 'input',
  leftIcon,
  rightIcon,
  modalId,
  date,
  name: _name,
  errorMessage: _errorMessage,
  border: _border,
  touched: _touched,
  renderSeparator: _renderSeparator,
  ...props
}) => {
  const {language} = useRottContext()
  // Read on every render, so the default follows a language change.
  const placeholder = placeholderProp ?? formatMessage('INPUT.DATE.PLACEHOLDER')
  const selectedItem = useRef<DataModel>(undefined)
  // Date the native picker shows; one per instance, so two inputs never share it.
  const pickerDate = useRef<Date>(toPickerDate(value))

  const nativePickerId = modalId ?? ModalIdEnum.NativeDatePicker
  const listPickerId = modalId ?? ModalIdEnum.DatePickerModal

  const isDateMode = !mode.includes('time')
  // In date mode a date is a calendar day: what the picker gets sits at noon (see noonOf), and
  // what it hands back is read as its day, which noon keeps even an hour or two off.
  const forPicker = <T extends Date | undefined>(date: T): T =>
    (date && isDateMode ? noonOf(date) : date) as T
  const compared = (date: Date) => (isDateMode ? startOfDay(date).getTime() : date.getTime())

  const handleConfirmPress = (date?: Date | DataModel) => {
    let validDate: Date

    const isDataModel = date && 'label' in date
    const selectedDate = isDataModel ? date.value : date
    const chosen = selectedDate ?? pickerDate.current

    if (minimumDate && compared(chosen) < compared(minimumDate)) validDate = minimumDate
    else if (maximumDate && compared(chosen) > compared(maximumDate)) validDate = maximumDate
    else validDate = chosen

    // Date mode reports midnight of the day, on the JavaScript clock, as it always has; on the day
    // of a minimum that has a time of day, midnight is earlier than allowed, so the minimum itself.
    validDate = isDateMode ? startOfDay(validDate) : validDate
    if (minimumDate && validDate.getTime() < minimumDate.getTime()) {
      validDate = new Date(minimumDate.getTime())
    }

    onDateChange?.(validDate)
    selectedItem.current = isDataModel ? {...date, value: validDate} : {label: '', value: validDate}
    Modal.hideModal(nativePickerId)
  }

  // What the latest render knows. An Android dialog answers after renders that may have changed
  // the limits, the handler or the dialog's options; `datetime` even opens its time dialog from
  // that answer.
  const newest = {
    handleConfirmPress,
    onDateChange,
    minimumDate,
    maximumDate,
    forPicker,
    props,
    allowClear,
    value,
    testID,
  }
  const latest = useRef(newest)
  latest.current = newest

  const handleClearPress = () => {
    Modal.hideModal()
    pickerDate.current = new Date()
    onDateChange?.(null as any)
  }

  // Android: the picker is the system dialog. The one that is open, so a second tap opens no
  // other and an unmount or `disabled` can close it; null while none is open. Each dialog gets its
  // own object, its token: an answer counts only while its token is the open one, so a late answer
  // of a closed dialog cannot free or fill one opened after it in the same mode.
  const androidDialog = useRef<AndroidDialogToken | null>(null)
  const mounted = useRef(true)
  const disabledNow = useRef(disabled)
  disabledNow.current = disabled

  const closeAndroidDialog = () => {
    const dialog = androidDialog.current
    if (!dialog) return
    androidDialog.current = null
    // A Material dialog is closed through its own module, so the design it opened with goes along.
    const dismiss = DateTimePickerAndroid.dismiss as (...args: unknown[]) => Promise<boolean>
    const closing = dialog.design ? dismiss(dialog.mode, dialog.design) : dismiss(dialog.mode)
    // It fails when the app has no activity; then there is no dialog left to close either.
    Promise.resolve(closing).catch(() => {})
  }

  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
      closeAndroidDialog()
    }
  }, [])

  useEffect(() => {
    if (disabled) closeAndroidDialog()
  }, [disabled])

  const isSameDay = (date1: Date, date2: Date) =>
    date1?.getDate() === date2?.getDate() &&
    date1?.getMonth() === date2?.getMonth() &&
    date1?.getFullYear() === date2?.getFullYear()

  const isSelected = (item: DataModel) => {
    if (!item.value || !value) return
    const valueAsDate = toPickerDate(value)

    if (!selectedItem.current) return isSameDay(item.value, valueAsDate)

    return isSameDay(item.value, valueAsDate) && selectedItem.current.label === item.label
  }

  const modalHeightCalculator = (dataCount?: number) => {
    if (dataCount === 0 || !dataCount) return 30

    // One percent of the reference device's height; the modal height is a percentage of it.
    const onePercent = display.setHeight(1)
    const headerHeightInPercentage = 102 / onePercent
    const dataHeight = (dataCount + 2) * 52 // +1 for the default date picker item
    const calculatedModalHeightPercentage = dataHeight / onePercent + headerHeightInPercentage

    return calculatedModalHeightPercentage >= 100 ? 100 : calculatedModalHeightPercentage
  }
  const {showModal, hideModal} = useModal()

  // The day an empty field opens at: the `date` prop, moved into the allowed range, else now.
  const openingDate = () => {
    if (!date) return new Date()
    if (minimumDate && date.getTime() < minimumDate.getTime()) return minimumDate
    if (maximumDate && date.getTime() > maximumDate.getTime()) return maximumDate

    return date
  }

  /**
   * Android opens its own system dialog, so no sheet is drawn around it: the dialog's OK fills the
   * field, its cancel, the back button and a touch outside change nothing, and its neutral button
   * clears with `allowClear`. Android has no date-and-time dialog, so `datetime` asks for the day,
   * then for the time.
   */
  const showAndroidDialog = () => {
    if (androidDialog.current) return
    const pickerMode = mode.replace('modal-', '') as 'date' | 'time' | 'datetime'

    // The app's onError, else the console: a dialog that cannot open is never silent.
    const report = (error: Error) => {
      const {onError} = latest.current.props as AndroidNativeProps
      if (onError) onError(error)
      else console.error(error)
    }

    // Every option comes from the newest render when its dialog opens, so the time dialog of
    // `datetime` follows props that changed while the date dialog was open.
    const openAndroidDialog = (
      token: AndroidDialogToken,
      dialogValue: Date,
      onSet: (date: Date) => void
    ) => {
      const now = latest.current
      const {
        display: dialogDisplay,
        is24Hour,
        minuteInterval,
        timeZoneName,
        timeZoneOffsetInMinutes,
        positiveButton,
        negativeButton,
        neutralButton,
        positiveButtonLabel,
        negativeButtonLabel,
        neutralButtonLabel,
        firstDayOfWeek,
        initialInputMode,
        title,
        fullscreen,
      } = now.props as AndroidNativeProps & {timeZoneOffsetInMinutes?: number}
      const display =
        dialogDisplay && (ANDROID_DISPLAYS[token.mode] as readonly string[]).includes(dialogDisplay)
          ? dialogDisplay
          : 'spinner'

      DateTimePickerAndroid.open({
        is24Hour,
        minuteInterval,
        timeZoneName,
        // Read by the dialog, though its types do not list it.
        ...({timeZoneOffsetInMinutes} as object),
        firstDayOfWeek,
        // A dialog that could not open lets the next tap try again.
        onError: (error: Error) => {
          if (androidDialog.current !== token) return
          androidDialog.current = null
          report(error)
        },
        initialInputMode,
        title,
        fullscreen,
        design: token.design,
        testID: now.testID ?? 'date-input-test-id',
        mode: token.mode,
        display,
        value: dialogValue,
        minimumDate: now.forPicker(now.minimumDate),
        maximumDate: now.forPicker(now.maximumDate),
        positiveButton: {
          label: positiveButtonLabel ?? formatMessage('COMMON.OK'),
          ...positiveButton,
        },
        negativeButton: {
          label: negativeButtonLabel ?? formatMessage('COMMON.CANCEL'),
          ...negativeButton,
        },
        neutralButton:
          now.allowClear && now.value
            ? {label: neutralButtonLabel ?? formatMessage('COMMON.CLEAR'), ...neutralButton}
            : undefined,
        onChange: (event: DateTimePickerEvent, chosen?: Date) => {
          // A dialog closed by an unmount or by `disabled` has already been let go, and one opened
          // after it has a token of its own.
          if (androidDialog.current !== token) return
          androidDialog.current = null
          if (!mounted.current || disabledNow.current) return

          if (event.type === 'set' && chosen) onSet(chosen)
          else if (event.type === 'neutralButtonPressed') {
            pickerDate.current = new Date()
            latest.current.onDateChange?.(null as any)
          }
        },
      })
    }

    const open = (dialogMode: 'date' | 'time', dialogValue: Date, onSet: (date: Date) => void) => {
      const {design} = latest.current.props as DateInputAndroidDialogProps
      const token: AndroidDialogToken = {mode: dialogMode, design}
      androidDialog.current = token
      try {
        openAndroidDialog(token, dialogValue, onSet)
      } catch (error) {
        // The package validates before it opens anything. Whatever it throws, the field stays
        // usable, and the developer still sees the error.
        if (androidDialog.current === token) androidDialog.current = null
        report(error as Error)
      }
    }

    const start = value ? toPickerDate(value) : openingDate()
    pickerDate.current = start

    if (pickerMode === 'datetime') {
      open('date', start, (day) =>
        open('time', day, (moment) => latest.current.handleConfirmPress(moment))
      )
    } else open(pickerMode, forPicker(start), (chosen) => latest.current.handleConfirmPress(chosen))
  }

  // Built when it opens, from the current value (else the opening day), so confirming without
  // scrolling commits the date the picker shows.
  const showNativeDatePicker = () => {
    if (Platform.OS === 'android') return showAndroidDialog()

    pickerDate.current = value ? toPickerDate(value) : openingDate()
    const modal: InternalModalProps = {
      id: nativePickerId,
      testID: 'date-input-modal',
      visible: true,
      height: modalHeightCalculator(),
      heightFromContent: true,
      onClose: () => hideModal(nativePickerId),
      disableOutsideClick: false,
      backgroundColor: themeConfig.colors.white,
      header: (
        <Item
          justifyContentCenter
          backgroundColor={themeConfig.colors['grey-900']}
          height={50}
          style={DateInputStyles().dateInputHeaderStyle}>
          <Pressable
            testID='date-input-confirm-button'
            onPress={() => handleConfirmPress()}
            text={formatMessage('COMMON.OK')}
            textVariant='white'
            textSize='xl'
            textWeight={700}
            style={DateInputStyles().confirmButtonStyle}
          />

          {allowClear && value && (
            <Pressable
              testID='date-input-clear-button'
              onPress={handleClearPress}
              text={formatMessage('COMMON.CLEAR')}
              textVariant='white'
              textSize='xl'
              textWeight={700}
              style={DateInputStyles().cancelButtonStyle}
            />
          )}
        </Item>
      ),
      children: (
        <Item size='full' alignItemsCenter justifyContentCenter backgroundColor='white'>
          <DatePicker
            testID={testID ?? 'date-input-test-id'}
            mode={mode?.replace('modal-', '') as any}
            value={forPicker(pickerDate.current)}
            minimumDate={forPicker(minimumDate)}
            maximumDate={forPicker(maximumDate)}
            locale={language.name}
            themeVariant='light'
            {...props}
            display='spinner'
            onChange={(_event, date) => {
              if (date) pickerDate.current = date
            }}
          />
        </Item>
      ),
    }
    showModal(modal)
  }

  const showModalDatePicker = () => {
    const modal: InternalModalProps = {
      id: listPickerId,
      testID: 'date-input-modal-picker-test-id',
      visible: true,
      height: modalHeightCalculator(data?.length),
      heightFromContent: true,
      slideToClose: true,
      closeButton: false,
      onClose: () => hideModal(listPickerId),
      headerBackgroundColor: 'grey-900',
      panResponderBackgroundColor: 'grey-900',
      backgroundColor: themeConfig.colors['grey-900'],
      header: {
        height: 40,
        leftIcon: {
          testID: 'cancel-button-test-id',
          name: 'chevron-left',
          accessibilityLabel: formatMessage('COMMON.BACK'),
          mode: 'stroke',
          width: 24,
          height: 24,
          strokeWidth: 2,
          backgroundColor: themeConfig.colors['grey-800'],
          borderColor: themeConfig.colors.primary,
          borderRadius: 24,
          alignItemsCenter: true,
          onPress: () => hideModal(listPickerId),
        },
        title: formatMessage('COMMON.TRANSACTION.DATE'),
      },
      children: (
        <Item paddingTop={16} flex={1} backgroundColor={themeConfig.colors['grey-900']}>
          <Separator
            width='full'
            height={1}
            backgroundColor={themeConfig.colors['neutral-grey-alpha-200']}
          />
          <List
            // On a Duo the sheet can be lower than its list, which then takes the room there is.
            {...(isDuo() ? {flex: 1} : undefined)}
            height={display.setHeight(modalHeightCalculator(data?.length))}
            data={
              data
                ? [
                    ...data,
                    {
                      hideRightIcon: true,
                      label: formatMessage('COMMON.SELECT.DATE'),
                      action: () => {
                        hideModal(listPickerId)
                        showNativeDatePicker()
                      },
                    },
                  ]
                : []
            }
            renderItem={({item}) => {
              const selected = isSelected(item)

              return (
                <>
                  <Pressable
                    testID='date-input-modal-picker-item-test-id'
                    onPress={() => {
                      if (item.value) {
                        pickerDate.current = item.value
                        handleConfirmPress(item)
                        Modal.hideModal()
                      } else item.action()
                    }}
                    height={52}
                    justifyContentCenter
                    paddingHorizontal={24}>
                    <Item row size='full' relative alignItemsCenter>
                      <Label variant='white' fontSize='lg' fontFamily='medium'>
                        {item.label}
                      </Label>

                      {!item.hideRightIcon && (
                        <Item
                          width={24}
                          height={24}
                          borderRadius={24}
                          borderWidth={2}
                          borderColor={
                            selected ? themeConfig.colors.primary : themeConfig.colors['grey-200']
                          }
                          justifyContentCenter
                          alignItemsCenter
                          absolute
                          right={0}>
                          {selected && (
                            <Item
                              width={16}
                              height={16}
                              borderRadius={16}
                              backgroundColor={themeConfig.colors.primary}
                              // eslint-disable-next-line react-native/no-inline-styles
                              style={{
                                shadowColor: themeConfig.colors['neutral-blue-soft'],
                                shadowOffset: {
                                  width: 0,
                                  height: 0,
                                },
                                shadowOpacity: 1,
                                shadowRadius: 1,
                                borderWidth: 2,
                                borderColor: themeConfig.colors['neutral-blue-soft'],
                              }}
                            />
                          )}
                        </Item>
                      )}
                    </Item>
                  </Pressable>
                  <Separator
                    width='full'
                    height={1}
                    backgroundColor={themeConfig.colors['neutral-grey-alpha-200']}
                  />
                </>
              )
            }}
          />
        </Item>
      ),
    }
    showModal(modal)
  }

  useEffect(() => {
    pickerDate.current = toPickerDate(value)

    if (value) handleConfirmPress(pickerDate.current)
  }, [])

  const openPicker = () => {
    if (disabled) return

    mode.includes('modal') ? showModalDatePicker() : showNativeDatePicker()
  }

  const calendarIcon = {
    name: 'calendar' as any,
    color: themeConfig.colors['grey-200'],
    mode: 'stroke' as const,
    strokeWidth: 2,
    ...rightIcon,
    // A disabled field opens nothing, so its icon is no button and the library does not name it.
    accessibilityLabel:
      rightIcon?.accessibilityLabel ?? (disabled ? undefined : formatMessage('COMMON.SELECT.DATE')),
    onPress: disabled ? undefined : openPicker,
  }

  const shownText =
    data && value
      ? (data.find((item) => {
          return isSelected(item)
        })?.label ??
        formatByDateMode(mode.replace('modal-', '') as 'date' | 'time' | 'datetime', value))
      : value
        ? formatByDateMode(mode, value)
        : undefined
  // The visible label row is read on its own. This field is a button with a text, so unlike a text
  // input it is not named by the label: it reads its own text (the date or the placeholder), unless
  // the app names it; then the shown date is its value.
  const fieldLabel = props.accessibilityLabel

  return (
    <>
      {viewType === 'input' && (
        <InputField theme={theme} size={size} leftIcon={leftIcon} rightIcon={calendarIcon}>
          <Pressable
            size='full'
            height={InputStyleNormalizer({size}).height}
            testID={testID ?? 'date-input-value-container'}
            justifyContentCenter
            textSize='lg'
            accessibilityRole='button'
            accessibilityLabel={fieldLabel}
            accessibilityValue={fieldLabel && shownText ? {text: shownText} : undefined}
            disabled={disabled}
            text={shownText ?? placeholder}
            textStyle={DateInputStyles().pressableTextStyle}
            style={StyleSheet.flatten([
              InputStyles({
                theme,
                size,
                includeBorderRadius: true,
              }).defaultTextInputStyle,
            ])}
            textVariant={theme === 'dark' ? 'white' : value ? 'grey-900' : 'grey-200'}
            onPress={openPicker}
          />
        </InputField>
      )}

      {viewType === 'button' && (
        <Button
          testID={testID ?? 'date-input-test-id'}
          // `height` is the common string | number prop; a string that is not a size falls back to
          // the button's default height, as it did before the size type was checked.
          size={{height: (props?.height ?? 'md') as Size | number}}
          leftIcon={{
            name: props.icon?.name ?? 'calendar',
            width: 20,
            height: 20,
            strokeWidth: 1.5,
          }}
          onPress={openPicker}>
          {data && value
            ? (data.find((item) => {
                return isSelected(item)
              })?.label ??
              formatByDateMode(mode.replace('modal-', '') as 'date' | 'time' | 'datetime', value))
            : value
              ? formatByDateMode(mode, value)
              : placeholder}
        </Button>
      )}
    </>
  )
}
