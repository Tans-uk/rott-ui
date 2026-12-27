import {caretPosition, editMasked, formatWithMask, typedSides, type Mask} from '../mask'
import {changeAt, textChange} from '../textChange'

const times = (count: number, pattern: RegExp) => Array<RegExp>(count).fill(pattern)
const digits = (count: number) => times(count, /\d/)
const hidden = (count: number) => times(count, /[\d*]/)

// The masks of the four fields.
const CARD: Mask = [...digits(4), '-', ...digits(4), '-', ...digits(4), '-', ...digits(4)]
const EXPIRY: Mask = [...digits(2), '/', ...digits(2)]
const IBAN: Mask = [
  'TR',
  ...digits(2),
  ...Array.from({length: 4}, () => [' ', ...hidden(4)]).flat(),
  ' ',
  ...hidden(2),
  ...digits(2),
  ' ',
  ...digits(2),
]
const PHONE: Mask = [
  '0',
  '(',
  ...digits(3),
  ')',
  ' ',
  ...digits(3),
  ' ',
  ...digits(2),
  ' ',
  ...digits(2),
]

describe('formatWithMask', () => {
  it.each([
    [CARD, '4444333322221111', '4444-3333-2222-1111', '4444333322221111'],
    [CARD, '44443', '4444-3', '44443'],
    [CARD, '4444', '4444', '4444'],
    [CARD, '4444-', '4444-', '4444'],
    [CARD, 'q*_4a4', '44', '44'],
    [EXPIRY, '1226', '12/26', '1226'],
    [
      IBAN,
      'TR330006100519786457841326',
      'TR33 0006 1005 1978 6457 8413 26',
      '330006100519786457841326',
    ],
    [
      IBAN,
      'TR33 **** **** **** **** **13 26',
      'TR33 **** **** **** **** **13 26',
      '33******************1326',
    ],
    [IBAN, 'TR', 'TR', ''],
    [PHONE, '05321234567', '0(532) 123 45 67', '5321234567'],
    [CARD, '', '', ''],
  ])('formats %#', (mask, text, masked, unmasked) => {
    expect(formatWithMask(text, mask)).toEqual({masked, unmasked})
  })
})

describe('editMasked', () => {
  it.each([
    ['the hyphen', CARD, '1234-5678', '12345678', '1235-678'],
    ['the hyphen at the end', CARD, '1234-', '1234', '123'],
    ['the slash', EXPIRY, '12/3', '123', '13'],
    ['a space of the IBAN', IBAN, 'TR33 0006', 'TR330006', 'TR30 006'],
    ['a letter of TR', IBAN, 'TR33', 'T33', 'TR33'],
    ['a digit', CARD, '1234-5678', '1234-578', '1234-578'],
    ['a selection with a hyphen in it', CARD, '1234-5678', '123678', '1236-78'],
    ['everything', CARD, '1234-5678', '', ''],
  ])('deleting %s', (_what, mask, before, text, masked) => {
    expect(editMasked(before, text, mask).masked).toBe(masked)
  })

  it('a hyphen replaced by a digit takes nothing along', () => {
    expect(editMasked('1234-5678', '123495678', CARD)).toEqual({
      masked: '1234-9567-8',
      unmasked: '123495678',
    })
  })

  it('a pasted number replaces a selected one', () => {
    expect(editMasked('1234-5678', '4444 3333 2222 1111', CARD).unmasked).toBe('4444333322221111')
  })
})

/** `12|34` with the caret taken out, and where it was. Two bars are a selection. */
const at = (marked: string) => {
  const [head, ...rest] = marked.split('|') as [string, ...string[]]
  const selected = rest.length > 1 ? rest[0]! : ''

  return {
    text: head + rest.join(''),
    selection: {start: head.length, end: head.length + selected.length},
  }
}

describe('the caret after an edit', () => {
  /** Where the caret stands in the text shown after the edit, as `12|34`, or the text without one. */
  const caretIn = (mask: Mask, before: string, text: string, shown: string) => {
    const {text: textBefore, selection} = at(before)
    const behind = changeAt(textBefore, text, selection)?.behind ?? textChange(textBefore, text).end
    const caret = caretPosition(shown, typedSides(textBefore, text, behind, mask), mask)

    return caret === undefined ? shown : shown.slice(0, caret) + '|' + shown.slice(caret)
  }

  // The rows measured on a phone: three presses of delete, each on the text the last one left.
  it.each([
    [CARD, '1234-|5678', '12345678', '123|5-678'],
    [CARD, '123|5-678', '125-678', '12|56-78'],
    [CARD, '12|56-78', '156-78', '1|567-8'],
    [IBAN, 'TR33 0006 |100', 'TR33 0006100', 'TR33 000|1 00'],
    [IBAN, 'TR33 000|1 00', 'TR33 001 00', 'TR33 00|10 0'],
    [IBAN, 'TR33 00|10 0', 'TR33 010 0', 'TR33 0|100'],
    [PHONE, '0(532) |123 45 67', '0(532)123 45 67', '0(53|1) 234 56 7'],
    [PHONE, '0(53|1) 234 56 7', '0(51) 234 56 7', '0(5|12) 345 67'],
    [PHONE, '0(5|12) 345 67', '0(12) 345 67', '0(|123) 456 7'],
  ])('delete %#: %s', (mask, before, text, after) => {
    expect(caretIn(mask, before, text, at(after).text)).toBe(after)
  })

  it.each([
    ['typing in the middle', CARD, '12|34-5678', '12934-5678', '129|3-4567-8'],
    ['typing the next one', CARD, '129|3-4567-8', '12983-4567-8', '1298|-3456-78'],
    ['typing behind a full group', CARD, '1298|-3456-78', '12987-3456-78', '1298-7|345-678'],
    ['typing in front of everything', CARD, '|1234', '91234', '9|123-4'],
    ['deleting a selection', CARD, '123|4-56|78', '12378', '123|7-8'],
    ['typing over a selection', CARD, '123|4-56|78', '123978', '1239|-78'],
    ['pasting in the middle', CARD, '12|34', '1255 66 34', '1255-66|34'],
    ['nothing in front of it', CARD, '1|234-5', '234-5', '|2345'],
    ['nothing in front of it but TR', IBAN, 'TR3|3 0006', 'TR3 0006', 'TR|30 006'],
    ['nothing in front of it but 0(', PHONE, '0(5|32) 1', '0(32) 1', '0(|321'],
    ['the first of equal digits', CARD, '4|444-3333', '444-3333', '|4443-333'],
    ['one more of equal digits', CARD, '4|444-3333', '44444-3333', '44|44-4333-3'],
    [
      'a phone number that is too long',
      PHONE,
      '0(5|32) 123 45 67',
      '0(5932) 123 45 67',
      '0(59|3) 212 34 56',
    ],
    ['a lost country code', PHONE, '0(9|53) 212 34 56', '0(9053) 212 34 56', '0(|532) 123 45 6'],
    ['a refused digit', CARD, '12|34-5678', '12934-5678', '12|34-5678'],
    ['a refused deletion', CARD, '1234-|5678', '12345678', '1234|-5678'],
    ['digits the app put in front', CARD, '12|34', '12934', '0012-9|34'],
    ['an end the app cut', CARD, '1234-|5678', '1234-95678', '1234-9|56'],
    ['a corrected month', EXPIRY, '1|2|/38', '13/38', '12|/38'],
  ])('%s', (_what, mask, before, text, after) => {
    expect(caretIn(mask, before, text, at(after).text)).toBe(after)
  })

  it('has no place in a text that has neither side', () => {
    expect(caretIn(CARD, '12|34-5678', '12934-5678', '6666-6666')).toBe('6666-6666')
  })

  it('in front of the fixed text still belongs in front of the first digit', () => {
    expect(caretIn(PHONE, '0|(532) 1', '(532) 1', '0(532) 1')).toBe('0(|532) 1')
  })
})
