import React, {useState} from 'react'

import {type TextInputProps} from 'react-native'

import {act, fireEvent, fireEventAsync, render, screen} from '../../../__tests__/utils/testUtils'
import {CreditCardInput, ExpireDateInput, IbanInput, PhoneInput} from '../components'
import {nextPhoneDigits} from '../components/phoneDigits'
import {editMasked, type Mask} from '../utils/mask'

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
 * none and sends one whenever the caret's number changes; before something is typed or pasted over a
 * selection, it collapses the selection to its end. `together`: all events of a key are handled
 * before anything is rendered.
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
  const reported: string[] = []
  let setFromOutside = (_value: string) => {}
  const Screen = () => {
    const [value, setValue] = useState(parent === 'no value' ? '' : at(start).text)
    setFromOutside = setValue

    return (
      <Field
        name='field'
        accessibilityLabel='Field'
        testID={ID}
        {...(parent !== 'no value' && {value})}
        onChangeText={(text) => {
          reported.push(text)
          setValue(typeof parent === 'function' ? parent(text, value) : text)
        }}
        {...props}
      />
    )
  }
  await render(<Screen />)
  const field = () => screen.getByTestId(ID)
  if (parent === 'no value' && at(start).text) {
    await fireEventAsync.changeText(field(), at(start).text)
  }

  const native = at(start)
  expect(field().props.value).toBe(native.text)

  let lastSent = ''
  const sendSelection = () => {
    const {text, start: from, end} = native
    const selection = {start: from, end}
    if (platform === 'android' && lastSent === `${from}-${end}`) return
    lastSent = `${from}-${end}`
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

  /** What a key, or a paste, does to the native text and caret. */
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

  const change = async (text: string, caret: number, isTyped = false) => {
    const collapse = () => {
      if (platform !== 'android' || !isTyped) return
      moveTo(native.end)
      sendSelection()
    }
    const edit = () => {
      native.text = text
      moveTo(caret)
      fireEvent.changeText(field(), text)
    }
    if (together) {
      await act(async () => {
        collapse()
        edit()
        sendSelection()
      })
    } else {
      await act(async () => collapse())
      await act(async () => edit())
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
    /** The digits, as the field reported them last. */
    last: () => reported[reported.length - 1],
    count: () => reported.length,
    text: () => native.text,
    /** The person taps somewhere, or selects a part. */
    tap: async (caret: number, end = caret) => {
      moveTo(caret, end)
      await act(async () => sendSelection())
    },
    selectAll: async () => {
      moveTo(0, native.text.length)
      await act(async () => sendSelection())
    },
    edited,
    /** A key, or a text that is pasted at the caret or over the selection. */
    press: async (key: string) => change(...edited(key), key !== 'delete'),
    /** The app sets the value itself. */
    set: async (value: string) => {
      await act(async () => setFromOutside(value))
      await takeAnswer(field().props)
    },
    /** The field's own icon behind the text. */
    pressIcon: async () => {
      await fireEventAsync.press(screen.getByTestId('input-field-right-icon'))
      await takeAnswer(field().props)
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
      ['card', '1234|-5|678', ['9'], '1234-9|678'],
      ['card', '123|4|-5678', ['5', '9'], '1235-9|567-8'],
      ['card', '1234-|5678|-90', ['5555', '7'], '1234-5555-7|90'],
      ['phone', '0(532|) 1|23 45 67', ['9'], '0(532) 9|23 45 67'],
      ['IBAN', 'TR33 0006| 1|005 19', ['9'], 'TR33 0006 9|005 19'],
    ])('typing over a selection goes on behind it: %s %s', async (name, start, keys, shown) => {
      const field = await setup(name, start, {...phone, parent})

      for (const key of keys) await field.press(key)

      expect(field.shown()).toBe(shown)
    })

    it('goes on from the end of a selection that the person let go of there', async () => {
      const field = await setup('card', '1234|-5|678', {...phone, parent})

      await field.tap(6)
      await field.press('9')
      expect(field.shown()).toBe('1234-59|67-8')
      await field.tap(3, 6)
      await field.tap(6)
      await field.press('delete')
      expect(field.shown()).toBe('1234|-9678')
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

describe.each(PHONES)('a refused number ($platform, together: $together)', (phone) => {
  const FOREIGN = '+49 151 12345678'

  describe.each(['feeds back', 'no value'] as const)('parent: %s', (parent) => {
    it.each([
      ['into the middle', '0(532) |123 45 67', '0(532) |123 45 67', '0(532) 9|12 34 56'],
      ['behind the 0', '0|(532) 123 45 67', '0|(532) 123 45 67', '0(9|53) 212 34 56'],
      ['over a selection', '0(532) |123| 45 67', '0(532) 123| 45 67', '0(532) 123 9|4 56'],
      ['at the end', '0(532) 123 45|', '0(532) 123 45|', '0(532) 123 45 9|'],
      ['over everything', '|0(532) 123 45|', '0(532) 123 45|', '0(532) 123 45 9|'],
    ])('leaves the caret where it was: %s', async (_where, start, shown, typed) => {
      const field = await setup('phone', start, {...phone, parent})
      const reported = field.count()

      await field.press(FOREIGN)
      expect(field.shown()).toBe(shown)
      expect(field.count()).toBe(reported)

      await field.press('9')
      expect(field.shown()).toBe(typed)
    })

    it('lets the person move the caret afterwards', async () => {
      const field = await setup('phone', '0(532) |123 45 67', {...phone, parent})

      await field.press(FOREIGN)
      await field.tap(4)
      await field.press('delete')

      expect(field.shown()).toBe('0(5|21) 234 56 7')
    })
  })
})

describe('the selection a masked field sends', () => {
  const selectionOf = () => screen.getByTestId(ID).props.selection

  it.each<[FieldName, string, string, number]>([
    ['card', '1234-|5678', '12345678', 3],
    ['IBAN', 'TR33 0006 |100', 'TR33 0006100', 8],
    ['phone', '0(532) |123 45 67', '0(532)123 45 67', 4],
  ])('goes with the text and is gone after onSelectionChange: %s', async (...row) => {
    const [name, start, text, caret] = row
    await setup(name, start)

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

  // The native field may not have the hyphen yet when the next digit comes. A guess from two such
  // texts puts the caret in front of a digit that is equal to the last one.
  it.each(['ios', 'android'] as const)(
    'is never there while typing fast (%s)',
    async (platform) => {
      await setup('card', '|', {platform})
      let text = ''

      for (const key of '4444333322221111') {
        text += key
        const selection = {start: text.length, end: text.length}
        const nativeEvent = platform === 'ios' ? {text, selection} : {selection}
        await fireEventAsync.changeText(screen.getByTestId(ID), text)
        expect(selectionOf()).toBeUndefined()
        await fireEventAsync(screen.getByTestId(ID), 'selectionChange', {nativeEvent})
      }

      expect(screen.getByTestId(ID)).toHaveProp('value', '4444-3333-2222-1111')
    }
  )

  it('is not there when the field already holds the text', async () => {
    const field = await setup('card', '1234-5|67')

    await field.press('9')

    expect(field.shown()).toBe('1234-59|67')
    expect(field.sent()).toBeUndefined()
  })

  it('forgets a selection that was typed over before anything was rendered', async () => {
    await setup('phone', '0(532) 123 45 67|')
    const select = (text: string, start: number, end: number) =>
      fireEvent(screen.getByTestId(ID), 'selectionChange', {
        nativeEvent: {text, selection: {start, end}},
      })
    await act(async () => select('0(532) 123 45 67', 0, 16))

    // Everything typed again and the caret moved, all before JavaScript renders. Seen on iOS.
    await act(async () => {
      fireEvent.changeText(screen.getByTestId(ID), '5321234567')
      select('5321234567', 10, 10)
      select('5321234567', 8, 8)
    })
    await fireEventAsync.changeText(screen.getByTestId(ID), '0(532) 123 4567')

    expect(screen.getByTestId(ID)).toHaveProp('value', '0(532) 123 46 7')
    expect(selectionOf()).toEqual({start: 12, end: 12})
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

describe.each(PHONES)(
  'the digits a masked field reports ($platform, together: $together)',
  (phone) => {
    const WHOLE_IBAN = 'TR33 0006 1005 1978 6457 8413 26'

    describe.each(['feeds back', 'no value'] as const)('parent: %s', (parent) => {
      // Delete, then the whole number again over all of it: the two texts differ in one character only.
      it.each<[FieldName, string, string, string]>([
        ['IBAN', 'TR33 0006 |1005 1978 6457 8413 26', WHOLE_IBAN, 'TR330006100519786457841326'],
        ['card', '4444-|3333-2222-1111', '4444-3333-2222-1111', '4444333322221111'],
        ['phone', '0(532) |123 45 67', '0(532) 123 45 67', '05321234567'],
        ['phone', '0(532) |123 45 67', '5559876543', '05559876543'],
      ])('a paste over everything after a deletion: %s', async (name, start, pasted, digits) => {
        const field = await setup(name, start, {...phone, parent})

        await field.press('delete')
        await field.selectAll()
        await field.press(pasted)

        expect(field.last()).toBe(digits)
      })

      it('a paste into an IBAN field that was cleared with its own icon', async () => {
        const field = await setup('IBAN', '|', {...phone, parent})

        await field.press('3')
        await field.press('3')
        await field.pressIcon()
        expect(field.shown()).toBe('TR|')
        await field.press('330006100519786457841326')

        expect(field.last()).toBe('TR330006100519786457841326')
      })

      it('an autofill after a deletion, without a selection event before it', async () => {
        const field = await setup('card', '4444-|3', {...phone, parent})

        await field.press('delete')
        await field.change('4444 3333 2222 1113', 19)

        expect(field.last()).toBe('4444333322221113')
      })

      it('a bracket typed on a hardware keyboard', async () => {
        const field = await setup('phone', '0(344) 1|', {...phone, parent})

        await field.press('delete')
        expect(field.shown()).toBe('0(344|')
        await field.press(')')

        expect(field.last()).toBe('0344')
      })
    })

    it('a paste after the app reset the value', async () => {
      const field = await setup('card', '|', phone)

      for (const key of '4444') await field.press(key)
      await field.set('')
      await field.press('4444333322221111')

      expect(field.last()).toBe('4444333322221111')
    })

    it.each([
      ['delete', ''],
      ['5559876543', '05559876543'],
    ])('%s over a phone number that was set from outside', async (key, digits) => {
      const field = await setup('phone', '|', phone)

      await field.press('5')
      await field.set('0(532) 123 45 67')
      await field.selectAll()
      await field.press(key)

      expect(field.last()).toBe(digits)
    })
  }
)

/**
 * The rule: what is known about the caret only decides where the caret goes. The digits come from the
 * text that was shown and the text the native field has now, and from nothing else.
 */
describe('the reported digits come from the two texts alone', () => {
  const digits = (count: number) => Array<RegExp>(count).fill(/\d/)
  const hidden = (count: number) => Array<RegExp>(count).fill(/[\d*]/)
  const CARD: Mask = [...digits(4), '-', ...digits(4), '-', ...digits(4), '-', ...digits(4)]
  const GROUPS = Array.from({length: 4}, () => [' ', ...hidden(4)]).flat()
  const END = [' ', ...hidden(2), ...digits(2), ' ', ...digits(2)]
  const IBAN: Mask = ['TR', ...digits(2), ...GROUPS, ...END]

  const READ = {
    card: (before: string, text: string) => editMasked(before, text, CARD).unmasked,
    IBAN: (before: string, text: string) => 'TR' + editMasked(before, text, IBAN).unmasked,
    phone: (before: string, text: string) => {
      const local = nextPhoneDigits(before, text)

      return local && '0' + local
    },
  }

  /** The same numbers in every run. */
  const randomFrom = (start: number) => {
    let seed = start

    return (below: number) => {
      seed = (seed + 0x6d2b79f5) | 0
      let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed)
      mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed

      return Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296) * below)
    }
  }

  const NUMBERS = {
    card: ['4444-3333-2222-1111', '4444333322221111', '4444 3333 2222 1113', '3-4'],
    IBAN: ['TR33 0006 1005 1978 6457 8413 26', '330006100519786457841326', 'TR33', '0 0'],
    phone: ['0(532) 123 45 67', '5559876543', '+90 532 123 45 67', '05321234567', ') 5'],
  }

  it.each(['card', 'IBAN', 'phone'] as const)('%s, over random edits', async (name) => {
    const random = randomFrom(2026)
    let edits = 0
    const wrong: string[] = []

    for (const phone of PHONES) {
      const field = await setup(name, '|', phone)
      let earlier = ''
      for (let step = 0; step < 100; step++) {
        const action = random(10)
        // Often what the field showed before the last edit: nearly the text it shows now.
        const number = random(2) ? earlier : NUMBERS[name][random(NUMBERS[name].length)]!
        const place = random(field.text().length + 1)

        if (action === 0) await field.tap(place)
        else if (action === 1) {
          await field.tap(place, place + random(field.text().length - place + 1))
        } else if (action === 2) await field.selectAll()
        else if (action === 3 && random(3) === 0) await field.set(random(2) ? number : '')
        else {
          const key = action < 6 ? 'delete' : action < 9 ? String(3 + random(3)) : number
          const before = field.text()
          // An autofill replaces the whole text without a selection event before it.
          const [text, caret] =
            key === number && random(2) ? [number, number.length] : field.edited(key)
          // The native field reports no change when nothing changed.
          if (text === before) continue

          const count = field.count()
          await field.change(text, caret, key !== 'delete')
          earlier = before
          edits++
          const last = field.count() > count ? field.last() : 'nothing'
          const expected = READ[name](before, text)
          if (last !== expected) wrong.push(`${before} -> ${text}: ${last}, not ${expected}`)
        }
      }
      await screen.unmountAsync()
    }

    expect(edits).toBeGreaterThan(200)
    expect(wrong).toEqual([])
  })
})
