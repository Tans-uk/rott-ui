import React, {createRef, useState} from 'react'

import {type TextInput} from 'react-native'

import {
  fireEvent,
  fireEventAsync,
  render,
  screen,
  userEvent,
} from '../../../__tests__/utils/testUtils'
import {CreditCardInput, ExpireDateInput, IbanInput} from '../components'

const ID = 'masked-field'

const FIELDS = {
  card: CreditCardInput,
  IBAN: IbanInput,
  expiry: ExpireDateInput,
}
type FieldName = keyof typeof FIELDS

/** Draws a field with a parent that feeds `value` back, or without `value`, and types into it. */
const setup = async (name: FieldName, mode: 'with' | 'without', typed: string) => {
  const Field = FIELDS[name]
  const reported: string[] = []

  const Parent = () => {
    const [value, setValue] = useState('')

    return (
      <Field
        name='field'
        accessibilityLabel='Field'
        testID={ID}
        {...(mode === 'with' && {value})}
        onChangeText={(text) => {
          reported.push(text)
          setValue(text)
        }}
      />
    )
  }
  await render(<Parent />)
  await userEvent.setup().type(screen.getByTestId(ID), typed)

  return {
    shown: (): string => screen.getByTestId(ID).props.value,
    change: (text: string) => fireEventAsync.changeText(screen.getByTestId(ID), text),
    last: () => reported[reported.length - 1],
  }
}

describe.each(['with', 'without'] as const)('masked fields %s a value', (mode) => {
  it.each([
    ['card', '12345678', '1234-5678', '12345678', '1235678', '1235-678'],
    ['IBAN', '330006', 'TR33 0006', 'TR330006', 'TR30006', 'TR30 006'],
    ['expiry', '123', '12/3', '123', '12', '12'],
  ] as const)(
    'deleting the first separator of the %s field deletes the digit in front of it',
    async (name, typed, before, text, reported, after) => {
      const field = await setup(name, mode, typed)
      expect(field.shown()).toBe(before)

      await field.change(text)

      expect(field.last()).toBe(reported)
      expect(field.shown()).toBe(after)
    }
  )

  it.each([
    ['card', '12345678', '1234-5678', '123678', '123678', '1236-78'],
    ['IBAN', '330006', 'TR33 0006', 'TR3006', 'TR3006', 'TR30 06'],
    ['expiry', '1238', '12/38', '18', '12', '12'],
  ] as const)(
    'deleting a selection with a separator in the %s field deletes only its digits',
    async (name, typed, before, text, reported, after) => {
      const field = await setup(name, mode, typed)
      expect(field.shown()).toBe(before)

      await field.change(text)

      expect(field.last()).toBe(reported)
      expect(field.shown()).toBe(after)
    }
  )

  it('deletes a whole card number from its end, one digit for each key', async () => {
    const field = await setup('card', mode, '123456789')
    const seen: string[] = []

    while (field.shown()) {
      await field.change(field.shown().slice(0, -1))
      seen.push(field.shown())
    }

    expect(seen).toEqual([
      '1234-5678',
      '1234-567',
      '1234-56',
      '1234-5',
      '1234',
      '123',
      '12',
      '1',
      '',
    ])
  })
})

describe('masked fields pass on what an app gives the text field', () => {
  it.each(Object.keys(FIELDS) as FieldName[])('onChange and ref, %s field', async (name) => {
    const Field = FIELDS[name]
    const onChange = jest.fn()
    const onChangeText = jest.fn()
    const ref = createRef<TextInput>()
    const props = {ref, onChange, onChangeText}
    await render(<Field name='field' accessibilityLabel='Field' testID={ID} {...props} />)
    const event = {nativeEvent: {text: '12'}}

    fireEvent(screen.getByTestId(ID), 'change', event)
    expect(onChange).toHaveBeenCalledWith(event)

    await fireEventAsync.changeText(screen.getByTestId(ID), '12')
    expect(onChangeText).toHaveBeenLastCalledWith(name === 'IBAN' ? 'TR12' : '12')
    expect(ref.current).not.toBeNull()
  })
})
