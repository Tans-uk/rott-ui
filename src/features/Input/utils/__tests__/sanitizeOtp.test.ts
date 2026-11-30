import {normalizeOtpLength, sanitizeOtp} from '../sanitizeOtp'

describe('sanitizeOtp', () => {
  it('keeps only digits in numeric mode', () => {
    expect(sanitizeOtp('12a3-4', 6, 'numeric')).toBe('1234')
    expect(sanitizeOtp('123 456', 6, 'numeric')).toBe('123456')
  })
  it('cuts to the length after cleaning', () => {
    expect(sanitizeOtp('123456123456', 6, 'numeric')).toBe('123456')
  })
  it('uppercases ASCII letters in alphanumeric mode', () => {
    expect(sanitizeOtp('a7k2', 6, 'alphanumeric')).toBe('A7K2')
    expect(sanitizeOtp('ab-c d!', 6, 'alphanumeric')).toBe('ABCD')
  })
  it('removes the dotless i instead of mapping it', () => {
    expect(sanitizeOtp('iı', 6, 'alphanumeric')).toBe('I')
  })
  it('removes non-ASCII digits', () => {
    expect(sanitizeOtp('１２٣4', 6, 'numeric')).toBe('4')
  })
  it('returns an empty string for empty input', () => {
    expect(sanitizeOtp('', 6, 'numeric')).toBe('')
  })
})

describe('normalizeOtpLength', () => {
  it('defaults to 6', () => {
    expect(normalizeOtpLength()).toBe(6)
  })
  it('falls back to 6 for NaN', () => {
    expect(normalizeOtpLength(NaN)).toBe(6)
  })
  it('falls back to 6 for Infinity and -Infinity', () => {
    expect(normalizeOtpLength(Infinity)).toBe(6)
    expect(normalizeOtpLength(-Infinity)).toBe(6)
  })
  it('floors and clamps to at least 1', () => {
    expect(normalizeOtpLength(4)).toBe(4)
    expect(normalizeOtpLength(0)).toBe(1)
    expect(normalizeOtpLength(-3)).toBe(1)
    expect(normalizeOtpLength(4.7)).toBe(4)
  })
})
