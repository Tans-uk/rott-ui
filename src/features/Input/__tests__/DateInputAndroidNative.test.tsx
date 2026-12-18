import React from 'react'

import {Platform} from 'react-native'

import {act, fireEvent, render, screen} from '../../../__tests__/utils/testUtils'
import {DateInput} from '../components'

import {DateTimePickerAndroid} from '@react-native-community/datetimepicker'

/**
 * The package's own DateTimePickerAndroid (its Android file, with its validation), with only the
 * native modules below it replaced. Each native open returns a promise the test settles, as the
 * system dialog would.
 */
type NativeResult = {action: string; timestamp?: number; utcOffset?: number}
type NativeCall = {
  options: Record<string, any>
  settle: (result: NativeResult) => void
  fail: (error: Error) => void
}
type NativeCalls = {date: NativeCall[]; time: NativeCall[]}

// jest.mock factories run before this module's constants exist, so they share state through
// globalThis.
const nativeCalls = (): NativeCalls => (globalThis as any).__dateInputNativeCalls

jest.mock('@react-native-community/datetimepicker/src/specs/NativeModuleDatePicker', () =>
  jest.requireActual('../../../__tests__/utils/dateInputNativeMock').nativeModule('date')
)
jest.mock('@react-native-community/datetimepicker/src/specs/NativeModuleTimePicker', () =>
  jest.requireActual('../../../__tests__/utils/dateInputNativeMock').nativeModule('time')
)
// Under the iOS test platform these paths resolve to the iOS files; give them the Android ones.
jest.mock('@react-native-community/datetimepicker/src/picker', () => ({
  __esModule: true,
  default: {
    date: jest.requireActual('@react-native-community/datetimepicker/src/datepicker.android.js')
      .default,
    time: jest.requireActual('@react-native-community/datetimepicker/src/timepicker.android.js')
      .default,
  },
}))
jest.mock('@react-native-community/datetimepicker/src/DateTimePickerAndroid', () =>
  jest.requireActual('@react-native-community/datetimepicker/src/DateTimePickerAndroid.android.js')
)

const originalOS = Platform.OS

beforeEach(() => {
  Platform.OS = 'android'
  ;(globalThis as any).__dateInputNativeCalls = {date: [], time: []}
})

afterEach(() => {
  Platform.OS = originalOS
  jest.restoreAllMocks()
})

/** The display DateInput asked the package for (natively, all but spinner become default). */
const askedDisplay = (call = -1) => {
  const calls = (DateTimePickerAndroid.open as jest.Mock).mock.calls

  return calls.at(call)?.[0].display
}

beforeEach(() => {
  jest.spyOn(DateTimePickerAndroid, 'open')
})

const tapField = () => fireEvent.press(screen.getByTestId('date-input-value-container'))
const last = (kind: 'date' | 'time') => nativeCalls()[kind][nativeCalls()[kind].length - 1]!
/** Answers a native dialog and lets the package's promise chain run. */
const settle = async (call: NativeCall, result: NativeResult) => {
  await act(async () => {
    call.settle(result)
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}
/** Fails a native dialog, as one without an activity does, and lets the package's catch run. */
const fail = async (call: NativeCall, error: Error) => {
  await act(async () => {
    call.fail(error)
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}
const set = (kind: 'date' | 'time', date: Date) =>
  settle(last(kind), {
    action: kind === 'date' ? 'dateSetAction' : 'timeSetAction',
    timestamp: date.getTime(),
    utcOffset: 0,
  })

describe('DateInput on Android, through the package’s own open', () => {
  it('opens the native date dialog and fills the answer', async () => {
    const onDateChange = jest.fn()
    await render(<DateInput name='d' mode='date' onDateChange={onDateChange} />)
    tapField()

    expect(nativeCalls().date).toHaveLength(1)
    expect(last('date').options.display).toBe('spinner')
    await set('date', new Date(1990, 11, 17, 12))
    expect(onDateChange).toHaveBeenCalledWith(new Date(1990, 11, 17))
  })

  describe('a display that does not fit the dialog', () => {
    it.each([
      ['date', 'clock', 'spinner'],
      ['date', 'calendar', 'calendar'],
      ['time', 'calendar', 'spinner'],
      ['time', 'clock', 'clock'],
    ] as const)('%s mode with %s uses %s', async (mode, display, used) => {
      await render(<DateInput name='d' mode={mode} display={display} />)
      tapField()

      expect(nativeCalls()[mode]).toHaveLength(1)
      expect(askedDisplay()).toBe(used)
    })

    it.each(['calendar', 'clock'] as const)(
      'datetime with %s: each dialog takes it only if it fits',
      async (display) => {
        const onDateChange = jest.fn()
        await render(
          <DateInput name='d' mode='datetime' display={display} onDateChange={onDateChange} />
        )
        tapField()
        expect(askedDisplay()).toBe(display === 'calendar' ? 'calendar' : 'spinner')

        await set('date', new Date(2009, 0, 2, 9))
        expect(nativeCalls().time).toHaveLength(1)
        expect(askedDisplay()).toBe(display === 'clock' ? 'clock' : 'spinner')

        await set('time', new Date(2009, 0, 2, 18, 45))
        expect(onDateChange).toHaveBeenCalledWith(new Date(2009, 0, 2, 18, 45))
      }
    )
  })

  describe('an open that throws', () => {
    // The package validates before it opens anything. No prop an app can pass makes that throw
    // any more (DateInput keeps `display` to what fits; `timeZoneName` with
    // `timeZoneOffsetInMinutes` is checked on iOS only), so the throw is forced through the spy.
    const throwOnce = () => {
      const failure = new Error('display: clock and mode: date cannot be used together.')
      ;(DateTimePickerAndroid.open as jest.Mock).mockImplementationOnce(() => {
        throw failure
      })

      return failure
    }

    it('leaves the field working and shows the error to the developer', async () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {})
      await render(<DateInput name='d' mode='date' />)
      const failure = throwOnce()

      tapField()
      expect(error).toHaveBeenCalledWith(failure)
      expect(nativeCalls().date).toHaveLength(0)

      tapField()
      expect(nativeCalls().date).toHaveLength(1)
    })

    it("hands the error to the app's onError instead, when there is one", async () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {})
      const onError = jest.fn()
      await render(<DateInput name='d' mode='date' onError={onError} />)
      const failure = throwOnce()
      tapField()

      expect(onError).toHaveBeenCalledWith(failure)
      expect(error).not.toHaveBeenCalled()
      tapField()
      expect(nativeCalls().date).toHaveLength(1)
    })

    it('in datetime, a time dialog that throws leaves the field working', async () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {})
      const onDateChange = jest.fn()
      await render(<DateInput name='d' mode='datetime' onDateChange={onDateChange} />)
      tapField()
      const failure = throwOnce()
      await set('date', new Date(2009, 0, 2, 9))

      expect(error).toHaveBeenCalledWith(failure)
      expect(nativeCalls().time).toHaveLength(0)
      expect(onDateChange).not.toHaveBeenCalled()
      tapField()
      expect(nativeCalls().date).toHaveLength(2)
    })
  })

  describe('a dialog that fails after it was asked to open', () => {
    it('shows the error to the developer when the app has no onError', async () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {})
      await render(<DateInput name='d' mode='date' />)
      tapField()
      const failure = new Error(
        'Tried to open a DatePicker dialog while not attached to an Activity'
      )

      await fail(last('date'), failure)
      expect(error).toHaveBeenCalledWith(failure)

      tapField()
      expect(nativeCalls().date).toHaveLength(2)
    })

    it("hands it to the app's onError instead, when there is one", async () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {})
      const onError = jest.fn()
      await render(<DateInput name='d' mode='date' onError={onError} />)
      tapField()
      const failure = new Error('no activity')

      await fail(last('date'), failure)
      expect(onError).toHaveBeenCalledWith(failure)
      expect(error).not.toHaveBeenCalled()
    })
  })

  describe('closing a dialog', () => {
    const nativeDismiss = () =>
      jest.requireMock('@react-native-community/datetimepicker/src/specs/NativeModuleDatePicker')
        .default.dismiss as jest.Mock

    it('handles a close that fails, as it does without an activity', async () => {
      const unhandled = jest.fn()
      process.on('unhandledRejection', unhandled)
      try {
        nativeDismiss().mockClear()
        nativeDismiss().mockImplementationOnce(() => Promise.reject(new Error('no activity')))
        const view = await render(<DateInput name='d' mode='date' />)
        tapField()

        await view.unmountAsync()
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 10))
        })
        expect(nativeDismiss()).toHaveBeenCalledTimes(1)
        expect(unhandled).not.toHaveBeenCalled()
      } finally {
        process.off('unhandledRejection', unhandled)
      }
    })

    it('closes it with the design it was opened with', async () => {
      // Only the default design's module is mocked here, so the close itself is not run.
      const dismiss = jest.spyOn(DateTimePickerAndroid, 'dismiss').mockResolvedValue(true)
      const view = await render(<DateInput name='d' mode='date' />)
      tapField()

      await view.rerenderAsync(<DateInput name='d' mode='date' design='material' disabled />)
      expect(dismiss).toHaveBeenCalledTimes(1)
      expect(dismiss.mock.calls[0]).toEqual(['date'])
    })
  })

  describe('answers of dialogs that are gone', () => {
    it('ignores a late answer after the field unmounted', async () => {
      const onDateChange = jest.fn()
      const view = await render(<DateInput name='d' mode='date' onDateChange={onDateChange} />)
      tapField()
      const dialog = last('date')
      await view.unmountAsync()

      await settle(dialog, {action: 'dateSetAction', timestamp: Date.now(), utcOffset: 0})
      expect(onDateChange).not.toHaveBeenCalled()
    })

    it('does not let an old dialog’s late answer free or fill a newly opened one', async () => {
      const onDateChange = jest.fn()
      const view = await render(<DateInput name='d' mode='date' onDateChange={onDateChange} />)
      tapField()
      const old = last('date')

      // Closed by `disabled`, opened again in the same mode.
      await view.rerenderAsync(
        <DateInput name='d' mode='date' disabled onDateChange={onDateChange} />
      )
      await view.rerenderAsync(<DateInput name='d' mode='date' onDateChange={onDateChange} />)
      tapField()
      expect(nativeCalls().date).toHaveLength(2)
      const current = last('date')

      await settle(old, {action: 'dismissedAction'})
      tapField()
      expect(nativeCalls().date).toHaveLength(2)

      expect(onDateChange).not.toHaveBeenCalled()

      await settle(current, {
        action: 'dateSetAction',
        timestamp: new Date(2001, 1, 3, 12).getTime(),
        utcOffset: 0,
      })
      expect(onDateChange).toHaveBeenCalledWith(new Date(2001, 1, 3))
    })
  })

  describe('props that change while a dialog is open', () => {
    it('datetime: the time dialog and the report use the newest limits and handler', async () => {
      const first = jest.fn()
      const newest = jest.fn()
      const view = await render(
        <DateInput
          name='d'
          mode='datetime'
          maximumDate={new Date(2030, 0, 1, 12)}
          onDateChange={first}
        />
      )
      tapField()
      await view.rerenderAsync(
        <DateInput
          name='d'
          mode='datetime'
          minimumDate={new Date(2000, 0, 1, 8)}
          maximumDate={new Date(2009, 0, 2, 17)}
          onDateChange={newest}
        />
      )

      await set('date', new Date(2009, 0, 2, 9))
      const timeDialog = (DateTimePickerAndroid.open as jest.Mock).mock.calls.at(-1)![0]
      expect(timeDialog.mode).toBe('time')
      expect(timeDialog.minimumDate).toEqual(new Date(2000, 0, 1, 8))
      expect(timeDialog.maximumDate).toEqual(new Date(2009, 0, 2, 17))

      await set('time', new Date(2009, 0, 2, 18, 45))
      expect(first).not.toHaveBeenCalled()
      expect(newest).toHaveBeenCalledWith(new Date(2009, 0, 2, 17))
    })

    it('datetime: the time dialog takes every option from the newest render', async () => {
      const firstOnError = jest.fn()
      const newestOnError = jest.fn()
      const view = await render(
        <DateInput
          name='d'
          mode='datetime'
          is24Hour={false}
          minuteInterval={1}
          firstDayOfWeek={0}
          positiveButton={{label: 'Take'}}
          negativeButton={{label: 'Leave'}}
          onError={firstOnError}
        />
      )
      tapField()
      await view.rerenderAsync(
        <DateInput
          name='d'
          mode='datetime'
          value='2009-01-02T09:00:00'
          allowClear
          is24Hour
          display='clock'
          minuteInterval={15}
          firstDayOfWeek={1}
          positiveButton={{label: 'Choose'}}
          negativeButton={{label: 'Back'}}
          neutralButton={{label: 'Empty'}}
          testID='birth'
          onError={newestOnError}
        />
      )

      await set('date', new Date(2009, 0, 2, 9))
      const timeDialog = (DateTimePickerAndroid.open as jest.Mock).mock.calls.at(-1)![0]
      expect(timeDialog).toMatchObject({
        mode: 'time',
        is24Hour: true,
        display: 'clock',
        minuteInterval: 15,
        firstDayOfWeek: 1,
        testID: 'birth',
        positiveButton: {label: 'Choose'},
        negativeButton: {label: 'Back'},
        neutralButton: {label: 'Empty'},
      })

      const failure = new Error('no activity')
      await fail(last('time'), failure)
      expect(newestOnError).toHaveBeenCalledWith(failure)
      expect(firstOnError).not.toHaveBeenCalled()
    })

    it('date: the answer goes to the newest handler, clamped by the newest limits', async () => {
      const first = jest.fn()
      const newest = jest.fn()
      const view = await render(<DateInput name='d' mode='date' onDateChange={first} />)
      tapField()
      await view.rerenderAsync(
        <DateInput
          name='d'
          mode='date'
          maximumDate={new Date(2008, 11, 17)}
          onDateChange={newest}
        />
      )

      await set('date', new Date(2010, 5, 5, 12))
      expect(first).not.toHaveBeenCalled()
      expect(newest).toHaveBeenCalledWith(new Date(2008, 11, 17))
    })
  })
})
