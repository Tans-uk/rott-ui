import {
  isForeignEdit,
  nextPhoneDigits,
  phoneDigits,
  pickedPhoneDigits,
} from '../components/phoneDigits'
import {formatWithMask, type Mask} from '../utils/mask'
import {changeAt} from '../utils/textChange'

// The mask PhoneInput shows its digits with.
const LAST_PARTS: Mask = [' ', /\d/, /\d/, ' ', /\d/, /\d/]
const MASK: Mask = ['0', '(', /\d/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, ...LAST_PARTS]

const display = (local: string) => (local ? formatWithMask('0' + local, MASK).masked : '')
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
    // A + is one behind a bracket, a word or a direction mark too, also in front of too few digits.
    ['+90 532 123 45', '53212345'],
    ['(+90) 532 123 45', '53212345'],
    ['Tel: +90 532 123 45', '53212345'],
    ['\u202A+90 532 123 45\u202C', '53212345'],
    // A 0 in front of the country code, with a whole number behind it.
    ['0 90 532 123 45 67', '5321234567'],
    ['090 532 123 45 67', '5321234567'],
    ['0 (90) 532 123 45 67', '5321234567'],
    ['090 0532 123 45 67', '5321234567'],
    // One digit less is a number that starts with 905.
    ['090 532 123 45 6', '9053212345'],
    // A 0900 number with an extension: ten digits have to follow the country code.
    ['0900 123 45 67 / 12', '9001234567'],
  ])('reads %j as %j', (text, local) => {
    expect(phoneDigits(text)).toBe(local)
  })
})

describe('pickedPhoneDigits', () => {
  it.each([
    ['+90 532 123 45 67', '5321234567'],
    ['+90 (0)532 123 45 67', '5321234567'],
    ['0090 532 123 45 67', '5321234567'],
    ['90 0532 123 45 67', '5321234567'],
    ['0532 123 45 67,,12', '5321234567'],
    ['0532 123 45 67;12', '5321234567'],
    ['\u202A+90 532 123 45 67\u202C', '5321234567'],
    ['0 90 532 123 45 67', '5321234567'],
    ['090 532 123 45 67', '5321234567'],
    ['0 (90) 532 123 45 67', '5321234567'],
    ['090 0532 123 45 67', '5321234567'],
    ['905 321 23 45', '9053212345'],
    ['0905 321 23 45', '9053212345'],
    ['090 532 123 45 6', null],
    ['(415) 555-2671', '4155552671'],
    ['+49 151 12345678', null],
    ['(+47) 21 23 45 67', null],
    ['\u202A+49 151 12345678\u202C', null],
    ['0049 151 12345678', null],
    ['112', null],
    ['444 0 123', null],
    ['0212 123 45 67 / 12', null],
    ['', null],
    ['---', null],
    // A 90 that is a country code stays one when too few digits follow it.
    ['+90 532 123 45', null],
  ])('a picked %j is %j', (text, digits) => expect(pickedPhoneDigits(text)).toBe(digits))
})

describe('isForeignEdit', () => {
  const SHOWN = '0(532) 123 45 67'
  it.each([
    ['', '+49 151 12345678', true],
    ['', 'Tel: +49 151 12345678', true],
    ['', '\u202A+49 151 12345678\u202C', true],
    [SHOWN, '+49 151 12345678', true],
    [SHOWN, '0049 151 12345678', true],
    [SHOWN, '0(532) +49 151 12345678123 45 67', true],
    ['', '+90 532 123 45 67', false],
    ['', '0090 532 123 45 67', false],
    ['', '0532 123 45 67', false],
    ['', '00', false],
    ['', '0053', false],
    [SHOWN, '00(532) 123 45 67', false],
    ['0(505) 123 45 67', '005) 123 45 67', false],
    [SHOWN, '0(212) 123 45 67', false],
    // Pasted over the shown number: the two may share their first 0 and their last digits.
    [SHOWN, '+49 151 123 45 67', true],
    [SHOWN, '0049 151 123 45 67', true],
    [SHOWN, '+90 212 123 45 67', false],
    [SHOWN, '0212 123 45 67', false],
    // Pasted behind the fixed 0, which is no part of it.
    [SHOWN, '00532 123 45 67(532) 123 45 67', false],
  ])('from %j to %j: foreign %j', (before, text, foreign) =>
    expect(isForeignEdit(before, text)).toBe(foreign)
  )
})

/** What the field does with a text pasted over a part of the shown one, when that part is known. */
const paste = (shown: string, start: number, end: number, pasted: string) => {
  const text = shown.slice(0, start) + pasted + shown.slice(end)
  const change = changeAt(shown, text, {start, end})
  expect(change?.inserted).toBe(pasted)

  return isForeignEdit(shown, text, change) ? 'refused' : nextPhoneDigits(shown, text, change)
}

describe('a number pasted at a known place', () => {
  const SHOWN = '0(532) 123 45 67'

  it.each([
    // It starts with the 0 that is behind it.
    [SHOWN, 0, 0, '0049 151 12345678', 'refused'],
    ['0(500) 100 20 30', 4, 4, '0049 151 12345678', 'refused'],
    // The fixed 0 in front of it is not a part of it.
    [SHOWN, 1, 16, '0212 987 65 43', '2129876543'],
    [SHOWN, 1, 1, '+90 532 987 65 43', '5329876543'],
    [SHOWN, 1, 16, '+90 532 987 65 43', '5329876543'],
    [SHOWN, 1, 6, '0532', '5321234567'],
    // Too few digits to be a number: read as without the place.
    [SHOWN, 3, 5, '90', '5901234567'],
    // A country code alone, in front of the shown number.
    [SHOWN, 0, 0, '0(90)', '5321234567'],
    [SHOWN, 0, 0, '+90 ', '5321234567'],
    ['', 0, 0, '(+90) 532 123 45', '53212345'],
    // The same digit again, over that digit and the space behind it. The texts alone say that only
    // the space went.
    [SHOWN, 12, 14, '5', '5321234567'],
  ])('%j from %j to %j, pasted %j: %s', (shown, start, end, pasted, expected) =>
    expect(paste(shown, start, end, pasted)).toBe(expected)
  )

  const LOCALS = ['5321234567', '2129876543', '9053212345', '5001002030', '3120000000']
  const FOREIGN = [
    '49 151 12345678',
    '4915112345678',
    '49 151 123 45 67',
    '1 (415) 555-2671',
    '47 21 23 45 67',
    '994 50 123 45 67',
    '7 905 321 23 45',
    '354 123 4567',
  ]
  const PREFIXES = ['+90 ', '(+90) ', '+90 0', '0090', '90 ', '0 90 ', '0', 'Tel: 0', '']
  const spelled = (digits: string) => {
    const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 8), digits.slice(8)]
    const [area, ...rest] = parts

    return [digits, parts.join(' '), parts.join('-'), `(${area}) ${rest.join(' ')}`]
  }

  it('is taken as itself or refused, wherever it is pasted', () => {
    const wrong: string[] = []
    let checked = 0

    for (const shown of ['', '5', '50', '53212', ...LOCALS].map(display)) {
      for (let start = 0; start <= shown.length; start++) {
        for (let end = start; end <= shown.length; end++) {
          const check = (pasted: string, expected: string) => {
            checked++
            const got = paste(shown, start, end, pasted)
            if (got !== expected) wrong.push(`${shown} ${start}-${end} ${pasted}: ${got}`)
          }

          for (const number of FOREIGN) {
            for (const prefix of ['+', '00', '(+', 'Tel: +', '\u202A+']) {
              check(prefix + number, 'refused')
            }
          }
          for (const local of LOCALS) {
            for (const number of spelled(local)) {
              for (const prefix of PREFIXES) check(prefix + number, local)
            }
          }
        }
      }
    }

    expect(checked).toBeGreaterThan(100000)
    expect(wrong.slice(0, 10)).toEqual([])
  })

  it('is taken as itself or refused, over random numbers and places', () => {
    // The same numbers in every run.
    let seed = 20261228
    const random = (below: number) => {
      seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff

      return (seed >>> 8) % below
    }
    // Zeros often, because they are what a number and the text around it share.
    const digits = (count: number) =>
      Array.from({length: count}, () => (random(3) ? random(10) : 0)).join('')
    const separated = (number: string) =>
      number.replace(/\d/g, (digit) => digit + (random(4) ? '' : ' -.()'[random(5)]))
    const pick = (from: string[]) => from[random(from.length)]!
    const wrong: string[] = []

    for (let i = 0; i < 20000; i++) {
      const shown = display(random(8) ? 1 + random(9) + digits(random(10)) : '')
      const start = random(shown.length + 1)
      const end = random(3) ? start + random(shown.length - start + 1) : start
      const isTurkish = random(2) === 0
      const local = 1 + random(9) + digits(9)
      const pasted = isTurkish
        ? pick(['+90', '(+90) ', '0090 ', '90', '090', '0', '']) + separated(local)
        : pick(['+', '00', '(+']) + pick(['1', '7', '20', '49', '98', '994']) + separated(digits(9))

      const got = paste(shown, start, end, pasted)
      const expected = isTurkish ? local : 'refused'
      if (got !== expected) wrong.push(`${shown} ${start}-${end} ${pasted}: ${got}`)
    }

    expect(wrong.slice(0, 10)).toEqual([])
  })

  it('is read from the texts alone when the place is not known', () => {
    // These two cannot be told apart then: the 0 in front was there, or was pasted.
    const text = '00212 987 65 43'

    expect(isForeignEdit(SHOWN, text)).toBe(true)
    expect(isForeignEdit(SHOWN, text, changeAt(SHOWN, text, {start: 1, end: 16}))).toBe(false)
    expect(isForeignEdit(SHOWN, text, changeAt(SHOWN, text, {start: 0, end: 16}))).toBe(true)
    // A place that does not fit the texts is no place.
    expect(changeAt(SHOWN, text, {start: 7, end: 7})).toBeUndefined()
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
          if (isForeignEdit(shown, text)) {
            failures.push(`foreign: ${JSON.stringify(shown)} -> ${JSON.stringify(text)}`)
          }
          next.add(after)
        }
      }
      level = [...next]
    }

    expect(checked).toBeGreaterThan(1000)
    expect(failures.slice(0, 10)).toEqual([])
  })
})
