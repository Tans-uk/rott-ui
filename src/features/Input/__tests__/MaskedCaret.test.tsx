import React, {useState} from 'react'

import {type TextInputProps} from 'react-native'

import {act, fireEvent, fireEventAsync, render, screen} from '../../../__tests__/utils/testUtils'
import {CreditCardInput, ExpireDateInput, IbanInput, PhoneInput} from '../components'

const ID = 'masked-field'

const FIELDS = {card: CreditCardInput, IBAN: IbanInput, expiry: ExpireDateInput, phone: PhoneInput}
type FieldName = keyof typeof FIELDS

type Parent = 'feeds back' | 'no value' | ((text: string, value: string) => string)

/** Splits `12|34` into the text and the caret; two bars are a selection. */
const at = (marked: string) => {
  const [head, selected, tail] = marked.split('|') as [string, string, string?]
  const text = marked.replaceAll('|', '')

  return {
    text,
    start: head.length,
    end: tail === undefined ? head.length : head.length + selected.length,
  }
}
const mark = (text: string, caret: number) => text.slice(0, caret) + '|' + text.slice(caret)

/**
 * The native field, as React Native 0.81 behaves on a phone. A key changes its own text and caret
 * and sends `onChange`, then `onSelectionChange`. A text that comes back from JavaScript replaces
 * its own. Unless a `selection` comes with it, the caret keeps its distance from the end on iOS, and
 * its share of the length on Android.
 *
 * iOS names the text in its selection events and sends none for what JavaScript did. Android names
 * none and sends one whenever the caret's number changes. `together`: both events of a key are
 * handled before anything is rendered.
 */
const setup = async (
  name: FieldName,
  start: string,
  {
    parent = 'feeds back',
    platform = 'ios',
    together = false,
    props = {},
  }: {
    parent?: Parent
    platform?: 'ios' | 'android'
    together?: boolean
    props?: Partial<TextInputProps>
  } = {}
) => {
  const Field = FIELDS[name]
  const Screen = () => {
    const [value, setValue] = useState(parent === 'no value' ? '' : at(start).text)

    return (
      <Field
        name='field'
        accessibilityLabel='Field'
        testID={ID}
        {...(parent !== 'no value' && {value})}
        onChangeText={(text) => {
          setValue(typeof parent === 'function' ? parent(text, value) : text)
        }}
        {...props}
      />
    )
  }
  await render(<Screen />)
  const field = () => screen.getByTestId(ID)
  if (parent === 'no value') await fireEventAsync.changeText(field(), at(start).text)

  const native = at(start)
  expect(field().props.value).toBe(native.text)

  const sendSelection = () => {
    const {text, start: from, end} = native
    const selection = {start: from, end}
    fireEvent(field(), 'selectionChange', {
      nativeEvent: platform === 'ios' ? {text, selection} : {selection},
    })
  }
  const moveTo = (from: number, end = from) => {
    const moved = from !== native.start || end !== native.end
    Object.assign(native, {start: from, end})

    return moved
  }

  /** What the last key sent along with the text, if anything. */
  let sent: TextInputProps['selection']

  /** What a key does to the native text and caret. */
  const edited = (key: string): [string, number] => {
    const {text, start: from, end} = native
    const isDelete = key === 'delete'
    const head = text.slice(0, isDelete && from === end ? Math.max(0, from - 1) : from)
    const typed = isDelete ? '' : key

    return [head + typed + text.slice(end), head.length + typed.length]
  }

  /** The native field gets what was rendered last. */
  const takeAnswer = async ({value, selection}: TextInputProps) => {
    sent = selection
    const {text, end} = native
    const kept =
      platform === 'ios'
        ? Math.max(0, value!.length - (text.length - end))
        : Math.floor((end * value!.length) / Math.max(1, text.length))
    native.text = value!
    const moved = moveTo(selection ? selection.start : kept)
    if (moved && platform === 'android') await act(async () => sendSelection())
  }

  const change = async (text: string, caret: number) => {
    native.text = text
    moveTo(caret)
    if (together) {
      await act(async () => {
        fireEvent.changeText(field(), text)
        sendSelection()
      })
    } else {
      await fireEventAsync.changeText(field(), text)
    }

    // The answer is on its way before the selection of the key itself is handled.
    const answer = field().props
    if (!together) await act(async () => sendSelection())
    await takeAnswer(answer)
  }

  await act(async () => sendSelection())

  return {
    shown: () => mark(native.text, native.end),
    sent: () => sent,
    selection: () => field().props.selection,
    /** The person taps somewhere. */
    tap: async (caret: number) => {
      moveTo(caret)
      await act(async () => sendSelection())
    },
    press: async (key: string) => change(...edited(key)),
    /**
     * Keys that follow each other so fast that the native field has each of them before the answer to
     * the one before. It drops an answer to a text it no longer holds, so only the last one counts.
     * `atOnce`: JavaScript was busy and gets them all before it renders.
     */
    pressFast: async (keys: string[], atOnce: boolean) => {
      let answer: TextInputProps = {}
      const key = (name: string) => {
        const [text, caret] = edited(name)
        native.text = text
        moveTo(caret)
        fireEvent.changeText(field(), text)
      }
      if (atOnce) {
        await act(async () =>
          keys.forEach((name) => {
            key(name)
            sendSelection()
          })
        )
        answer = field().props
      } else {
        for (const name of keys) {
          await act(async () => key(name))
          answer = field().props
          await act(async () => sendSelection())
        }
      }
      await takeAnswer(answer)
    },
    change,
  }
}

const PHONES = [
  {platform: 'ios', together: false},
  {platform: 'ios', together: true},
  {platform: 'android', together: false},
  {platform: 'android', together: true},
] as const

describe.each(PHONES)('masked fields keep the caret ($platform, together: $together)', (phone) => {
  describe.each(['feeds back', 'no value'] as const)('parent: %s', (parent) => {
    it.each<[FieldName, string, string[]]>([
      ['card', '1234-|5678', ['123|5-678', '12|56-78', '1|567-8', '|5678']],
      [
        'IBAN',
        'TR33 0006 |100',
        // The fourth press gives the text the field already holds, so its caret stays where it is.
        ['TR33 000|1 00', 'TR33 00|10 0', 'TR33 0|100', 'TR33 |100', 'TR3|1 00', 'TR|10 0'],
      ],
      ['phone', '0(532) |123 45 67', ['0(53|1) 234 56 7', '0(5|12) 345 67', '0(|123) 456 7']],
      // The field turns a month of 13 into 12.
      ['expiry', '12/|3', ['1|2']],
    ])('delete takes the digits to the left, in order: %s', async (name, start, steps) => {
      const field = await setup(name, start, {...phone, parent})
      const seen: string[] = []

      for (const _step of steps) {
        await field.press('delete')
        seen.push(field.shown())
      }

      expect(seen).toEqual(steps)
    })

    it.each<[FieldName, string]>([
      ['IBAN', 'TR|33 0006'],
      ['phone', '0(|532) 123'],
    ])('delete with nothing in front changes nothing: %s', async (name, start) => {
      const field = await setup(name, start, {...phone, parent})

      await field.press('delete')

      expect(field.shown()).toBe(start)
    })

    it.each<[FieldName, string, string[]]>([
      ['card', '12|34-5678', ['129|3-4567-8', '1298|-3456-78', '1298-7|345-678']],
      ['IBAN', 'TR3|3 0006', ['TR39| 3000 6', 'TR39 8|300 06']],
      ['phone', '0(53|2) 123', ['0(539|) 212 3', '0(539) 8|21 23', '0(539) 87|2 12 3']],
      ['card', '|1234', ['9|123-4', '98|12-34', '987|1-234']],
    ])('typing in the middle keeps the order of the digits: %s', async (name, start, steps) => {
      const field = await setup(name, start, {...phone, parent})
      const seen: string[] = []

      for (const key of ['9', '8', '7'].slice(0, steps.length)) {
        await field.press(key)
        seen.push(field.shown())
      }

      expect(seen).toEqual(steps)
    })

    it('knows which of several equal digits was edited', async () => {
      const field = await setup('card', '4|444-3333', {...phone, parent})

      await field.press('delete')
      expect(field.shown()).toBe('|4443-333')
      await field.press('5')
      expect(field.shown()).toBe('5|444-3333')
      await field.press('4')
      await field.press('4')
      expect(field.shown()).toBe('544|4-4433-33')
      await field.press('6')
      expect(field.shown()).toBe('5446|-4443-333')
    })

    it('reads a key against the shown text when both texts would fit', async () => {
      const field = await setup('phone', '0(211) |1', {...phone, parent})

      await field.press('delete')
      expect(field.shown()).toBe('0(21|1')
      // The same text as a deleted bracket in what the first key left: `0(211)1`.
      await field.press('1')
      expect(field.shown()).toBe('0(211|) 1')
    })

    it('deletes a selection and goes on from there', async () => {
      const field = await setup('card', '123|4-56|78-9012', {...phone, parent})

      await field.press('delete')
      expect(field.shown()).toBe('123|7-8901-2')
      await field.press('5')
      expect(field.shown()).toBe('1235|-7890-12')
      await field.press('6')
      expect(field.shown()).toBe('1235-6|789-012')
    })

    it.each<[FieldName, string, string[], string]>([
      ['card', '1234-|5678', ['delete', 'delete', 'delete'], '1|567-8'],
      ['card', '12|34-5678', ['9', '8'], '1298|-3456-78'],
      ['card', '1234-5|', ['delete', 'delete'], '123|'],
      ['card', '123|', ['4', '5', '6', '7'], '1234-567|'],
      ['IBAN', 'TR33 0006 |100', ['delete', 'delete', '9'], 'TR33 009|1 00'],
      ['phone', '0(532) |123 45 67', ['delete', 'delete', 'delete'], '0(|123) 456 7'],
      ['phone', '0(|123) 456 7', ['5', '3', '2'], '0(532|) 123 45 67'],
      // Read against the shown text, the 2 would look like a paste of `3)2`.
      ['phone', '0(253) |4', ['delete', '2', 'delete'], '0(25|4'],
      // Read against the shown text, the second one would look like a typed bracket.
      ['phone', '0(344) 1|', ['delete', 'delete'], '0(34|'],
    ])('keys faster than the answer count one by one: %s %s', async (name, start, keys, shown) => {
      const field = await setup(name, start, {...phone, parent})

      await field.pressFast(keys, false)

      expect(field.shown()).toBe(shown)
    })

    it.each<[FieldName, string, string[], string]>([
      ['card', '12|34-5678', ['9', '8'], '1298|-3456-78'],
      ['phone', '0(|123) 456 7', ['5', '3', '2'], '0(532|) 123 45 67'],
      // The first press only took the hyphen, and nothing was there yet to say so.
      ['card', '1234-|5678', ['delete', 'delete', 'delete'], '12|56-78'],
    ])('keys handled together take no other digit: %s %s', async (name, start, keys, shown) => {
      const field = await setup(name, start, {...phone, parent})

      await field.pressFast(keys, true)

      expect(field.shown()).toBe(shown)
    })

    it('leaves the caret where the person puts it after an edit', async () => {
      const field = await setup('card', '1234-|5678', {...phone, parent})

      await field.press('delete')
      expect(field.sent()).toEqual({start: 3, end: 3})
      await field.tap(7)
      expect(field.selection()).toBeUndefined()
      expect(field.shown()).toBe('1235-67|8')

      await field.press('9')
      expect(field.shown()).toBe('1235-679|8')
    })
  })
})

describe('the selection a masked field sends', () => {
  const selectionOf = () => screen.getByTestId(ID).props.selection

  it.each<[FieldName, string, string, number]>([
    ['card', '1234-5678', '12345678', 3],
    ['IBAN', 'TR33 0006 100', 'TR33 0006100', 8],
    ['phone', '0(532) 123 45 67', '0(532)123 45 67', 4],
  ])('goes with the text and is gone after onSelectionChange: %s', async (...row) => {
    const [name, start, text, caret] = row
    await setup(name, `${start}|`)

    await fireEventAsync.changeText(screen.getByTestId(ID), text)
    expect(selectionOf()).toEqual({start: caret, end: caret})

    await fireEventAsync(screen.getByTestId(ID), 'selectionChange', {
      nativeEvent: {selection: {start: 1, end: 1}},
    })
    expect(selectionOf()).toBeUndefined()
  })

  it.each<[FieldName, string]>([
    ['card', '4444333322221111'],
    ['IBAN', '330006100519786457841326'],
    ['expiry', '1238'],
    ['phone', '5321234567'],
  ])('is never there while typing and deleting at the end: %s', async (name, digits) => {
    for (const phone of PHONES) {
      const field = await setup(name, '|', phone)

      for (const key of digits) {
        await field.press(key)
        expect(field.sent()).toBeUndefined()
      }
      expect(field.shown().endsWith('|')).toBe(true)
      for (let i = digits.length; i > 0; i--) {
        await field.press('delete')
        expect(field.sent()).toBeUndefined()
      }
      await screen.unmountAsync()
    }
  })

  it('is not there when the field already holds the text', async () => {
    const field = await setup('card', '1234-5|67')

    await field.press('9')

    expect(field.shown()).toBe('1234-59|67')
    expect(field.sent()).toBeUndefined()
  })

  it('is gone when the next edit is at the end', async () => {
    const field = await setup('card', '1234-|5678')

    await field.press('delete')
    await field.change('1235-6789', 9)

    expect(field.selection()).toBeUndefined()
    expect(field.shown()).toBe('1235-6789|')
  })

  it('is gone when the app changes the text itself', async () => {
    let clear = () => {}
    const Screen = () => {
      const [value, setValue] = useState('12345678')
      clear = () => setValue('56785678')

      return (
        <CreditCardInput
          name='field'
          accessibilityLabel='Field'
          testID={ID}
          value={value}
          onChangeText={setValue}
        />
      )
    }
    await render(<Screen />)
    await fireEventAsync.changeText(screen.getByTestId(ID), '12345678')
    expect(selectionOf()).toEqual({start: 3, end: 3})

    await act(async () => clear())

    expect(screen.getByTestId(ID)).toHaveProp('value', '5678-5678')
    expect(selectionOf()).toBeUndefined()
  })
})

describe('the caret follows what the field shows, not what the edit should have given', () => {
  it('stays where it was when the parent refuses the change', async () => {
    const field = await setup('card', '1234-|5678', {parent: (_text, value) => value})

    await field.press('delete')
    expect(field.shown()).toBe('1234|-5678')
    await field.press('9')
    expect(field.shown()).toBe('1234|-5678')
  })

  it.each<[string, FieldName, string, string, string, (text: string) => string]>([
    ['puts something in front', 'card', '12|34', '9', '0012-9|34', (text) => `00${text}`],
    ['cuts the end', 'card', '1234-|5678', '9', '1234-9|56', (text) => text.slice(0, 7)],
    // Neither side is there any more: React Native keeps the distance from the end.
    ['gives another text', 'card', '12|34-5678', '9', '66|66-6666', () => '66666666'],
  ])('when the parent %s', async (_what, name, start, key, shown, parent) => {
    const field = await setup(name, start, {parent})

    await field.press(key)

    expect(field.shown()).toBe(shown)
  })

  it('when the expiry date field corrects the month', async () => {
    const field = await setup('expiry', '1|2|/38')

    await field.press('3')

    expect(field.shown()).toBe('12|/38')
  })

  it('when the phone number loses its last digit', async () => {
    const field = await setup('phone', '0(5|32) 123 45 67')

    await field.press('9')
    expect(field.shown()).toBe('0(59|3) 212 34 56')
    await field.press('8')
    expect(field.shown()).toBe('0(598|) 321 23 45')
  })

  it('when the phone number loses a country code', async () => {
    const field = await setup('phone', '0(|532) 123 45 67')

    await field.press('9')
    expect(field.shown()).toBe('0(9|53) 212 34 56')
    await field.press('0')
    expect(field.shown()).toBe('0(|532) 123 45 6')
  })
})

describe("an app's own props of a masked field", () => {
  it.each(Object.keys(FIELDS) as FieldName[])('its selection wins: %s', async (name) => {
    const {text, change} = {
      card: {text: '1234-5678', change: '12345678'},
      IBAN: {text: 'TR33 0006', change: 'TR330006'},
      expiry: {text: '12/38', change: '1238'},
      phone: {text: '0(532) 123', change: '0(532)123'},
    }[name]
    const selection = {start: 1, end: 2}
    await setup(name, `${text}|`, {props: {selection}})

    await fireEventAsync.changeText(screen.getByTestId(ID), change)

    expect(screen.getByTestId(ID).props.selection).toEqual(selection)
  })

  it.each(Object.keys(FIELDS) as FieldName[])('onSelectionChange is called: %s', async (name) => {
    const onSelectionChange = jest.fn()
    await setup(name, '|', {props: {onSelectionChange}})
    const event = {nativeEvent: {selection: {start: 0, end: 0}}}

    await fireEventAsync(screen.getByTestId(ID), 'selectionChange', event)

    expect(onSelectionChange).toHaveBeenLastCalledWith(event)
  })

  it.each(['card', 'IBAN', 'expiry'] as const)('placeholder and maxLength: %s', async (name) => {
    await setup(name, '|', {props: {placeholder: 'Type here', maxLength: 7}})

    expect(screen.getByTestId(ID)).toHaveProp('placeholder', 'Type here')
    expect(screen.getByTestId(ID)).toHaveProp('maxLength', 7)
  })
})
