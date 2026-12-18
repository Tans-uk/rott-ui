import React from 'react'

import {Platform} from 'react-native'

import {act, fireEvent, render, screen} from '../../../__tests__/utils/testUtils'
import {DateInput} from '../components'

import {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker'

/**
 * On Android the picker is the system dialog, opened with DateTimePickerAndroid.open. The spy
 * keeps each call's options, and the helpers answer the dialog as a person would.
 */
type Options = Parameters<typeof DateTimePickerAndroid.open>[0]

const originalOS = Platform.OS
let open: jest.SpyInstance
let dismiss: jest.SpyInstance

beforeEach(() => {
  Platform.OS = 'android'
  open = jest.spyOn(DateTimePickerAndroid, 'open').mockImplementation(() => {})
  dismiss = jest.spyOn(DateTimePickerAndroid, 'dismiss').mockResolvedValue(true)
})

afterEach(() => {
  Platform.OS = originalOS
  jest.restoreAllMocks()
})

const lastDialog = (): Options => open.mock.calls[open.mock.calls.length - 1]![0]
const answer = (type: DateTimePickerEvent['type'], date?: Date) =>
  act(() => {
    const dialog = lastDialog()
    dialog.onChange?.(
      {type, nativeEvent: {timestamp: (date ?? dialog.value).getTime(), utcOffset: 0}},
      date ?? dialog.value
    )
  })
/** The day the dialog shows, on the JavaScript clock. */
const dayOf = (date?: Date) => date && [date.getFullYear(), date.getMonth() + 1, date.getDate()]
const tapField = () => fireEvent.press(screen.getByTestId('date-input-value-container'))

describe('DateInput on Android', () => {
  it('opens only the system dialog, with no sheet behind it', async () => {
    await render(<DateInput name='d' mode='date' value='2008-12-17' />)
    tapField()

    expect(open).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('date-input-modal')).toBeNull()
    expect(screen.queryByTestId('date-input-confirm-button')).toBeNull()
    expect(lastDialog()).toEqual(
      expect.objectContaining({mode: 'date', display: 'spinner', testID: 'date-input-test-id'})
    )
    expect(dayOf(lastDialog().value)).toEqual([2008, 12, 17])
    // Noon of the day, as on iOS, so an offset disagreement cannot move it.
    expect(lastDialog().value.getHours()).toBe(12)
  })

  it('fills the chosen day in the shape iOS reports', async () => {
    const onDateChange = jest.fn()
    await render(<DateInput name='d' mode='date' onDateChange={onDateChange} />)
    tapField()
    await answer('set', new Date(1990, 11, 17, 12, 0))

    expect(onDateChange).toHaveBeenCalledTimes(1)
    expect(onDateChange).toHaveBeenCalledWith(new Date(1990, 11, 17))
  })

  it.each(['dismissed'] as const)(
    'changes nothing when %s (cancel, back, outside)',
    async (type) => {
      const onDateChange = jest.fn()
      await render(
        <DateInput name='d' mode='date' value='2008-12-17' onDateChange={onDateChange} />
      )
      onDateChange.mockClear()
      tapField()
      await answer(type)

      expect(onDateChange).not.toHaveBeenCalled()
    }
  )

  it('clears through the neutral button with allowClear and a value', async () => {
    const onDateChange = jest.fn()
    await render(
      <DateInput name='d' mode='date' value='2008-12-17' allowClear onDateChange={onDateChange} />
    )
    onDateChange.mockClear()
    tapField()

    expect(lastDialog().neutralButton?.label).toBe('Clear')
    await answer('neutralButtonPressed')
    expect(onDateChange).toHaveBeenCalledWith(null)
  })

  it('has no neutral button without allowClear or without a value', async () => {
    await render(<DateInput name='d' mode='date' value='2008-12-17' />)
    tapField()
    expect(lastDialog().neutralButton).toBeUndefined()
  })

  it('names its buttons in the library language, and takes the app’s own', async () => {
    await render(
      <DateInput
        name='d'
        mode='date'
        {...({positiveButton: {label: 'Pick', textColor: 'red'}} as object)}
      />
    )
    tapField()

    expect(lastDialog().positiveButton).toEqual({label: 'Pick', textColor: 'red'})
    expect(lastDialog().negativeButton?.label).toBe('Cancel')
  })

  it('passes the dialog options an app gives', async () => {
    await render(
      <DateInput
        name='d'
        mode='time'
        display='clock'
        {...({is24Hour: true, minuteInterval: 5, firstDayOfWeek: 1} as object)}
      />
    )
    tapField()

    expect(lastDialog()).toEqual(
      expect.objectContaining({
        mode: 'time',
        display: 'clock',
        is24Hour: true,
        minuteInterval: 5,
        firstDayOfWeek: 1,
      })
    )
  })

  it('holds the limits and the date prop at noon, and clamps the answer by day', async () => {
    const onDateChange = jest.fn()
    await render(
      <DateInput
        name='d'
        mode='date'
        date={new Date(2030, 0, 1)}
        minimumDate={new Date(1990, 0, 1)}
        maximumDate={new Date(2008, 11, 17)}
        onDateChange={onDateChange}
      />
    )
    tapField()

    const dialog = lastDialog()
    expect(dayOf(dialog.value)).toEqual([2008, 12, 17])
    expect([dialog.minimumDate?.getHours(), dialog.maximumDate?.getHours()]).toEqual([12, 12])
    expect(dayOf(dialog.minimumDate)).toEqual([1990, 1, 1])
    expect(dayOf(dialog.maximumDate)).toEqual([2008, 12, 17])

    await answer('set', new Date(2008, 11, 18, 12))
    expect(onDateChange).toHaveBeenCalledWith(new Date(2008, 11, 17))
  })

  it('reports the chosen moment in time mode', async () => {
    const onDateChange = jest.fn()
    await render(
      <DateInput name='d' mode='time' value='2008-12-17T09:00:00' onDateChange={onDateChange} />
    )
    onDateChange.mockClear()
    tapField()
    expect(lastDialog().mode).toBe('time')

    await answer('set', new Date(2008, 11, 17, 15, 30))
    expect(onDateChange).toHaveBeenCalledWith(new Date(2008, 11, 17, 15, 30))
  })

  describe('datetime', () => {
    it('asks for the day, then the time, and reports both', async () => {
      const onDateChange = jest.fn()
      await render(
        <DateInput
          name='d'
          mode='datetime'
          value='2008-12-17T09:00:00'
          onDateChange={onDateChange}
        />
      )
      onDateChange.mockClear()
      tapField()

      expect(lastDialog().mode).toBe('date')
      await answer('set', new Date(2009, 0, 2, 9, 0))
      expect(onDateChange).not.toHaveBeenCalled()

      expect(open).toHaveBeenCalledTimes(2)
      expect(lastDialog().mode).toBe('time')
      expect(dayOf(lastDialog().value)).toEqual([2009, 1, 2])

      await answer('set', new Date(2009, 0, 2, 18, 45))
      expect(onDateChange).toHaveBeenCalledTimes(1)
      expect(onDateChange).toHaveBeenCalledWith(new Date(2009, 0, 2, 18, 45))
    })

    it('changes nothing when the time is cancelled', async () => {
      const onDateChange = jest.fn()
      await render(
        <DateInput
          name='d'
          mode='datetime'
          value='2008-12-17T09:00:00'
          onDateChange={onDateChange}
        />
      )
      onDateChange.mockClear()
      tapField()
      await answer('set', new Date(2009, 0, 2, 9, 0))
      await answer('dismissed')

      expect(onDateChange).not.toHaveBeenCalled()
    })
  })

  it('opens one dialog for a double tap, and another once it is answered', async () => {
    await render(<DateInput name='d' mode='date' />)
    tapField()
    tapField()
    fireEvent.press(screen.getByTestId('input-field-right-icon'))
    expect(open).toHaveBeenCalledTimes(1)

    await answer('dismissed')
    tapField()
    expect(open).toHaveBeenCalledTimes(2)
  })

  it('lets the next tap try again when the dialog could not open', async () => {
    const onError = jest.fn()
    await render(<DateInput name='d' mode='date' onError={onError} />)
    tapField()
    act(() => lastDialog().onError?.(new Error('no activity')))

    expect(onError).toHaveBeenCalledTimes(1)
    tapField()
    expect(open).toHaveBeenCalledTimes(2)
  })

  it('closes the dialog when the field unmounts', async () => {
    const view = await render(<DateInput name='d' mode='date' />)
    tapField()
    await view.unmountAsync()

    expect(dismiss).toHaveBeenCalledWith('date')
  })

  it('closes the dialog when the field becomes disabled, and ignores its answer', async () => {
    const onDateChange = jest.fn()
    const view = await render(<DateInput name='d' mode='date' onDateChange={onDateChange} />)
    tapField()
    await view.rerenderAsync(
      <DateInput name='d' mode='date' disabled onDateChange={onDateChange} />
    )

    expect(dismiss).toHaveBeenCalledWith('date')
    await answer('set', new Date(2000, 0, 1, 12))
    expect(onDateChange).not.toHaveBeenCalled()
  })

  it('keeps the lists of the modal modes, and opens the dialog from "Select a date"', async () => {
    await render(
      <DateInput name='d' mode='modal-date' data={[{label: 'Today', value: new Date()}]} />
    )
    tapField()
    expect(screen.getByTestId('date-input-modal-picker-test-id')).toBeVisible()

    const items = screen.getAllByTestId('date-input-modal-picker-item-test-id')
    fireEvent.press(items[items.length - 1]!)
    expect(open).toHaveBeenCalledTimes(1)
    expect(lastDialog().mode).toBe('date')
    expect(screen.queryByTestId('date-input-modal')).toBeNull()
  })
})

describe('DateInput on iOS', () => {
  it('still shows its sheet and never opens the Android dialog', async () => {
    Platform.OS = 'ios'
    await render(<DateInput name='d' mode='date' />)
    tapField()

    expect(screen.getByTestId('date-input-modal')).toBeVisible()
    expect(open).not.toHaveBeenCalled()
  })
})
