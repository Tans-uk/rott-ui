import React, {useState} from 'react'

import {type TextInputProps} from 'react-native'

import {
  CreditCardInput,
  ExpireDateInput,
  IbanInput,
  PhoneInput,
} from '../../features/Input/components'
import {act, fireEvent, fireEventAsync, render, screen} from './testUtils'

/** The test ID of the field. */
export const ID = 'masked-field'

export const FIELDS = {
  card: CreditCardInput,
  IBAN: IbanInput,
  expiry: ExpireDateInput,
  phone: PhoneInput,
}
export type FieldName = keyof typeof FIELDS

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
export const setup = async (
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
    // Nothing is sent for the text the field already holds, so a selection stays.
    if (value === text && !selection) return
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
    /** The selection of the native field. */
    place: () => ({start: native.start, end: native.end}),
    /** The person taps somewhere, or selects a part. */
    tap: async (caret: number, end = caret) => {
      moveTo(caret, end)
      await act(async () => sendSelection())
    },
    /** The person selects a part and then puts the caret at its end. */
    dropSelection: async (start: number, end: number) => {
      for (const from of [start, end]) {
        moveTo(from, end)
        await act(async () => sendSelection())
      }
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

export const PHONES = [
  {platform: 'ios', together: false},
  {platform: 'ios', together: true},
  {platform: 'android', together: false},
  {platform: 'android', together: true},
] as const
