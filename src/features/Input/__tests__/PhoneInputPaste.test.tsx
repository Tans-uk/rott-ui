import React from 'react'

import {ID, PHONES, setup} from '../../../__tests__/utils/nativeMaskedField'
import {fireEventAsync, render, screen} from '../../../__tests__/utils/testUtils'
import {PhoneInput} from '../components'
import {pickPhoneNumber} from '../utils/pickPhoneNumber'

jest.mock('../utils/pickPhoneNumber', () => ({pickPhoneNumber: jest.fn()}))

const NOT_TURKISH = 'This number is not a 10-digit Turkish number.'

const rows = () =>
  screen.queryAllByTestId('field-error-label-test-id').map((row) => row.props.children)

/** 0(532) 123 45 67 from 5321234567. */
const display = (local: string) =>
  `0(${local.slice(0, 3)}) ${local.slice(3, 6)} ${local.slice(6, 8)} ${local.slice(8)}`

/** Where a number can be pasted into a full field: the ends of the selection. */
const PLACES: [string, number, number][] = [
  ['in front of the 0', 0, 0],
  ['behind the 0', 1, 1],
  ['into the middle', 4, 4],
  ['at the end', 16, 16],
  ['over a part', 4, 9],
  ['over everything behind the 0', 1, 16],
  ['over everything', 0, 16],
]

describe.each(PHONES)('a number pasted on $platform, together: $together', (phone) => {
  describe.each(['feeds back', 'no value'] as const)('parent: %s', (parent) => {
    it.each<[string, string, string]>([
      // The number and the text behind it start with the same 0.
      ['|0(532) 123 45 67', '0049 151 12345678', 'refused'],
      ['0(50|0) 100 20 30', '0049 151 12345678', 'refused'],
      ['0|(532) 123 45 67|', '0212 987 65 43', '0(212) 987 65 43'],
      ['0|(532) 123 45 67', '+90 532 987 65 43', '0(532) 987 65 43'],
      ['0|(532) 123 45 67|', '+90 532 987 65 43', '0(532) 987 65 43'],
      ['0|(532)| 123 45 67', '0532', '0(532) 123 45 67'],
      // Android puts the caret behind the selected 0 first, so the pasted text may start behind it.
      ['|0|(532) 123 45 67', '0090 212 987 65 43', '0(212) 987 65 43'],
      // A country code alone, in front of the shown number.
      ['|0(532) 123 45 67', '0(90)', '0(532) 123 45 67'],
      ['|', '0 90 532 987 65 43', '0(532) 987 65 43'],
      ['|', '0900 123 45 67 / 12', '0(900) 123 45 67'],
      ['|', '(+90) 532 123 45', '0(532) 123 45'],
      ['|', '+90 532 987 65 43', '0(532) 987 65 43'],
      ['|', '0049 151 12345678', 'refused'],
    ])('%s with %s: %s', async (start, pasted, expected) => {
      const field = await setup('phone', start, {...phone, parent})
      const shown = field.text()
      const reported = field.count()

      await field.press(pasted)

      if (expected === 'refused') {
        expect(rows()).toEqual([NOT_TURKISH])
        expect(field.text()).toBe(shown)
        expect(field.count()).toBe(reported)
      } else {
        expect(rows()).toEqual([])
        expect(field.text()).toBe(expected)
        expect(field.last()).toBe(expected.replace(/\D/g, ''))
      }
    })
  })

  it.each(PLACES)('is taken whole or refused %s', async (_where, start, end) => {
    const wrong: string[] = []

    for (const shown of ['0(532) 123 45 67', '0(500) 100 20 30']) {
      const marked = [shown.slice(0, start), shown.slice(start, end), shown.slice(end)].join('|')
      const paste = async (pasted: string, expected: string, message: string[]) => {
        const field = await setup('phone', marked, phone)
        await field.press(pasted)
        if (field.text() !== expected || rows().join() !== message.join()) {
          wrong.push(`${marked} with ${pasted}: ${field.text()} ${rows()}`)
        }
        await screen.unmountAsync()
      }

      for (const foreign of ['+49 151 12345678', '0049 151 12345678', '+49 151 123 45 67']) {
        await paste(foreign, shown, [NOT_TURKISH])
      }
      for (const local of ['5329876543', '5001002030', '9053212345']) {
        for (const prefix of ['+90 ', '0090 ', '0', '']) {
          await paste(prefix + local, display(local), [])
        }
      }
    }

    expect(wrong).toEqual([])
  })
})

describe.each(PHONES)('a selection on $platform, together: $together', (phone) => {
  const FULL = '0(532) 123 45 67'

  // Android sends the same event when the person puts the caret at the end of a selection and when a
  // text is about to replace it.
  it.each<[string, number, string, string, string]>([
    ['0(532) 12', 0, '0212 987 65 43', '0(212) 987 65 43', '0(212) 987 65 43'],
    ['0(532) 12', 0, '+49 151 12345678', 'refused', 'refused'],
    ['0(532) 12', 2, '9', '0(532) 129', '0(9'],
    [FULL, 0, '0212 987 65 43', '0(212) 987 65 43', '0(212) 987 65 43'],
    [FULL, 0, '+49 151 12345678', 'refused', 'refused'],
    [FULL, 0, '0049 151 12345678', 'refused', 'refused'],
    [FULL, 1, '0212 987 65 43', '0(212) 987 65 43', '0(212) 987 65 43'],
    [FULL, 3, '9', FULL, '0(59'],
    [FULL, 3, '0212 987 65 43', '0(212) 987 65 43', '0(212) 987 65 43'],
  ])(
    'in %j from %j to the end, then %j: dropped %j, replaced %j',
    async (shown, start, key, dropped, replaced) => {
      for (const isDropped of [true, false]) {
        const field = await setup('phone', `${shown}|`, phone)
        if (isDropped) await field.dropSelection(start, shown.length)
        else await field.tap(start, shown.length)

        await field.press(key)

        const expected = isDropped ? dropped : replaced
        expect(rows()).toEqual(expected === 'refused' ? [NOT_TURKISH] : [])
        expect(field.shown()).toBe(`${expected === 'refused' ? shown : expected}|`)
        await screen.unmountAsync()
      }
    }
  )

  it.each<[string, string, number, string]>([
    ['9', '0(533) 459', 1, '0533459'],
    ['0212 987 65 43', '0(212) 987 65 43', 1, '02129876543'],
    ['+49 151 12345678', '0(533) 45', 0, ''],
  ])('is over when the app sets another value: then %j', async (key, expected, count, last) => {
    const field = await setup('phone', '|0(532) 12|', phone)
    await field.set('0(533) 45')
    expect(field.shown()).toBe('0(533) 45|')

    await field.press(key)

    expect(field.text()).toBe(expected)
    expect(field.count()).toBe(count)
    expect(field.last() ?? '').toBe(last)
    expect(rows()).toEqual(count ? [] : [NOT_TURKISH])
  })

  it('is over when a number is picked', async () => {
    jest.mocked(pickPhoneNumber).mockResolvedValue('+90 505 987 65 43')
    const field = await setup('phone', `|${FULL}|`, phone)
    await field.pressIcon()
    expect(field.shown()).toBe('0(505) 987 65 43|')

    await field.press('0212 987 65 43')
    expect(field.text()).toBe('0(212) 987 65 43')
    await field.press('+49 151 12345678')
    expect(rows()).toEqual([NOT_TURKISH])
  })

  it('is over after a reset, and the field starts again', async () => {
    const field = await setup('phone', '|0(532) 12|', phone)
    await field.set('')

    await field.press('5')
    await field.press('3')

    expect(field.shown()).toBe('0(53|')
  })
})

describe('a number that replaces the text in a way the selection does not explain', () => {
  it('is read from the texts when no selection was ever reported', async () => {
    const onChangeText = jest.fn()
    await render(
      <PhoneInput
        name='field'
        accessibilityLabel='Field'
        testID={ID}
        value='05321234567'
        onChangeText={onChangeText}
      />
    )

    await fireEventAsync.changeText(screen.getByTestId(ID), '+49 151 123 45 67')
    expect(rows()).toEqual([NOT_TURKISH])
    expect(onChangeText).not.toHaveBeenCalled()

    await fireEventAsync.changeText(screen.getByTestId(ID), '+90 212 987 65 43')
    expect(rows()).toEqual([])
    expect(onChangeText.mock.calls).toEqual([['02129876543']])
  })

  it.each(PHONES)(
    'is read from the texts after an autofill ($platform, $together)',
    async (phone) => {
      const field = await setup('phone', '0(532) |123 45 67', phone)

      await field.change('+49 151 123 45 67', 17)
      expect(rows()).toEqual([NOT_TURKISH])
      expect(field.text()).toBe('0(532) 123 45 67')

      await field.change('+90 212 987 65 43', 17)
      expect(rows()).toEqual([])
      expect(field.text()).toBe('0(212) 987 65 43')
    }
  )
})
