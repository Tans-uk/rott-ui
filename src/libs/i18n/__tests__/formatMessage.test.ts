import en from '../en-US.json'
import tr from '../tr-TR.json'
import {formatMessage} from '../utils'
import {setActiveLanguage} from '../utils/activeLanguage'

describe('Util -> FormatMessage', () => {
  afterEach(() => {
    setActiveLanguage('en-US')
  })

  it('matches the English locale snapshot', () => {
    expect(en).toMatchSnapshot()
  })

  it('matches the Turkish locale snapshot', () => {
    expect(tr).toMatchSnapshot()
  })

  it('keeps the Turkish locale keys in step with the English ones', () => {
    const turkishLanguageKeys = Object.keys(tr)
    const englishLanguageKeys = Object.keys(en)

    expect(turkishLanguageKeys).toStrictEqual(englishLanguageKeys)
  })

  it('shows the valid value passed to formatMessage', () => {
    const translatedString = formatMessage('TEST')

    expect(translatedString).toBe(en.TEST)
  })

  it('appends an extra message to the given key and returns the joined result.', () => {
    const translatedString = formatMessage('TEST.WITH.PARAM', {testText: 'test'})

    expect(translatedString).toBe(en['TEST.WITH.PARAM'].replace('{testText}', 'test'))
  })

  it.each([
    ['en-US', 'Show password', 'Hide password', 'Choose from contacts', 'Scan QR code'],
    ['tr-TR', 'Şifreyi göster', 'Şifreyi gizle', 'Rehberden seç', 'QR kodu tara'],
  ] as const)('has the names of the input controls in %s', (language, show, hide, contacts, qr) => {
    setActiveLanguage(language)

    expect(formatMessage('A11Y.SHOW_PASSWORD')).toBe(show)
    expect(formatMessage('A11Y.HIDE_PASSWORD')).toBe(hide)
    expect(formatMessage('A11Y.CHOOSE_FROM_CONTACTS')).toBe(contacts)
    expect(formatMessage('A11Y.SCAN_QR')).toBe(qr)
  })

  it.each([
    ['en-US', 'Amount, whole part', 'Amount, decimal part'],
    ['tr-TR', 'Amount, tam kısım', 'Amount, ondalık kısım'],
  ] as const)('names the two parts of an amount by its label in %s', (language, whole, decimal) => {
    setActiveLanguage(language)

    expect(formatMessage('A11Y.AMOUNT_WHOLE', {label: 'Amount'})).toBe(whole)
    expect(formatMessage('A11Y.AMOUNT_DECIMAL', {label: 'Amount'})).toBe(decimal)
  })

  it('translates into the active language', () => {
    setActiveLanguage('tr-TR')

    expect(formatMessage('COMMON.OK')).toBe(tr['COMMON.OK'])
  })

  it('falls back to English for a language without messages', () => {
    setActiveLanguage('de-DE')

    expect(formatMessage('COMMON.OK')).toBe(en['COMMON.OK'])
  })
})
