import {nextPhoneDigits, phoneDigits} from '../components/phoneDigits'

import {formatWithMask, type MaskArray} from 'react-native-mask-input'

// The mask PhoneInput shows its digits with.
const MASK: MaskArray = ['0', '(', /\d/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, ' ', /\d/, /\d/]
MASK.push(' ', /\d/, /\d/)

const display = (local: string) =>
  local ? formatWithMask({text: '0' + local, mask: MASK}).masked : ''
const report = (local: string) => (local ? '0' + local : '')

const prefixes = (digits: string) =>
  Array.from({length: digits.length + 1}, (_, i) => digits.slice(0, i))

/** Every edit a person can make to the shown text with one key: a digit or a deletion. */
const edits = (shown: string) => {
  const result: string[] = []
  for (let i = 0; i <= shown.length; i++) {
    for (const digit of ['0', '5', '9']) result.push(shown.slice(0, i) + digit + shown.slice(i))
  }
  for (let i = 0; i < shown.length; i++) result.push(shown.slice(0, i) + shown.slice(i + 1))

  return result
}

describe('phoneDigits', () => {
  it.each([
    ['+90 532 123 45 67', '5321234567'],
    ['0090 532 123 45 67', '5321234567'],
    ['905321234567', '5321234567'],
    ['05321234567', '5321234567'],
    ['09053212345', '9053212345'],
    ['00532', '532'],
    ['000', ''],
    ['+90 0532 123 45 67', '5321234567'],
  ])('reads %j as %j', (text, local) => {
    expect(phoneDigits(text)).toBe(local)
  })
})

describe('nextPhoneDigits', () => {
  it('takes a 0 typed in front of the digits as the fixed 0', () => {
    expect(nextPhoneDigits('0(90', '0(090')).toBe('90')
    expect(nextPhoneDigits('0(905) 321', '0(0905) 321')).toBe('905321')
  })

  it('reads a 90 in front of more than ten digits as the country code', () => {
    expect(nextPhoneDigits('0(905) 321 23 45', '0(905) 321 23 456')).toBe('532123456')
    // Typed in front of a whole number: the 9 does not fit yet and pushes the last digit out.
    expect(nextPhoneDigits('0(532) 123 45 67', '0(9532) 123 45 67')).toBe('9532123456')
    expect(nextPhoneDigits('0(953) 212 34 56', '0(9053) 212 34 56')).toBe('532123456')
    // Ten digits are kept as they are.
    expect(nextPhoneDigits('0(905) 321 23 4', '0(905) 321 23 45')).toBe('9053212345')
  })

  it('drops a 0 that a deletion brings to the front', () => {
    expect(nextPhoneDigits('0(503) 212 34 56', '0(03) 212 34 56')).toBe('32123456')
    expect(nextPhoneDigits('0(509) 032 12 34', '0(09) 032 12 34')).toBe('90321234')
  })

  it('gives back, read whole, the digits of every value it reports', () => {
    const starts = new Set([
      ...prefixes('9053212345'),
      ...prefixes('0905321234').map(phoneDigits),
      ...prefixes('5321234567'),
      ...prefixes('5032123456'),
      ...prefixes('5090321234'),
    ])
    const failures: string[] = []
    let checked = 0

    // Two edits deep from every start: each local comes from the field itself.
    let level = [...starts]
    for (let depth = 0; depth < 2; depth++) {
      const next = new Set<string>()
      for (const local of level) {
        const shown = display(local)
        for (const text of edits(shown)) {
          const after = nextPhoneDigits(shown, text)
          checked++
          if (phoneDigits(report(after)) !== after) {
            failures.push(`${JSON.stringify(shown)} -> ${JSON.stringify(text)}: ${after}`)
          }
          if (after.startsWith('0')) failures.push(`leading 0: ${JSON.stringify(text)}: ${after}`)
          next.add(after)
        }
      }
      level = [...next]
    }

    expect(checked).toBeGreaterThan(1000)
    expect(failures.slice(0, 10)).toEqual([])
  })
})
