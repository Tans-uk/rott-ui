import {editMasked, formatWithMask, type Mask} from '../mask'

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

  it('a pasted number replaces a selected one', () => {
    expect(editMasked('1234-5678', '4444 3333 2222 1111', CARD).unmasked).toBe('4444333322221111')
  })
})
