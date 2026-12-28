import React, {Suspense, use, useState} from 'react'

import {AccessibilityInfo, Text} from 'react-native'

import {act, fireEvent, fireEventAsync, render, screen} from '../../../__tests__/utils/testUtils'
import {RottProvider} from '../../../providers'
import {Input, PhoneInput} from '../components'
import type {PhoneInputProps} from '../models'
import {pickPhoneNumber} from '../utils/pickPhoneNumber'

jest.mock('../utils/pickPhoneNumber', () => ({pickPhoneNumber: jest.fn()}))

const pick = jest.mocked(pickPhoneNumber)
const announce = jest.mocked(AccessibilityInfo.announceForAccessibilityWithOptions)

const NOT_TURKISH = 'This number is not a 10-digit Turkish number.'
const UNAVAILABLE = 'Contacts could not be opened. Type the number instead.'
const FOREIGN = '+49 151 12345678'
const SHOWN = '0(532) 123 45 67'
const BUTTON = 'input-field-right-icon'

type FieldProps = Partial<PhoneInputProps>

const InInput = (props: FieldProps) => (
  <Input type='phone' name='phone' accessibilityLabel='Field' testID='phone' {...props} />
)
const Alone = (props: FieldProps) => (
  <PhoneInput name='phone' accessibilityLabel='Field' testID='phone' {...props} />
)
const BOTH = [
  ['Input', InInput],
  ['PhoneInput alone', Alone],
] as const

const field = (id = 'phone') => screen.getByTestId(id)
/** The texts of the rows under the field `name`. */
const rows = (name = 'phone') =>
  screen.queryAllByTestId(`${name}-error-label-test-id`).map((row) => row.props.children)
const change = (text: string, id?: string) => fireEventAsync.changeText(field(id), text)
const press = (index = 0) => fireEventAsync.press(screen.getAllByTestId(BUTTON)[index]!)

/** A picker that stays open until the test answers for it. */
const openPicker = () => {
  let settle = {give: (_number: string | null) => {}, fail: () => {}}
  pick.mockImplementationOnce(
    () =>
      new Promise((resolve, reject) => {
        settle = {give: resolve, fail: () => reject(new Error('no app'))}
      })
  )

  return {
    give: (number: string | null) => act(async () => settle.give(number)),
    fail: () => act(async () => settle.fail()),
  }
}

let logged: jest.SpyInstance[]

beforeEach(() => {
  pick.mockReset()
  announce.mockClear()
  logged = (['error', 'warn'] as const).map((level) =>
    jest.spyOn(console, level).mockImplementation(() => {})
  )
})

afterEach(() => logged.forEach((spy) => spy.mockRestore()))

/** What was logged. */
const output = () => logged.flatMap((spy) => spy.mock.calls.map(([text]) => `${text}`))

describe.each(BOTH)('the message of the phone field: %s', (_name, Field) => {
  it.each([FOREIGN, '112', '', '---'])(
    'a picked %j shows the message and changes nothing',
    async (number) => {
      const onChangeText = jest.fn()
      await render(<Field defaultValue='05321234567' onChangeText={onChangeText} />)
      pick.mockResolvedValue(number)

      await press()

      expect(rows()).toEqual([NOT_TURKISH])
      expect(field()).toHaveProp('value', SHOWN)
      expect(onChangeText).not.toHaveBeenCalled()
    }
  )

  it('a picker that cannot open shows its message', async () => {
    const onChangeText = jest.fn()
    await render(<Field defaultValue='05321234567' onChangeText={onChangeText} />)
    pick.mockRejectedValue(new Error('no app'))

    await press()

    expect(rows()).toEqual([UNAVAILABLE])
    expect(field()).toHaveProp('value', SHOWN)
    expect(onChangeText).not.toHaveBeenCalled()
  })

  it('a pasted foreign number shows the message and changes nothing', async () => {
    const onChangeText = jest.fn()
    await render(<Field onChangeText={onChangeText} />)

    await change(FOREIGN)

    expect(rows()).toEqual([NOT_TURKISH])
    expect(field()).toHaveProp('value', '')
    expect(onChangeText).not.toHaveBeenCalled()
  })

  it('the message follows a language change', async () => {
    const inLanguage = (name: string) => (
      <RottProvider config={{options: {language: {name}}}}>
        <Field />
      </RottProvider>
    )
    const {rerenderAsync} = await render(inLanguage('en-US'))
    await change(FOREIGN)
    expect(rows()).toEqual([NOT_TURKISH])

    await rerenderAsync(inLanguage('tr-TR'))
    expect(rows()).toEqual(['Bu numara 10 haneli bir Türkiye numarası değil.'])

    pick.mockRejectedValue(new Error('no app'))
    await press()
    expect(rows()).toEqual(['Rehber açılamadı. Numarayı elle yazın.'])
    expect(announce).toHaveBeenLastCalledWith('Rehber açılamadı. Numarayı elle yazın.', {
      queue: true,
    })
  })
})

describe('a pasted foreign number', () => {
  it.each([
    ['into an empty field', '', FOREIGN],
    ['over the number', '05321234567', FOREIGN],
    ['over the number, with 00', '05321234567', '0049 151 12345678'],
    ['over a number with the same end', '05321234567', '+49 151 123 45 67'],
    ['into the middle', '05321234567', `0(532) ${FOREIGN}123 45 67`],
  ])('changes nothing %s, with value and without', async (_where, number, text) => {
    for (const props of [{value: number}, {defaultValue: number}]) {
      const onChangeText = jest.fn()
      await render(<InInput {...props} onChangeText={onChangeText} />)

      await change(text)

      expect(rows()).toEqual([NOT_TURKISH])
      expect(field()).toHaveProp('value', number && SHOWN)
      expect(onChangeText).not.toHaveBeenCalled()
      await screen.unmountAsync()
    }
  })

  it('is no reason to refuse a Turkish one, or a 0 typed in front', async () => {
    const onChangeText = jest.fn()
    await render(<InInput onChangeText={onChangeText} />)

    await change('+90 532 123 45 67')
    await change('00(532) 123 45 67')

    expect(rows()).toEqual([])
    expect(onChangeText.mock.calls).toEqual([['05321234567'], ['05321234567']])
  })
})

describe('the contacts button', () => {
  it('shows nothing after a cancelled pick', async () => {
    const onChangeText = jest.fn()
    await render(<InInput defaultValue='05321234567' onChangeText={onChangeText} />)
    pick.mockResolvedValue(null)

    await press()

    expect(rows()).toEqual([])
    expect(field()).toHaveProp('value', SHOWN)
    expect(onChangeText).not.toHaveBeenCalled()
    expect(announce).not.toHaveBeenCalled()
  })

  it('reports one number when it is pressed again while the picker is open', async () => {
    const onChangeText = jest.fn()
    await render(<InInput onChangeText={onChangeText} />)
    const picker = openPicker()

    await press()
    pick.mockResolvedValueOnce(null)
    await press()
    await picker.give('0532 123 45 67')

    expect(pick).toHaveBeenCalledTimes(2)
    expect(rows()).toEqual([])
    expect(field()).toHaveProp('value', SHOWN)
    expect(onChangeText.mock.calls).toEqual([['05321234567']])
  })

  it('of a disabled field is disabled and opens nothing', async () => {
    pick.mockResolvedValue('0532 123 45 67')
    const {rerenderAsync} = await render(<InInput disabled />)

    expect(screen.getByTestId(BUTTON)).toBeDisabled()
    expect(screen.getByTestId(BUTTON).props.accessibilityState).toMatchObject({disabled: true})
    await press()
    expect(pick).not.toHaveBeenCalled()

    await rerenderAsync(<InInput disabled={false} />)
    expect(screen.getByTestId(BUTTON)).toBeEnabled()
    await press()
    expect(field()).toHaveProp('value', SHOWN)
  })

  it('is disabled when its icon is', async () => {
    await render(<InInput rightIcon={{name: 'phone-book' as never, disabled: true}} />)

    expect(screen.getByTestId(BUTTON)).toBeDisabled()
    await press()
    expect(pick).not.toHaveBeenCalled()
  })
})

describe('the message goes', () => {
  it.each([
    ['a digit is typed', () => change('0(532) 123 45 6')],
    ['the button is pressed again', () => press()],
    ['a Turkish number is pasted', () => change('0532 123 45 67')],
  ])('when %s', async (_when, action) => {
    await render(<InInput defaultValue='05321234567' />)
    await change(FOREIGN)
    expect(rows()).toEqual([NOT_TURKISH])
    openPicker()

    await action()

    expect(rows()).toEqual([])
  })

  it('when an edit is taken, also if the parent keeps its value', async () => {
    await render(<InInput value='05321234567' />)
    await change(FOREIGN)
    expect(rows()).toEqual([NOT_TURKISH])

    await change('0(532) 123 45 6')

    expect(field()).toHaveProp('value', SHOWN)
    expect(rows()).toEqual([])
  })

  it('when the parent changes value, and not when it renders the same one', async () => {
    const {rerenderAsync} = await render(<InInput value='0532' />)
    await change(`0(532${FOREIGN}`)
    expect(rows()).toEqual([NOT_TURKISH])

    await rerenderAsync(<InInput value='0532' label='Phone' />)
    expect(rows()).toEqual([NOT_TURKISH])

    await rerenderAsync(<InInput value='0533' label='Phone' />)
    expect(rows()).toEqual([])
  })

  it('when the field becomes another type, for good', async () => {
    const ofType = (type: 'phone' | 'default') => (
      <Input type={type} name='phone' accessibilityLabel='Field' testID='phone' />
    )
    const {rerenderAsync} = await render(ofType('phone'))
    await change(FOREIGN)
    expect(rows()).toEqual([NOT_TURKISH])

    await rerenderAsync(ofType('default'))
    expect(rows()).toEqual([])
    await rerenderAsync(ofType('phone'))
    expect(rows()).toEqual([])
  })
})

describe("the message and the app's own error", () => {
  it('are never there together, and the error is back afterwards', async () => {
    const SEPARATOR = 'input-separator-test-id'
    const required = {errorMessage: 'Phone is required', touched: true, onBlur: () => {}}
    const {rerenderAsync} = await render(<InInput {...required} />)
    expect(rows()).toEqual(['Phone is required'])

    pick.mockResolvedValueOnce(FOREIGN)
    await press()
    expect(rows()).toEqual([NOT_TURKISH])
    expect(screen.queryByTestId(SEPARATOR)).toBeNull()

    pick.mockResolvedValueOnce(null)
    await press()
    expect(rows()).toEqual(['Phone is required'])

    // Without an error of the app the separator has the message's place.
    await rerenderAsync(<InInput />)
    expect(screen.queryByTestId(SEPARATOR)).not.toBeNull()
    await change(FOREIGN)
    expect(rows()).toEqual([NOT_TURKISH])
    expect(screen.queryByTestId(SEPARATOR)).toBeNull()
  })
})

describe('the announcement', () => {
  it('comes once per refusal, queued', async () => {
    const {rerenderAsync} = await render(<InInput />)

    await change(FOREIGN)
    await rerenderAsync(<InInput label='Phone' />)
    expect(announce.mock.calls).toEqual([[NOT_TURKISH, {queue: true}]])

    await change(FOREIGN)
    expect(announce).toHaveBeenCalledTimes(2)

    pick.mockRejectedValueOnce(new Error('no app'))
    await press()
    expect(announce).toHaveBeenCalledTimes(3)
    expect(announce).toHaveBeenLastCalledWith(UNAVAILABLE, {queue: true})
  })
})

describe('while the picker is open', () => {
  it('two fields: the number and the message stay in the field that asked', async () => {
    const first = jest.fn()
    const second = jest.fn()
    await render(
      <>
        <InInput name='first' testID='first' onChangeText={first} />
        <InInput name='second' testID='second' onChangeText={second} />
      </>
    )

    pick.mockResolvedValueOnce('0532 123 45 67')
    await press(1)
    expect(first).not.toHaveBeenCalled()
    expect(second.mock.calls).toEqual([['05321234567']])
    expect(field('first')).toHaveProp('value', '')
    expect(field('second')).toHaveProp('value', SHOWN)

    pick.mockResolvedValueOnce(FOREIGN)
    await press(0)
    expect(rows('first')).toEqual([NOT_TURKISH])
    expect(rows('second')).toEqual([])

    await change(FOREIGN, 'second')
    await change('0', 'first')
    expect(rows('first')).toEqual([])
    expect(rows('second')).toEqual([NOT_TURKISH])
  })

  it.each([
    ['a number is picked', (picker: ReturnType<typeof openPicker>) => picker.give('05321234567')],
    ['a foreign one is picked', (picker: ReturnType<typeof openPicker>) => picker.give(FOREIGN)],
    ['it fails', (picker: ReturnType<typeof openPicker>) => picker.fail()],
  ])('the screen is closed: nothing happens when %s', async (_what, answer) => {
    const onChangeText = jest.fn()
    await render(<InInput onChangeText={onChangeText} />)
    const picker = openPicker()
    await press()

    await screen.unmountAsync()
    logged.forEach((spy) => spy.mockClear())
    await answer(picker)

    expect(onChangeText).not.toHaveBeenCalled()
    expect(announce).not.toHaveBeenCalled()
    expect(output()).toEqual([])
  })

  it('the app renders again: the number goes to the new onChangeText', async () => {
    const old = jest.fn()
    const current = jest.fn()
    const {rerenderAsync} = await render(<InInput value='' onChangeText={old} />)
    const picker = openPicker()
    await press()

    await rerenderAsync(<InInput value='0212' onChangeText={current} />)
    await picker.give('0532 123 45 67')

    expect(old).not.toHaveBeenCalled()
    expect(current.mock.calls).toEqual([['05321234567']])
  })

  it('the app lets go of value: the field keeps the picked number itself', async () => {
    const {rerenderAsync} = await render(<InInput value='0212' />)
    const picker = openPicker()
    await press()

    await rerenderAsync(<InInput />)
    await picker.give('0532 123 45 67')

    expect(field()).toHaveProp('value', SHOWN)
  })
})

describe('a sibling that suspends while the picker is open', () => {
  /** The field in a boundary that another component can hide for a while. */
  const setup = async (onChangeText: jest.Mock) => {
    let hide = () => {}
    let show = () => {}
    const loaded = new Promise<void>((resolve) => {
      show = resolve
    })
    const Sibling = () => {
      const [isLoading, setLoading] = useState(false)
      hide = () => setLoading(true)
      if (isLoading) use(loaded)

      return null
    }
    await render(
      <Suspense fallback={<Text>Loading</Text>}>
        <InInput onChangeText={onChangeText} />
        <Sibling />
      </Suspense>
    )

    return {hide: () => act(async () => hide()), show: () => act(async () => show())}
  }

  it('does not lose the number', async () => {
    const onChangeText = jest.fn()
    const sibling = await setup(onChangeText)
    const picker = openPicker()
    await press()

    await sibling.hide()
    expect(screen.queryByText('Loading')).not.toBeNull()
    await picker.give('0532 123 45 67')
    await sibling.show()

    expect(onChangeText.mock.calls).toEqual([['05321234567']])
    expect(field()).toHaveProp('value', SHOWN)
  })

  it('does not lose the message', async () => {
    const sibling = await setup(jest.fn())
    const picker = openPicker()
    await press()

    await sibling.hide()
    await picker.give(FOREIGN)
    await sibling.show()
    expect(rows()).toEqual([NOT_TURKISH])

    // Also one that was there before.
    await change('0532')
    await change(FOREIGN)
    expect(rows()).toEqual([NOT_TURKISH])
  })
})

describe('an onChangeText that throws after a pick', () => {
  it('is an error of the app, not a picker that could not open', async () => {
    jest.useFakeTimers()
    try {
      const Screen = () => {
        const [value, setValue] = useState('')

        return (
          <InInput
            value={value}
            onChangeText={(text) => {
              setValue(text)
              throw new Error('from the app')
            }}
          />
        )
      }
      await render(<Screen />)
      pick.mockResolvedValue('0532 123 45 67')

      // An unhandled rejection would fail the run: the error leaves the promise with a timer.
      await act(async () => fireEvent.press(screen.getByTestId(BUTTON)))

      expect(field()).toHaveProp('value', SHOWN)
      expect(rows()).toEqual([])
      expect(announce).not.toHaveBeenCalled()
      expect(() => jest.runOnlyPendingTimers()).toThrow('from the app')
    } finally {
      jest.useRealTimers()
    }
  })
})
