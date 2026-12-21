import React from 'react'

import {Platform} from 'react-native'

import {act, fireEvent, render, screen} from '../../../__tests__/utils/testUtils'
import {DateInput} from '../components'

import {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker'

/**
 * Whatever the field reports lies between `minimumDate` and `maximumDate`, on both platforms and
 * in every mode, also when a limit has a time of day. The iOS picker below is a plain view the
 * tests turn; the Android dialog is a spy the tests answer.
 */
jest.mock('@react-native-community/datetimepicker', () => {
  const {View} = jest.requireActual('react-native')
  const ReactActual = jest.requireActual('react')
  const actual = jest.requireActual('@react-native-community/datetimepicker')

  return {
    __esModule: true,
    ...actual,
    default: (props: Record<string, unknown>) => ReactActual.createElement(View, props),
  }
})

// Today at 15:00 and at 09:00: limits with a time of day, as an app sets "not before now".
const MIN = new Date(2026, 11, 17, 15, 0)
const MAX = new Date(2026, 11, 17, 9, 0)

const openField = () => fireEvent.press(screen.getByTestId('date-input-value-container'))

/** Turns the iOS wheel to a moment and confirms it. */
const confirmOnIos = (chosen: Date) => {
  fireEvent(screen.getByTestId('date-input-test-id'), 'change', {type: 'set'}, chosen)
  fireEvent.press(screen.getByTestId('date-input-confirm-button'))
}

const reported = (onDateChange: jest.Mock): Date =>
  onDateChange.mock.calls[onDateChange.mock.calls.length - 1]![0]

describe('DateInput never reports a moment outside its limits (iOS)', () => {
  it('date mode: a day before a minimum with a time of day gives the minimum itself', async () => {
    const onDateChange = jest.fn()
    await render(<DateInput name='d' mode='date' minimumDate={MIN} onDateChange={onDateChange} />)
    openField()
    confirmOnIos(new Date(2026, 11, 16, 12))

    expect(reported(onDateChange).getTime()).toBe(MIN.getTime())
  })

  it('date mode: the day of the minimum gives the minimum, not the midnight before it', async () => {
    const onDateChange = jest.fn()
    await render(<DateInput name='d' mode='date' minimumDate={MIN} onDateChange={onDateChange} />)
    openField()
    confirmOnIos(new Date(2026, 11, 17, 12))

    expect(reported(onDateChange).getTime()).toBe(MIN.getTime())
  })

  it('date mode: a later day still gives midnight of that day', async () => {
    const onDateChange = jest.fn()
    await render(<DateInput name='d' mode='date' minimumDate={MIN} onDateChange={onDateChange} />)
    openField()
    confirmOnIos(new Date(2026, 11, 18, 12))

    expect(reported(onDateChange)).toEqual(new Date(2026, 11, 18))
  })

  it('date mode: a day after a maximum with a time of day gives midnight of its day', async () => {
    const onDateChange = jest.fn()
    await render(<DateInput name='d' mode='date' maximumDate={MAX} onDateChange={onDateChange} />)
    openField()
    confirmOnIos(new Date(2026, 11, 18, 12))

    expect(reported(onDateChange)).toEqual(new Date(2026, 11, 17))
    expect(reported(onDateChange).getTime()).toBeLessThanOrEqual(MAX.getTime())
  })

  it('date mode: a value set before the minimum is reported as the minimum on mount', async () => {
    const onDateChange = jest.fn()
    await render(
      <DateInput
        name='d'
        mode='date'
        value='2026-12-17'
        minimumDate={MIN}
        onDateChange={onDateChange}
      />
    )

    expect(reported(onDateChange).getTime()).toBe(MIN.getTime())
  })

  it('modal-date: a listed day before the minimum gives the minimum', async () => {
    const onDateChange = jest.fn()
    await render(
      <DateInput
        name='d'
        mode='modal-date'
        minimumDate={MIN}
        data={[{label: 'Yesterday', value: new Date(2026, 11, 16)}]}
        onDateChange={onDateChange}
      />
    )
    openField()
    fireEvent.press(screen.getAllByTestId('date-input-modal-picker-item-test-id')[0]!)

    expect(reported(onDateChange).getTime()).toBe(MIN.getTime())
  })

  it.each(['time', 'datetime'] as const)(
    '%s mode: holds both limits to the minute',
    async (mode) => {
      const min = new Date(2026, 11, 17, 8, 15)
      const max = new Date(2026, 11, 17, 18, 45)
      const onDateChange = jest.fn()
      await render(
        <DateInput
          name='d'
          mode={mode}
          minimumDate={min}
          maximumDate={max}
          onDateChange={onDateChange}
        />
      )

      openField()
      confirmOnIos(new Date(2026, 11, 17, 8, 0))
      expect(reported(onDateChange).getTime()).toBe(min.getTime())

      openField()
      confirmOnIos(new Date(2026, 11, 17, 19, 0))
      expect(reported(onDateChange).getTime()).toBe(max.getTime())

      openField()
      confirmOnIos(new Date(2026, 11, 17, 12, 30))
      expect(reported(onDateChange)).toEqual(new Date(2026, 11, 17, 12, 30))
    }
  )
})

describe('DateInput never reports a moment outside its limits (Android)', () => {
  const originalOS = Platform.OS
  let open: jest.SpyInstance

  beforeEach(() => {
    Platform.OS = 'android'
    open = jest.spyOn(DateTimePickerAndroid, 'open').mockImplementation(() => {})
    jest.spyOn(DateTimePickerAndroid, 'dismiss').mockResolvedValue(true)
  })

  afterEach(() => {
    Platform.OS = originalOS
    jest.restoreAllMocks()
  })

  const answer = (date: Date) =>
    act(() => {
      const dialog = open.mock.calls[open.mock.calls.length - 1]![0]
      const event = {type: 'set', nativeEvent: {timestamp: date.getTime(), utcOffset: 0}}
      dialog.onChange?.(event as DateTimePickerEvent, date)
    })

  it('date mode: the day of a minimum with a time of day gives the minimum', async () => {
    const onDateChange = jest.fn()
    await render(<DateInput name='d' mode='date' minimumDate={MIN} onDateChange={onDateChange} />)
    openField()
    await answer(new Date(2026, 11, 17, 12))

    expect(reported(onDateChange).getTime()).toBe(MIN.getTime())
  })

  it('date mode: a day before the minimum gives the minimum', async () => {
    const onDateChange = jest.fn()
    await render(<DateInput name='d' mode='date' minimumDate={MIN} onDateChange={onDateChange} />)
    openField()
    await answer(new Date(2026, 11, 16, 12))

    expect(reported(onDateChange).getTime()).toBe(MIN.getTime())
  })

  it('datetime: a time before the minimum on its day gives the minimum', async () => {
    const onDateChange = jest.fn()
    await render(
      <DateInput name='d' mode='datetime' minimumDate={MIN} onDateChange={onDateChange} />
    )
    openField()
    await answer(new Date(2026, 11, 17, 12))
    await answer(new Date(2026, 11, 17, 14, 30))

    expect(reported(onDateChange).getTime()).toBe(MIN.getTime())
  })
})
