import React, {useState} from 'react'

import {fireEventAsync, render, screen} from '../../../__tests__/utils/testUtils'
import {PhoneInput} from '../components'

/**
 * Whole editing sequences, played the way a phone plays them: before each change the native
 * field holds what the component last rendered, and the change is that text with one edit.
 */
const ID = 'phone-input-test-id'

type Mode = 'controlled' | 'late' | 'uncontrolled'

const setup = async (mode: Mode) => {
  const reported: string[] = []
  let lateValue = ''

  const Controlled = () => {
    const [value, setValue] = useState('')

    return (
      <PhoneInput
        name='phone'
        accessibilityLabel='Field'
        value={value}
        onChangeText={(text) => {
          reported.push(text)
          setValue(text)
        }}
      />
    )
  }
  const late = (value: string) => (
    <PhoneInput
      name='phone'
      accessibilityLabel='Field'
      value={value}
      onChangeText={(text) => reported.push(text)}
    />
  )

  const view = await render(
    mode === 'controlled' ? (
      <Controlled />
    ) : mode === 'late' ? (
      late('')
    ) : (
      <PhoneInput
        name='phone'
        accessibilityLabel='Field'
        onChangeText={(text) => reported.push(text)}
      />
    )
  )

  const shown = (): string => screen.getByTestId(ID).props.value
  const change = async (text: string) => {
    await fireEventAsync.changeText(screen.getByTestId(ID), text)
    // A late parent renders what was reported only after the change has been handled.
    if (mode === 'late' && reported.length > 0) {
      lateValue = reported[reported.length - 1]!
      await view.rerenderAsync(late(lateValue))
    }
  }

  return {
    shown,
    last: () => reported[reported.length - 1],
    count: () => reported.length,
    /** Pastes over the whole field (an empty one, or one whose text is all selected). */
    paste: (text: string) => change(text),
    pasteAt: (index: number, text: string) =>
      change(shown().slice(0, index) + text + shown().slice(index)),
    type: (char: string) => change(shown() + char),
    backspace: () => change(shown().slice(0, -1)),
    deleteAt: (index: number) => change(shown().slice(0, index) + shown().slice(index + 1)),
  }
}

const MODES: Mode[] = ['controlled', 'late', 'uncontrolled']

describe.each(MODES)('PhoneInput sequences (%s)', (mode) => {
  const FULL = '0(532) 123 45 67'
  // What the field shows and reports after each backspace from a full number down to empty.
  const DOWN: [string, string][] = [
    ['0(532) 123 45 6', '0532123456'],
    ['0(532) 123 45', '053212345'],
    ['0(532) 123 4', '05321234'],
    ['0(532) 123', '0532123'],
    ['0(532) 12', '053212'],
    ['0(532) 1', '05321'],
    ['0(532', '0532'],
    ['0(53', '053'],
    ['0(5', '05'],
    ['', ''],
  ]

  it.each([
    '905321234567',
    '+90 532 123 45 67',
    '+905321234567',
    '+90 (532) 123-45-67',
    '0090 532 123 45 67',
    '0090.532.123.45.67',
    '90 532 123 45 67',
    '0 532 123 45 67',
    '0532-123-45-67',
    '05321234567',
    '(532) 123 45 67',
    '5321234567',
    '532.123.45.67',
  ])('pastes %j, then deletes it to empty digit by digit', async (pasted) => {
    const field = await setup(mode)

    await field.paste(pasted)
    expect([field.shown(), field.last()]).toEqual([FULL, '05321234567'])

    for (const [shown, reported] of DOWN) {
      await field.backspace()
      expect([field.shown(), field.last()]).toEqual([shown, reported])
    }
  })

  it('types a number that starts with 90 after the 0 and keeps it whole', async () => {
    const field = await setup(mode)
    const steps: [string, string, string][] = [
      ['9', '0(9', '09'],
      ['0', '0(90', '090'],
      ['5', '0(905', '0905'],
      ['3', '0(905) 3', '09053'],
      ['2', '0(905) 32', '090532'],
      ['1', '0(905) 321', '0905321'],
      ['2', '0(905) 321 2', '09053212'],
      ['3', '0(905) 321 23', '090532123'],
      ['4', '0(905) 321 23 4', '0905321234'],
      ['5', '0(905) 321 23 45', '09053212345'],
    ]

    for (const [char, shown, reported] of steps) {
      await field.type(char)
      expect([field.shown(), field.last()]).toEqual([shown, reported])
    }

    // Deleting keeps the 90 too.
    for (const shown of ['0(905) 321 23 4', '0(905) 321 23', '0(905) 321 2', '0(905) 321']) {
      await field.backspace()
      expect(field.shown()).toBe(shown)
    }
  })

  it('reads a 90 typed by hand as the country code once the number runs past ten digits', async () => {
    const field = await setup(mode)

    for (const char of '9053212345') await field.type(char)
    expect([field.shown(), field.last()]).toEqual(['0(905) 321 23 45', '09053212345'])

    await field.type('6')
    expect([field.shown(), field.last()]).toEqual(['0(532) 123 45 6', '0532123456'])
    await field.type('7')
    expect([field.shown(), field.last()]).toEqual(['0(532) 123 45 67', '05321234567'])

    // Full: a further digit does not fit.
    await field.type('8')
    expect([field.shown(), field.last()]).toEqual(['0(532) 123 45 67', '05321234567'])
  })

  it('keeps a pasted number that starts with 90 after the 0 whole', async () => {
    const field = await setup(mode)

    await field.paste('09053212345')
    expect([field.shown(), field.last()]).toEqual(['0(905) 321 23 45', '09053212345'])

    await field.backspace()
    expect([field.shown(), field.last()]).toEqual(['0(905) 321 23 4', '0905321234'])

    await field.paste('9053212345')
    expect([field.shown(), field.last()]).toEqual(['0(905) 321 23 45', '09053212345'])
  })

  it('takes a 0 typed into an empty field as the fixed 0', async () => {
    const field = await setup(mode)

    await field.type('0')
    expect(field.shown()).toBe('')
    await field.type('5')
    expect([field.shown(), field.last()]).toEqual(['0(5', '05'])
  })

  it('replaces an existing number with one pasted over it', async () => {
    const field = await setup(mode)

    await field.paste('5551234567')
    expect(field.shown()).toBe('0(555) 123 45 67')

    await field.paste('+90 532 123 45 67')
    expect([field.shown(), field.last()]).toEqual([FULL, '05321234567'])

    await field.paste('0090 544 765 43 21')
    expect([field.shown(), field.last()]).toEqual(['0(544) 765 43 21', '05447654321'])

    await field.backspace()
    expect([field.shown(), field.last()]).toEqual(['0(544) 765 43 2', '0544765432'])
  })

  it('takes a whole number pasted into the middle or the end as the new number', async () => {
    const field = await setup(mode)

    await field.type('5')
    await field.type('3')
    expect(field.shown()).toBe('0(53')

    await field.pasteAt(3, '+90 544 765 43 21')
    expect([field.shown(), field.last()]).toEqual(['0(544) 765 43 21', '05447654321'])

    await field.backspace()
    await field.backspace()
    expect(field.shown()).toBe('0(544) 765 43')

    await field.pasteAt(field.shown().length, '905321234567')
    expect([field.shown(), field.last()]).toEqual([FULL, '05321234567'])
  })

  it('inserts a few pasted digits into the middle', async () => {
    const field = await setup(mode)

    await field.paste('5321234567')
    for (let i = 0; i < 5; i++) await field.backspace()
    expect(field.shown()).toBe('0(532) 12')

    // Between the 5 and the 3.
    await field.pasteAt(3, '90')
    expect([field.shown(), field.last()]).toEqual(['0(590) 321 2', '05903212'])
  })

  it('deletes the digit before a bracket or a space that is deleted', async () => {
    const field = await setup(mode)

    await field.paste('5321234567')
    // The space after the bracket.
    await field.deleteAt(6)
    expect([field.shown(), field.last()]).toEqual(['0(531) 234 56 7', '0531234567'])
  })

  it('takes a 0 typed in front of the digits as the fixed 0', async () => {
    const field = await setup(mode)

    await field.type('9')
    await field.type('0')
    expect(field.shown()).toBe('0(90')

    // Before the 9.
    await field.pasteAt(2, '0')
    expect([field.shown(), field.last()]).toEqual(['0(90', '090'])

    await field.type('5')
    expect([field.shown(), field.last()]).toEqual(['0(905', '0905'])
  })

  it('drops a 0 that a deletion brings to the front', async () => {
    const field = await setup(mode)

    await field.paste('5032123456')
    expect(field.shown()).toBe('0(503) 212 34 56')
    // The 5, so the 0 behind it comes to the front.
    await field.deleteAt(2)
    expect([field.shown(), field.last()]).toEqual(['0(321) 234 56', '032123456'])

    await field.paste('5090321234')
    await field.deleteAt(2)
    expect([field.shown(), field.last()]).toEqual(['0(903) 212 34', '090321234'])

    await field.backspace()
    expect([field.shown(), field.last()]).toEqual(['0(903) 212 3', '09032123'])
  })

  it('reports an empty field as empty, not as the fixed 0', async () => {
    const field = await setup(mode)

    await field.type('5')
    await field.backspace()
    expect([field.shown(), field.last()]).toEqual(['', ''])
  })
})

describe('PhoneInput with a parent that has not rendered yet', () => {
  it('shows what the parent renders, never a country code', async () => {
    const onChangeText = jest.fn()
    const view = await render(
      <PhoneInput name='phone' accessibilityLabel='Field' value='' onChangeText={onChangeText} />
    )

    await fireEventAsync.changeText(screen.getByTestId(ID), '+90 555 010 20 30')
    expect(onChangeText).toHaveBeenLastCalledWith('05550102030')
    // Still the parent's value until it renders the new one.
    expect(screen.getByTestId(ID).props.value).toBe('')

    await view.rerenderAsync(
      <PhoneInput
        name='phone'
        accessibilityLabel='Field'
        value='05550102030'
        onChangeText={onChangeText}
      />
    )
    expect(screen.getByTestId(ID).props.value).toBe('0(555) 010 20 30')
  })

  it('formats a value the parent gives with a country code', async () => {
    await render(<PhoneInput name='phone' accessibilityLabel='Field' value='+90 555 010 20 30' />)

    expect(screen.getByTestId(ID).props.value).toBe('0(555) 010 20 30')
  })
})

describe('PhoneInput with a parent that refuses a change', () => {
  it('keeps showing the parent value, and reads each change against it', async () => {
    const onChangeText = jest.fn()
    await render(
      <PhoneInput
        name='phone'
        accessibilityLabel='Field'
        value='0532'
        onChangeText={onChangeText}
      />
    )
    const field = () => screen.getByTestId(ID)
    expect(field().props.value).toBe('0(532')

    // React Native puts the refused text back, so every change starts from what is shown.
    await fireEventAsync.changeText(field(), '0(5321')
    expect(onChangeText).toHaveBeenLastCalledWith('05321')
    expect(field().props.value).toBe('0(532')

    await fireEventAsync.changeText(field(), '0(5329')
    expect(onChangeText).toHaveBeenLastCalledWith('05329')

    await fireEventAsync.changeText(field(), '0(53')
    expect(onChangeText).toHaveBeenLastCalledWith('053')
    expect(field().props.value).toBe('0(532')

    await fireEventAsync.changeText(field(), '+90 544 765 43 21')
    expect(onChangeText).toHaveBeenLastCalledWith('05447654321')
    expect(field().props.value).toBe('0(532')
  })

  it('refusing everything from empty, it reports each change on its own', async () => {
    const onChangeText = jest.fn()
    await render(
      <PhoneInput name='phone' accessibilityLabel='Field' value='' onChangeText={onChangeText} />
    )
    const field = () => screen.getByTestId(ID)

    await fireEventAsync.changeText(field(), '5')
    await fireEventAsync.changeText(field(), '3')
    expect(onChangeText.mock.calls.map(([text]) => text)).toEqual(['05', '03'])
    expect(field().props.value).toBe('')
  })
})

describe('PhoneInput that changes between controlled and uncontrolled', () => {
  it('clears when the value goes away, and keeps its own digits after that', async () => {
    const onChangeText = jest.fn()
    const view = await render(
      <PhoneInput
        name='phone'
        accessibilityLabel='Field'
        value='05321234567'
        onChangeText={onChangeText}
      />
    )
    const field = () => screen.getByTestId(ID)
    expect(field().props.value).toBe('0(532) 123 45 67')

    await view.rerenderAsync(
      <PhoneInput name='phone' accessibilityLabel='Field' onChangeText={onChangeText} />
    )
    expect(field().props.value).toBe('')

    await fireEventAsync.changeText(field(), '5')
    await fireEventAsync.changeText(field(), field().props.value + '4')
    expect(field().props.value).toBe('0(54')
    expect(onChangeText).toHaveBeenLastCalledWith('054')
  })

  it('does not bring back digits typed before it was controlled', async () => {
    const onChangeText = jest.fn()
    const view = await render(
      <PhoneInput name='phone' accessibilityLabel='Field' onChangeText={onChangeText} />
    )
    const field = () => screen.getByTestId(ID)
    await fireEventAsync.changeText(field(), '5321234567')
    expect(field().props.value).toBe('0(532) 123 45 67')

    await view.rerenderAsync(
      <PhoneInput
        name='phone'
        accessibilityLabel='Field'
        value='05447654321'
        onChangeText={onChangeText}
      />
    )
    expect(field().props.value).toBe('0(544) 765 43 21')

    await view.rerenderAsync(
      <PhoneInput name='phone' accessibilityLabel='Field' onChangeText={onChangeText} />
    )
    expect(field().props.value).toBe('')
  })

  it('shows a value that arrives after it was uncontrolled', async () => {
    const view = await render(<PhoneInput name='phone' accessibilityLabel='Field' />)
    await fireEventAsync.changeText(screen.getByTestId(ID), '53')

    await view.rerenderAsync(
      <PhoneInput name='phone' accessibilityLabel='Field' value='+90 555 010 20 30' />
    )
    expect(screen.getByTestId(ID).props.value).toBe('0(555) 010 20 30')
  })
})
