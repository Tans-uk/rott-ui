import '../arrayExtensions'
import '../stringExtensions'

const enumerableKeys = (value: object) => {
  const keys: string[] = []
  for (const key in value) keys.push(key)

  return keys
}

describe('prototype extensions', () => {
  it('keeps for...in over an array limited to its indices', () => {
    expect(enumerableKeys([1, 2])).toEqual(['0', '1'])
  })

  it('keeps for...in over a string limited to its indices', () => {
    expect(enumerableKeys(new String('ab'))).toEqual(['0', '1'])
  })

  it('keeps the helpers callable', () => {
    expect([].isEmpty()).toBe(true)
    expect([{name: 'b'}, {name: 'a'}].sortByKey('name')).toEqual([{name: 'a'}, {name: 'b'}])
    expect('  '.isEmpty()).toBe(true)
    expect('Ahmet Yilmaz'.toMaskName()).toBe('Ah*** Yi****')
  })
})

describe('toInitials', () => {
  it('takes the first letters of the first and last word', () => {
    expect('Ayşe Nur Demir'.toInitials('tr-TR')).toBe('AD')
  })

  it('returns one letter for a single word', () => {
    expect('Ayşe'.toInitials('tr-TR')).toBe('A')
    expect('a'.toInitials('en-US')).toBe('A')
  })

  it('ignores extra whitespace', () => {
    expect('  ali   veli  '.toInitials('en-US')).toBe('AV')
  })

  it('uppercases with the given locale', () => {
    expect('istanbul'.toInitials('tr-TR')).toBe('İ')
    expect('ian'.toInitials('en-US')).toBe('I')
  })

  it('returns an empty string for a blank value', () => {
    expect('   '.toInitials('en-US')).toBe('')
  })

  it('keeps diacritics of decomposed names', () => {
    expect('S\u0327ule'.toInitials('tr-TR')).toBe('Ş')
    expect('Şule'.toInitials('tr-TR')).toBe('Ş')
  })

  it('takes only letters: an emoji or a hyphen is not an initial', () => {
    expect('😀 Ali'.toInitials('en-US')).toBe('A')
    expect('Ali 😀'.toInitials('en-US')).toBe('A')
    expect('Ali - Veli'.toInitials('en-US')).toBe('AV')
    expect('Ali Veli -'.toInitials('en-US')).toBe('AV')
    expect('-ali veli'.toInitials('en-US')).toBe('AV')
  })

  it('uses the first and the last word that have a letter', () => {
    expect('😀 Ayşe 🐶 Demir 🎉'.toInitials('tr-TR')).toBe('AD')
  })

  it('gets Turkish dotted and dotless i right', () => {
    expect('ılgaz ırmak'.toInitials('tr-TR')).toBe('II')
    expect('ilker irmak'.toInitials('tr-TR')).toBe('İİ')
  })

  it('keeps a letter with its combining marks', () => {
    expect('s\u0327'.normalize('NFD').toInitials('tr-TR')).toBe('Ş')
  })

  it('returns an empty string for a name without letters', () => {
    expect('😀 🐶'.toInitials('en-US')).toBe('')
    expect('- 42'.toInitials('en-US')).toBe('')
  })
})
