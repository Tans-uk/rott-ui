import React from 'react'

import {fireEvent, render, screen} from '../../../__tests__/utils/testUtils'
import {DateInput} from '../components'

/**
 * The native picker and JavaScript can disagree about a moment's local time: a JavaScript engine
 * may apply today's offset to an old date while the platform applies the historical one. The
 * picker below is a plain view; the helpers play a native picker whose clock is `skew` off.
 */
jest.mock('@react-native-community/datetimepicker', () => {
  const {View} = jest.requireActual('react-native')
  const ReactActual = jest.requireActual('react')

  return {
    __esModule: true,
    default: (props: Record<string, unknown>) => ReactActual.createElement(View, props),
  }
})

const HOUR = 60 * 60 * 1000
type Day = [number, number, number]

const key = ([y, m, d]: Day) => y * 10000 + m * 100 + d
const nextDay = ([y, m, d]: Day, by: number): Day => {
  const date = new Date(y, m - 1, d + by)

  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
}

const nativePicker = (skew: number) => {
  const props = () => screen.getByTestId('date-input-test-id').props
  const time = (date?: Date) => date?.getTime()
  /** The day the native side sees a moment on. */
  const dayOf = (date: Date): Day => {
    const native = new Date(date.getTime() + skew)

    return [native.getFullYear(), native.getMonth() + 1, native.getDate()]
  }
  const clamp = (ms: number) => {
    const {minimumDate, maximumDate} = props()
    if (minimumDate && ms < time(minimumDate)!) return time(minimumDate)!
    if (maximumDate && ms > time(maximumDate)!) return time(maximumDate)!

    return ms
  }

  return {
    /** The day the wheel shows: the value, held inside the range as a native picker does. */
    shownDay: () => dayOf(new Date(clamp(props().value.getTime()))),
    /** Whether the wheel lets a person stop on this day. */
    allows: (day: Day) => {
      const {minimumDate, maximumDate} = props()

      return (
        (!minimumDate || key(day) >= key(dayOf(minimumDate))) &&
        (!maximumDate || key(day) <= key(dayOf(maximumDate)))
      )
    },
    /** Turns the wheel to a day: the native side keeps its own time of day. */
    choose: ([y, m, d]: Day) => {
      const wall = new Date(props().value.getTime() + skew)
      const chosen = new Date(y, m - 1, d, wall.getHours(), wall.getMinutes(), wall.getSeconds())
      const date = new Date(clamp(chosen.getTime() - skew))
      fireEvent(screen.getByTestId('date-input-test-id'), 'change', {type: 'set'}, date)
    },
  }
}

const openField = () => fireEvent.press(screen.getByTestId('date-input-value-container'))
const confirm = () => fireEvent.press(screen.getByTestId('date-input-confirm-button'))
const iso = ([y, m, d]: Day) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
const midnight = ([y, m, d]: Day) => new Date(y, m - 1, d)

const DAYS: Day[] = [
  [1990, 12, 17],
  [2008, 12, 17],
  [1990, 7, 17],
  [2008, 7, 17],
  [2008, 2, 29],
  [2024, 2, 29],
]
const SKEWS = [-HOUR, -2 * HOUR, HOUR, 2 * HOUR]
const CASES = DAYS.flatMap((day) => SKEWS.map((skew) => [iso(day), skew / HOUR, day, skew]))

describe('DateInput in date mode keeps a calendar day when the picker reads time differently', () => {
  afterEach(() => jest.useRealTimers())

  it.each(CASES)(
    'a value of %s, native clock %ih: opens on it and confirms it',
    async (_name, _h, day, skew) => {
      const onDateChange = jest.fn()
      await render(
        <DateInput name='d' mode='date' value={iso(day as Day)} onDateChange={onDateChange} />
      )
      const picker = nativePicker(skew as number)
      openField()

      expect(picker.shownDay()).toEqual(day)
      confirm()
      // The shape onDateChange always had: midnight of the day, on the JavaScript clock.
      expect(onDateChange).toHaveBeenLastCalledWith(midnight(day as Day))
    }
  )

  it.each(CASES)(
    'a maximum of %s, native clock %ih: allows that day and no later one',
    async (_name, _h, day, skew) => {
      const onDateChange = jest.fn()
      await render(
        <DateInput
          name='d'
          mode='date'
          maximumDate={midnight(day as Day)}
          onDateChange={onDateChange}
        />
      )
      const picker = nativePicker(skew as number)
      openField()

      expect(picker.shownDay()).toEqual(day)
      expect(picker.allows(day as Day)).toBe(true)
      expect(picker.allows(nextDay(day as Day, 1))).toBe(false)
      confirm()
      expect(onDateChange).toHaveBeenLastCalledWith(midnight(day as Day))
    }
  )

  it.each(CASES)(
    'a minimum of %s, native clock %ih: allows that day and no earlier one',
    async (_name, _h, day, skew) => {
      await render(
        <DateInput
          name='d'
          mode='date'
          date={midnight(nextDay(day as Day, -10))}
          minimumDate={midnight(day as Day)}
        />
      )
      const picker = nativePicker(skew as number)
      openField()

      expect(picker.shownDay()).toEqual(day)
      expect(picker.allows(day as Day)).toBe(true)
      expect(picker.allows(nextDay(day as Day, -1))).toBe(false)
    }
  )

  it.each(CASES)(
    'a value of %s, native clock %ih: turning only the year keeps the day',
    async (_name, _h, day, skew) => {
      const onDateChange = jest.fn()
      await render(
        <DateInput name='d' mode='date' value={iso(day as Day)} onDateChange={onDateChange} />
      )
      const picker = nativePicker(skew as number)
      openField()

      const [y, m, d] = day as Day
      // A leap day moves four years, so it still exists.
      const target: Day = [m === 2 && d === 29 ? y + 4 : y + 1, m, d]
      picker.choose(target)
      confirm()
      expect(onDateChange).toHaveBeenLastCalledWith(midnight(target))
    }
  )

  it.each(SKEWS.map((skew) => [skew / HOUR, skew]))(
    'today as the maximum still allows today in the morning (native clock %ih)',
    async (_h, skew) => {
      jest.useFakeTimers({now: new Date(2026, 11, 17, 9)})
      const onDateChange = jest.fn()
      await render(
        <DateInput name='d' mode='date' maximumDate={new Date()} onDateChange={onDateChange} />
      )
      const picker = nativePicker(skew)
      openField()

      expect(picker.shownDay()).toEqual([2026, 12, 17])
      expect(picker.allows([2026, 12, 17])).toBe(true)
      expect(picker.allows([2026, 12, 18])).toBe(false)
      confirm()
      expect(onDateChange).toHaveBeenLastCalledWith(new Date(2026, 11, 17))
    }
  )

  it('turning the wheel past the maximum still gives the maximum day', async () => {
    const onDateChange = jest.fn()
    await render(
      <DateInput
        name='d'
        mode='date'
        maximumDate={new Date(2008, 11, 17)}
        onDateChange={onDateChange}
      />
    )
    const picker = nativePicker(-HOUR)
    openField()

    picker.choose([2008, 12, 18])
    confirm()
    expect(onDateChange).toHaveBeenLastCalledWith(new Date(2008, 11, 17))
  })
})

describe('DateInput in datetime and time mode passes moments through unchanged', () => {
  it.each(['datetime', 'time'] as const)('%s', async (mode) => {
    const min = new Date(2008, 11, 1, 8, 15)
    const max = new Date(2008, 11, 31, 18, 45)
    await render(
      <DateInput
        name='d'
        mode={mode}
        value='2008-12-17T15:30:00'
        minimumDate={min}
        maximumDate={max}
      />
    )
    openField()
    const props = screen.getByTestId('date-input-test-id').props

    expect(props.value.getTime()).toBe(new Date('2008-12-17T15:30:00').getTime())
    expect(props.minimumDate.getTime()).toBe(min.getTime())
    expect(props.maximumDate.getTime()).toBe(max.getTime())
  })
})
