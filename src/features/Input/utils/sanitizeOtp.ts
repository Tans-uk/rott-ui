import type {OtpCharacters} from '../models'

const DEFAULT_OTP_LENGTH = 6

/** Returns a safe cell count: defaults to 6, floored, at least 1. */
export function normalizeOtpLength(length?: number): number {
  if (length === undefined || !Number.isFinite(length)) {
    return DEFAULT_OTP_LENGTH
  }

  return Math.max(1, Math.floor(length))
}

/** Strips disallowed characters, uppercases ASCII letters and cuts to `length`. */
export function sanitizeOtp(text: string, length: number, characters: OtpCharacters): string {
  let result = ''
  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i)
    if (characters === 'alphanumeric' && code >= 97 && code <= 122) {
      code -= 32
    }
    const isDigit = code >= 48 && code <= 57
    const isUpper = code >= 65 && code <= 90
    if (isDigit || (characters === 'alphanumeric' && isUpper)) {
      result += String.fromCharCode(code)
    }
  }

  return result.slice(0, length)
}
